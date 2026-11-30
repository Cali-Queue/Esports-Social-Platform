import assert from 'node:assert/strict';
import test from 'node:test';
import { ownerProfile, profileEditPayload, saveProfile } from '../src/lib/profile-edit.mjs';

const user = { name: 'Original', handle: 'player', gamertag: 'Player' };

test('owner view uses persisted profile values and retains the identity fallback', () => {
  const player = ownerProfile(user, {
    real_name: 'Updated', bio: 'Hello', school: { name: 'Campus' }, team: { id: 2, name: 'Team' },
    game: 'Valorant', grad_year: 2028, interests: ['Scrims'], show_real_name: false,
  });
  assert.equal(player.handle, 'player');
  assert.equal(player.realName, 'Updated');
  assert.equal(player.showRealName, false);
  assert.equal(player.bio, 'Hello');
  assert.equal(player.school, 'Campus');
  assert.equal(player.teamId, 2);
  assert.equal(player.team, 'Team');
  assert.equal(player.game, 'Valorant');
  assert.equal(player.gradYear, 2028);
  assert.deepEqual(player.interests, ['Scrims']);
  assert.equal(ownerProfile(user, null).realName, 'Original');
});

test('PUT includes all editable fields and serializes explicit clears', () => {
  const fields = new Map(Object.entries({
    real_name: 'Player', bio: '', school_id: '', team_id: '2', grad_year: '', game: '',
    interests: ' Scrims, tournaments \r\n\r\n Events ',
  }));
  assert.deepEqual(profileEditPayload(fields, []), {
    real_name: 'Player', bio: '', school_id: null, team_id: '2', grad_year: null, game: '',
    interests: ['Scrims, tournaments', 'Events'],
  });
  fields.set('interests', '');
  assert.deepEqual(profileEditPayload(fields, ['Events']).interests, []);
  fields.set('interests', 'Scrims\r\nand events');
  assert.deepEqual(profileEditPayload(fields, ['Scrims\nand events']).interests, ['Scrims\nand events']);
});

test('save sends a CSRF-protected PUT and distinguishes validation, authorization, and network errors', async (t) => {
  const document = globalThis.document;
  t.after(() => {
    if (document === undefined) delete globalThis.document;
    else globalThis.document = document;
  });
  globalThis.document = { cookie: 'csrftoken=old' };
  const payload = { real_name: 'Player' };
  const profile = { real_name: 'Player' };
  const fetch = t.mock.method(globalThis, 'fetch', async (path, options) => {
    if (path === '/api/auth/csrf') {
      globalThis.document.cookie = 'csrftoken=updated';
      return new Response();
    }
    return Response.json({ profile });
  });
  assert.deepEqual(await saveProfile(payload), { profile });
  assert.deepEqual(fetch.mock.calls.map(({ arguments: [path] }) => path), ['/api/auth/csrf', '/api/profile/me']);
  assert.deepEqual(fetch.mock.calls[1].arguments[1], {
    method: 'PUT', credentials: 'same-origin', cache: 'no-store',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': 'updated' },
    body: JSON.stringify(payload),
  });

  const errors = { team_id: 'Choose an existing membership.' };
  fetch.mock.mockImplementation(async (path) => path === '/api/auth/csrf'
    ? new Response() : Response.json({ errors }, { status: 400 }));
  assert.deepEqual(await saveProfile(payload), { errors });

  fetch.mock.mockImplementation(async (path) => path === '/api/auth/csrf'
    ? new Response() : new Response('<html>Forbidden</html>', { status: 403 }));
  assert.match((await saveProfile(payload)).message, /could not be authorized/);

  fetch.mock.mockImplementation(async () => { throw new Error('offline'); });
  assert.match((await saveProfile(payload)).message, /Check your connection/);
});
