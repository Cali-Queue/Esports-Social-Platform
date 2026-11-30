import json

from django.test import Client, TestCase
from django.urls import reverse

from .models import Schools, Team, TeamMember, User, UserProfile


class EditProfileTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.owner = User.objects.create_user('owner@example.com', 'password', real_name='Owner', isEmailVerified=True)
        cls.other = User.objects.create_user('other@example.com', 'password', real_name='Other', isEmailVerified=True)
        UserProfile.objects.create(user=cls.owner, handle='owner', gamertag='Owner', bio='Original')
        UserProfile.objects.create(user=cls.other, handle='other', gamertag='Other', show_real_name=False)
        cls.school = Schools.objects.create(school='Campus')
        cls.team = Team.objects.create(school=cls.school, name='Roster')
        cls.legacy_team = Team.objects.create(school=cls.school, name='Setup selection')
        cls.inactive_team = Team.objects.create(school=cls.school, name='Inactive')
        TeamMember.objects.create(user=cls.owner, team=cls.team)
        TeamMember.objects.create(user=cls.owner, team=cls.inactive_team, status='inactive')
        TeamMember.objects.create(user=cls.other, team=cls.legacy_team)

    def setUp(self):
        self.url = reverse('my_profile')
        self.client.force_login(self.owner)
        self.payload = {
            'real_name': ' Updated ', 'bio': ' New bio ', 'school_id': self.school.pk,
            'grad_year': '2028', 'team_id': self.team.pk, 'game': ' Valorant ',
            'interests': [' Scrims ', ''],
        }

    def put(self, **changes):
        return self.client.put(self.url, {**self.payload, **changes}, content_type='application/json')

    def test_put_saves_owner_fields_and_can_be_repeated(self):
        response = self.put()
        self.assertEqual(response.status_code, 200)
        expected = {
            'real_name': 'Updated', 'bio': 'New bio', 'school': {'id': self.school.pk, 'name': 'Campus'},
            'grad_year': 2028, 'team': {'id': self.team.pk, 'name': 'Roster'},
            'game': 'Valorant', 'interests': ['Scrims'], 'handle': 'owner', 'gamertag': 'Owner', 'avatar': '',
        }
        self.assertEqual(response.json()['profile'], expected)
        self.assertEqual(self.put().json()['profile'], expected)
        saved = self.client.get(self.url).json()
        self.assertEqual(saved['profile'], {**expected, 'show_real_name': True})
        self.assertEqual(saved['available_teams'], [{'id': self.team.pk, 'name': 'Roster', 'school': 'Campus'}])
        self.assertEqual(TeamMember.objects.count(), 3)
        self.other.refresh_from_db()
        self.assertEqual(self.other.real_name, 'Other')
        self.assertFalse(self.other.profile.show_real_name)

    def test_editing_real_name_preserves_visibility_to_other_accounts(self):
        UserProfile.objects.filter(user=self.owner).update(show_real_name=False)
        self.assertEqual(self.put(real_name='Updated private name').status_code, 200)
        profile = self.client.get(self.url).json()['profile']
        self.assertEqual(profile['real_name'], 'Updated private name')
        self.assertFalse(profile['show_real_name'])

        self.client.force_login(self.other)
        player = self.client.get(reverse('player_detail', args=['owner'])).json()['player']
        self.assertIsNone(player['real_name'])
        self.assertFalse(player['show_real_name'])

    def test_put_clears_optional_fields(self):
        self.assertEqual(self.put().status_code, 200)
        result = self.put(bio='', school_id=None, grad_year=None, team_id=None, game='', interests=[])
        self.assertEqual(result.status_code, 200)
        for key, value in {'bio': '', 'school': None, 'grad_year': None, 'team': None, 'game': '', 'interests': []}.items():
            self.assertEqual(result.json()['profile'][key], value)
        self.assertTrue(TeamMember.objects.filter(user=self.owner, team=self.team).exists())

    def test_rejects_unauthorized_team_selections(self):
        for team in (self.legacy_team, self.inactive_team):
            with self.subTest(team=team):
                result = self.put(team_id=team.pk)
                self.assertEqual(result.status_code, 400)
                self.assertIn('team_id', result.json()['errors'])
        self.assertIsNone(UserProfile.objects.get(user=self.owner).team_id)

    def test_patch_keeps_partial_setup_behavior_and_legacy_team_can_be_retained(self):
        result = self.client.patch(self.url, {'team_id': str(self.legacy_team.pk)}, content_type='application/json')
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.json()['profile']['bio'], 'Original')
        self.assertEqual(result.json()['profile']['team']['id'], self.legacy_team.pk)
        self.assertEqual(self.put(team_id=self.legacy_team.pk).status_code, 200)
        self.assertFalse(TeamMember.objects.filter(user=self.owner, team=self.legacy_team).exists())

    def test_invalid_fields_prevent_all_writes(self):
        invalid = [
            ('real_name', ' '), ('bio', 42), ('bio', 'a' * 501), ('school_id', 999999),
            ('grad_year', True), ('grad_year', 2101), ('game', None), ('game', 'a' * 51),
            ('interests', [None]), ('interests', ['a'] * 21), ('interests', ['a' * 51]),
        ]
        for field, value in invalid:
            with self.subTest(field=field, value=value):
                response = self.put(**{field: value})
                self.assertEqual(response.status_code, 400)
                self.assertIn(field, response.json()['errors'])
        self.owner.refresh_from_db()
        self.assertEqual(self.owner.real_name, 'Owner')
        self.assertIsNone(self.owner.school_id)
        self.assertEqual(self.owner.profile.bio, 'Original')

    def test_rejects_incomplete_malformed_or_protected_payloads(self):
        result = self.client.put(self.url, {'bio': 'Only bio'}, content_type='application/json')
        self.assertEqual(result.status_code, 400)
        self.assertEqual(set(result.json()['errors']), self.payload.keys() - {'bio'})

        for body in ('{', '[]'):
            self.assertEqual(self.client.put(self.url, body, content_type='application/json').status_code, 400)
        for key in ('user_id', 'handle', 'role', 'show_real_name', 'avatar', 'banner'):
            with self.subTest(field=key):
                self.assertEqual(self.put(**{key: self.other.pk}).status_code, 400)
        self.assertEqual(self.client.post(self.url).status_code, 405)
        self.assertEqual(
            self.client.put(reverse('player_detail', args=['other']), self.payload, content_type='application/json').status_code,
            405,
        )

    def test_requires_session_verification_and_csrf(self):
        secure = Client(enforce_csrf_checks=True)
        secure.get(reverse('auth_csrf'))

        def request(method, with_token):
            headers = {'HTTP_X_CSRFTOKEN': secure.cookies['csrftoken'].value} if with_token else {}
            return secure.generic(method, self.url, json.dumps(self.payload), content_type='application/json', **headers)

        self.assertEqual(request('PUT', True).status_code, 401)
        User.objects.filter(pk=self.owner.pk).update(isEmailVerified=False)
        secure.force_login(self.owner)
        self.assertEqual(request('PUT', True).status_code, 403)
        User.objects.filter(pk=self.owner.pk).update(isEmailVerified=True)
        secure.get(reverse('auth_csrf'))
        self.assertEqual(request('PUT', False).status_code, 403)
        self.assertEqual(request('PATCH', False).status_code, 403)
        self.assertEqual(request('PUT', True).status_code, 200)
