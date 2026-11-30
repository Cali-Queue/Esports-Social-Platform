# profile picture uploads: checks the file, saves it to media/avatars/, removes the old one.

import uuid

from django.core.files.storage import default_storage

MAX_AVATAR_BYTES = 2 * 1024 * 1024  # 2 MB
AVATAR_FOLDER = 'avatars/'
ALLOWED_EXTENSIONS = {'.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png'}

# the first bytes of every real jpg/png file. renaming a .exe to .png won't fake these
SIGNATURES = {
    'jpeg': b'\xff\xd8\xff',
    'png': b'\x89PNG\r\n\x1a\n',
}
SAVED_EXTENSION = {'jpeg': '.jpg', 'png': '.png'}


#works out what kind of image the file really is from its first bytes. None if it isn't jpg/png
def _image_type(upload):
    upload.seek(0)
    start = upload.read(8)
    upload.seek(0)
    for kind, signature in SIGNATURES.items():
        if start.startswith(signature):
            return kind
    return None


#returns an error message for a bad file, or None if the file is ok
def avatar_error(upload):
    if upload is None:
        return 'Choose an image to upload.'
    if upload.size > MAX_AVATAR_BYTES:
        return 'Image must be 2 MB or smaller.'
    if upload.size == 0:
        return 'That file is empty.'

    name = upload.name.lower()
    extension = name[name.rfind('.'):] if '.' in name else ''
    if extension not in ALLOWED_EXTENSIONS:
        return 'Only JPG and PNG images are allowed.'
    # the file's contents have to match its extension, not just its name
    if _image_type(upload) != ALLOWED_EXTENSIONS[extension]:
        return 'That file isn\'t a valid JPG or PNG image.'
    return None


#saves the new picture under a random name and returns its url, e.g. /media/avatars/3f2a....png
def save_avatar(upload):
    # random name so users can't overwrite each other's files and browsers don't show a cached old picture
    name = f'{AVATAR_FOLDER}{uuid.uuid4().hex}{SAVED_EXTENSION[_image_type(upload)]}'
    saved_name = default_storage.save(name, upload)
    return default_storage.url(saved_name)


#deletes a picture this feature uploaded. ignores anything else (empty, mock urls, outside avatars/)
def delete_avatar(url):
    prefix = default_storage.url(AVATAR_FOLDER)
    if not url or not url.startswith(prefix):
        return
    name = AVATAR_FOLDER + url[len(prefix):]
    if '/' in name[len(AVATAR_FOLDER):] or '..' in name:
        return  # only plain files directly inside avatars/
    if default_storage.exists(name):
        default_storage.delete(name)
