import shutil
import tempfile

from django.core.files.storage import default_storage
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, TestCase, override_settings
from django.urls import reverse

from .avatar_upload import MAX_AVATAR_BYTES
from .models import User, UserProfile

# tiny fake files that start with the real jpg/png signatures
PNG_BYTES = b'\x89PNG\r\n\x1a\n' + b'\x00' * 32
JPG_BYTES = b'\xff\xd8\xff\xe0' + b'\x00' * 32

# uploads go to a throwaway folder instead of the real media/ folder
TEST_MEDIA = tempfile.mkdtemp()


def png(name='me.png', data=PNG_BYTES, content_type='image/png'):
    return SimpleUploadedFile(name, data, content_type=content_type)


@override_settings(MEDIA_ROOT=TEST_MEDIA)
class AvatarUploadTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.owner = User.objects.create_user('owner@example.com', 'password', real_name='Owner', isEmailVerified=True)
        cls.other = User.objects.create_user('other@example.com', 'password', real_name='Other', isEmailVerified=True)
        UserProfile.objects.create(user=cls.owner, handle='owner', gamertag='Owner')
        UserProfile.objects.create(user=cls.other, handle='other', gamertag='Other')

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(TEST_MEDIA, ignore_errors=True)
        super().tearDownClass()

    def setUp(self):
        self.url = reverse('my_avatar')
        self.client.force_login(self.owner)

    def upload(self, file):
        return self.client.post(self.url, {'avatar': file})

    def saved_avatar(self, user=None):
        return UserProfile.objects.get(user=user or self.owner).avatar

    def file_name(self, url):
        return url.removeprefix('/media/')

    # ESP-69: valid uploads are stored and the database points at them
    def test_png_upload_is_saved_and_linked_to_profile(self):
        response = self.upload(png())
        self.assertEqual(response.status_code, 200)
        avatar = response.json()['avatar']
        self.assertTrue(avatar.startswith('/media/avatars/'))
        self.assertTrue(avatar.endswith('.png'))
        self.assertEqual(self.saved_avatar(), avatar)
        self.assertTrue(default_storage.exists(self.file_name(avatar)))

    def test_jpg_and_jpeg_uploads_are_accepted(self):
        for name in ('me.jpg', 'ME.JPEG'):
            response = self.upload(png(name=name, data=JPG_BYTES, content_type='image/jpeg'))
            self.assertEqual(response.status_code, 200, name)
            self.assertTrue(response.json()['avatar'].endswith('.jpg'))

    def test_saved_picture_shows_in_profile_player_and_session_responses(self):
        avatar = self.upload(png()).json()['avatar']
        self.assertEqual(self.client.get(reverse('my_profile')).json()['profile']['avatar'], avatar)
        self.assertEqual(self.client.get('/api/players/owner/').json()['player']['avatar'], avatar)
        self.assertEqual(self.client.get('/api/auth/me/').json()['user']['avatar'], avatar)

    # ESP-69/70: replacing swaps the reference and removes the old file
    def test_replacing_picture_updates_reference_and_deletes_old_file(self):
        first = self.upload(png()).json()['avatar']
        second = self.upload(png(name='new.jpg', data=JPG_BYTES)).json()['avatar']
        self.assertNotEqual(first, second)
        self.assertEqual(self.saved_avatar(), second)
        self.assertFalse(default_storage.exists(self.file_name(first)))
        self.assertTrue(default_storage.exists(self.file_name(second)))

    def test_replacing_a_non_upload_avatar_leaves_other_files_alone(self):
        UserProfile.objects.filter(user=self.owner).update(avatar='/images/profile-banner.jpg')
        self.assertEqual(self.upload(png()).status_code, 200)

    # ESP-69: invalid and oversized files are rejected and nothing changes
    def test_unsupported_formats_are_rejected(self):
        for name, data in (('me.gif', b'GIF89a' + b'\x00' * 32), ('notes.txt', b'hello'), ('noext', PNG_BYTES)):
            response = self.upload(png(name=name, data=data, content_type='application/octet-stream'))
            self.assertEqual(response.status_code, 400, name)
            self.assertEqual(response.json()['errors']['avatar'], 'Only JPG and PNG images are allowed.')
        self.assertEqual(self.saved_avatar(), '')

    def test_renamed_file_that_is_not_really_an_image_is_rejected(self):
        response = self.upload(png(name='virus.png', data=b'MZ' + b'\x00' * 32))
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()['errors']['avatar'], 'That file isn\'t a valid JPG or PNG image.')
        # a png saved with a .jpg name doesn't match either
        self.assertEqual(self.upload(png(name='me.jpg')).status_code, 400)
        self.assertEqual(self.saved_avatar(), '')

    def test_oversized_file_is_rejected(self):
        big = PNG_BYTES + b'\x00' * MAX_AVATAR_BYTES
        response = self.upload(png(data=big))
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()['errors']['avatar'], 'Image must be 2 MB or smaller.')
        self.assertEqual(self.saved_avatar(), '')

    def test_missing_or_empty_file_is_rejected(self):
        self.assertEqual(self.client.post(self.url, {}).json()['errors']['avatar'], 'Choose an image to upload.')
        self.assertEqual(self.upload(png(data=b'')).status_code, 400)

    # ESP-69: only a logged-in user, and only for their own profile
    def test_logged_out_users_cannot_upload(self):
        self.client.logout()
        response = self.upload(png())
        self.assertEqual(response.status_code, 401)
        self.assertEqual(self.saved_avatar(), '')

    def test_upload_only_changes_the_logged_in_users_profile(self):
        self.upload(png())
        self.assertEqual(self.saved_avatar(self.other), '')

    def test_only_post_is_allowed(self):
        self.assertEqual(self.client.get(self.url).status_code, 405)

    def test_upload_requires_csrf_token(self):
        client = Client(enforce_csrf_checks=True)
        client.force_login(self.owner)
        self.assertEqual(client.post(self.url, {'avatar': png()}).status_code, 403)
