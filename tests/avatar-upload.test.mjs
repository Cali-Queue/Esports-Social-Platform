import assert from 'node:assert/strict';
import test from 'node:test';
import { MAX_AVATAR_BYTES, avatarFileError, uploadAvatar } from '../src/lib/avatar-upload.mjs';
import { userProfile } from '../src/lib/auth-client.mjs';
import { ownerProfile } from '../src/lib/profile-edit.mjs';
import { profileFromApi } from '../src/lib/player-profile.mjs';

const file = (name, type, size = 100) => ({ name, type, size });

test('jpg and png files pass the client-side check', () => {
  assert.equal(avatarFileError(file('me.png', 'image/png')), '');
  assert.equal(avatarFileError(file('me.JPG', 'image/jpeg')), '');
  assert.equal(avatarFileError(file('me.jpeg', 'image/jpeg', MAX_AVATAR_BYTES)), '');
});

test('unsupported, empty, missing and oversized files get an error message', () => {
  assert.equal(avatarFileError(file('me.gif', 'image/gif')), 'Only JPG and PNG images are allowed.');
  assert.equal(avatarFileError(file('notes.pdf', 'application/pdf')), 'Only JPG and PNG images are allowed.');
  assert.equal(avatarFileError(file('trick.png', 'text/plain')), 'Only JPG and PNG images are allowed.');
  assert.equal(avatarFileError(file('me.png', 'image/png', 0)), 'That file is empty.');
  assert.equal(avatarFileError(file('me.png', 'image/png', MAX_AVATAR_BYTES + 1)), 'Image must be 2 MB or smaller.');
  assert.equal(avatarFileError(null), 'Choose an image to upload.');
});

function mockBrowser(t, uploadResponse) {
  const previous = { fetch: globalThis.fetch, document: globalThis.document };
  t.after(() => {
    globalThis.fetch = previous.fetch;
    if (previous.document === undefined) delete globalThis.document;
    else globalThis.document = previous.document;
  });
  globalThis.document = { cookie: 'csrftoken=abc%20123' };
  const calls = [];
  globalThis.fetch = async (path, options = {}) => {
    calls.push({ path, options });
    if (path === '/api/auth/csrf') return new Response('{}', { status: 200 });
    return uploadResponse();
  };
  return calls;
}

test('upload sends the file as form data with the CSRF header', async (t) => {
  const calls = mockBrowser(t, () => Response.json({ avatar: '/media/avatars/new.png' }));
  const picture = new File(['png'], 'me.png', { type: 'image/png' });
  assert.deepEqual(await uploadAvatar(picture), { avatar: '/media/avatars/new.png' });
  const upload = calls[1];
  assert.equal(upload.path, '/api/profile/me/avatar');
  assert.equal(upload.options.method, 'POST');
  assert.equal(upload.options.headers['X-CSRFToken'], 'abc 123');
  assert.equal(upload.options.headers['Content-Type'], undefined);
  assert.equal(upload.options.body.get('avatar').name, 'me.png');
});

test('upload shows the server error for rejected files and expired sessions', async (t) => {
  let response = Response.json({ errors: { avatar: 'Only JPG and PNG images are allowed.' } }, { status: 400 });
  mockBrowser(t, () => response);
  const picture = new File(['x'], 'me.png', { type: 'image/png' });
  assert.deepEqual(await uploadAvatar(picture), { message: 'Only JPG and PNG images are allowed.' });
  response = Response.json({ detail: 'Log in.' }, { status: 401 });
  assert.match((await uploadAvatar(picture)).message, /session expired/);
});

test('upload reports a network failure', async (t) => {
  mockBrowser(t, () => { throw new TypeError('offline'); });
  assert.match((await uploadAvatar(new File(['x'], 'me.png'))).message, /connection/);
});

test('saved avatar reaches every profile shape, and is empty when there is none', () => {
  const user = { name: 'Me', handle: 'me', gamertag: 'Me', avatar: '/media/avatars/a.png' };
  assert.equal(userProfile(user).avatar, '/media/avatars/a.png');
  assert.equal(userProfile({ ...user, avatar: undefined }).avatar, '');
  assert.equal(ownerProfile(user, { interests: [], avatar: '/media/avatars/b.png' }).avatar, '/media/avatars/b.png');
  assert.equal(profileFromApi({ handle: 'p', gamertag: 'P', avatar: '/media/avatars/c.png' }).avatar, '/media/avatars/c.png');
  assert.equal(profileFromApi({ handle: 'p', gamertag: 'P', avatar: '' }).avatar, '');
});
