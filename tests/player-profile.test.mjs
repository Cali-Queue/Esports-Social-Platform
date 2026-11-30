import test from 'node:test';
import assert from 'node:assert/strict';
import { profileFromApi } from '../src/lib/player-profile.mjs';

test('maps an API player onto the ProfileView shape', () => {
  const player = profileFromApi({
    handle: 'jsmith', gamertag: 'Blaze', account_role: 'Member', show_real_name: true,
    real_name: 'Jake Smith', pronouns: 'he/him', bio: 'Entry fragger', grad_year: 2027,
    school: 'Sacramento State', team: { id: 4, name: 'Hornets Gold' }, game: 'Valorant',
    role: 'Duelist', rank: 'Gold 2', looking_for_team: true, interests: ['Scrims'],
    avatar: '', banner: '',
  });
  assert.equal(player.initials, 'BL');
  assert.equal(player.realName, 'Jake Smith');
  assert.equal(player.team, 'Hornets Gold');
  assert.equal(player.teamId, 4);
  assert.equal(player.position, 'Duelist');
  assert.equal(player.role, 'Member');
  assert.equal(player.lookingForTeam, true);
  assert.deepEqual(player.interests, ['Scrims']);
  assert.equal(player.banner, '/images/profile-banner.jpg');
});

test('fills safe defaults for fields the database does not have', () => {
  const player = profileFromApi({ handle: 'ghost', gamertag: '', show_real_name: false, real_name: null, team: null });
  assert.equal(player.gamertag, 'ghost');
  assert.equal(player.realName, '');
  assert.equal(player.showRealName, false);
  assert.equal(player.team, '');
  assert.equal(player.teamId, null);
  assert.deepEqual(player.interests, []);
  assert.deepEqual(player.posts, []);
  assert.deepEqual(player.achievements, []);
  assert.equal(player.followers, 0);
});
