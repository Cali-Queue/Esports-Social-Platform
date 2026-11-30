from django.test import TestCase
from django.urls import reverse

from .models import Schools, Team, TeamMember, User, UserProfile


class DirectoryTestData(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.school = Schools.objects.create(school='Sacramento State')
        cls.team = Team.objects.create(name='Hornets Gold', school=cls.school, game='Valorant')

        cls.me = User.objects.create_user(email='me@csus.edu', password='pw', real_name='Me', isEmailVerified=True)
        UserProfile.objects.create(user=cls.me, handle='me', gamertag='MeMyself')

        #on the team through a roster row
        cls.jake = User.objects.create_user(email='jake@csus.edu', password='pw', real_name='Jake Smith',
                                            isEmailVerified=True, school=cls.school)
        cls.jake_profile = UserProfile.objects.create(
            user=cls.jake, handle='jsmith', gamertag='Blaze', game='Valorant', role='Duelist',
            rank='Gold 2', bio='Entry fragger', interests=['Scrims'], team=cls.team)
        TeamMember.objects.create(team=cls.team, user=cls.jake, status='starter', game_role='Duelist')

        #on the team only through profile.team (first-time setup)
        hidden = User.objects.create_user(email='hidden@csus.edu', password='pw', real_name='Secret Name',
                                          isEmailVerified=True)
        UserProfile.objects.create(user=hidden, handle='ghost', gamertag='Ghost', role='Controller',
                                   show_real_name=False, team=cls.team)

        inactive = User.objects.create_user(email='old@csus.edu', password='pw', real_name='Old',
                                            isEmailVerified=True, is_active=False)
        UserProfile.objects.create(user=inactive, handle='oldie', gamertag='Oldie', team=cls.team)

    def setUp(self):
        self.client.force_login(self.me)


class PlayerDetailTests(DirectoryTestData):
    def get(self, handle):
        return self.client.get(reverse('player_detail', args=[handle]))

    def test_returns_profile_from_database(self):
        response = self.get('jsmith')
        self.assertEqual(response.status_code, 200)
        player = response.json()['player']
        self.assertEqual(player['gamertag'], 'Blaze')
        self.assertEqual(player['real_name'], 'Jake Smith')
        self.assertEqual(player['school'], 'Sacramento State')
        self.assertEqual(player['team'], {'id': self.team.id, 'name': 'Hornets Gold'})
        self.assertEqual(player['role'], 'Duelist')
        self.assertEqual(player['interests'], ['Scrims'])

    def test_handle_is_not_case_sensitive(self):
        self.assertEqual(self.get('JSMITH').json()['player']['handle'], 'jsmith')

    def test_hidden_real_name_is_not_returned(self):
        player = self.get('ghost').json()['player']
        self.assertFalse(player['show_real_name'])
        self.assertIsNone(player['real_name'])
        self.assertNotIn('Secret Name', str(player))

    def test_missing_and_inactive_players_are_404(self):
        self.assertEqual(self.get('nobody').status_code, 404)
        self.assertEqual(self.get('oldie').status_code, 404)

    def test_requires_login(self):
        self.client.logout()
        self.assertEqual(self.get('jsmith').status_code, 401)


class TeamDetailTests(DirectoryTestData):
    def get(self, team_id):
        return self.client.get(reverse('team_detail', args=[team_id]))

    def test_returns_team_with_members_from_both_sources(self):
        response = self.get(self.team.id)
        self.assertEqual(response.status_code, 200)
        team = response.json()['team']
        self.assertEqual(team['name'], 'Hornets Gold')
        self.assertEqual(team['school'], 'Sacramento State')
        self.assertEqual(team['game'], 'Valorant')
        self.assertEqual(team['members'], [
            {'handle': 'jsmith', 'gamertag': 'Blaze', 'status': 'Starter', 'game_role': 'Duelist'},
            {'handle': 'ghost', 'gamertag': 'Ghost', 'status': None, 'game_role': 'Controller'},
        ])

    def test_member_in_both_places_is_listed_once(self):
        handles = [m['handle'] for m in self.get(self.team.id).json()['team']['members']]
        self.assertEqual(handles.count('jsmith'), 1)

    def test_missing_team_is_404(self):
        self.assertEqual(self.get(999999).status_code, 404)

    def test_requires_login(self):
        self.client.logout()
        self.assertEqual(self.get(self.team.id).status_code, 401)
