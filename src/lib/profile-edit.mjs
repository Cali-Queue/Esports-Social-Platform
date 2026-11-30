import { csrfJsonRequest, userProfile } from './auth-client.mjs';

const SAVE_CONFIRMATION_KEY = 'profile-save-confirmation';

export function markProfileSaved(handle) {
  try {
    window.sessionStorage.setItem(SAVE_CONFIRMATION_KEY, handle);
  } catch {
    // Storage can be unavailable. The saved profile is still accessible.
  }
}

export function consumeProfileSaved(handle) {
  try {
    const savedHandle = window.sessionStorage.getItem(SAVE_CONFIRMATION_KEY);
    window.sessionStorage.removeItem(SAVE_CONFIRMATION_KEY);
    return Boolean(handle) && savedHandle === handle;
  } catch {
    return false;
  }
}

export function ownerProfile(user, profile) {
  const player = userProfile(user);
  if (!profile) return player;
  return {
    ...player,
    realName: profile.real_name,
    showRealName: profile.show_real_name,
    school: profile.school?.name ?? '',
    team: profile.team?.name ?? '',
    teamId: profile.team?.id ?? null,
    gradYear: profile.grad_year,
    game: profile.game,
    bio: profile.bio,
    interests: profile.interests,
    avatar: profile.avatar ?? player.avatar,
  };
}

export function profileEditPayload(fields, savedInterests) {
  const interests = fields.get('interests').replace(/\r\n?/g, '\n');
  return {
    real_name: fields.get('real_name'),
    bio: fields.get('bio'),
    school_id: fields.get('school_id') || null,
    grad_year: fields.get('grad_year') || null,
    team_id: fields.get('team_id') || null,
    game: fields.get('game'),
    interests: interests === savedInterests.join('\n').replace(/\r\n?/g, '\n')
      ? savedInterests
      : interests.split('\n').map((interest) => interest.trim()).filter(Boolean),
  };
}

export async function saveProfile(payload) {
  try {
    const response = await csrfJsonRequest('/api/profile/me', 'PUT', payload);
    const data = await response.json().catch(() => ({}));
    if (response.ok && data.profile) return { profile: data.profile };
    if (response.status === 400 && data.errors) return { errors: data.errors };
    if (response.status === 401) return { message: 'Your session expired. Sign in again to save your changes.' };
    if (response.status === 403) return { message: data.detail || 'Your changes could not be authorized. Please try again.' };
    return { message: data.detail || 'Could not save your profile. Please try again.' };
  } catch {
    return { message: 'Could not save your profile. Check your connection and try again.' };
  }
}
