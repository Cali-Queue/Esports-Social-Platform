// Keep browser requests on Next's origin so the API rewrite carries both cookies.
async function csrfToken() {
  const csrf = await fetch('/api/auth/csrf', { credentials: 'same-origin', cache: 'no-store' });
  if (!csrf.ok) throw new Error('Unable to initialize secure session.');
  const token = document.cookie.split('; ').find((cookie) => cookie.startsWith('csrftoken='))?.slice('csrftoken='.length);
  if (!token) throw new Error('CSRF cookie is missing.');
  return decodeURIComponent(token);
}

export async function csrfJsonRequest(path, method, body) {
  const token = await csrfToken();
  return fetch(path, {
    method, credentials: 'same-origin', cache: 'no-store',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token },
    body: JSON.stringify(body ?? {}),
  });
}

// Sends a FormData body (file uploads). No Content-Type here, the browser adds it with the file boundary.
export async function csrfFormRequest(path, method, formData) {
  const token = await csrfToken();
  return fetch(path, {
    method, credentials: 'same-origin', cache: 'no-store',
    headers: { 'X-CSRFToken': token },
    body: formData,
  });
}

export function authPost(action, body) {
  return csrfJsonRequest(`/api/auth/${action}`, 'POST', body);
}

export function userProfile(user) {
  return {
    ...user, realName: user.name, gamertag: user.gamertag || user.name || user.email,
    initials: (user.gamertag || user.name || user.email).slice(0, 2).toUpperCase(),
    school: user.school || '', team: '', game: '', position: '', rank: '', peakRank: '',
    pronouns: '', bio: '', avatar: user.avatar || '', banner: '/images/profile-banner.jpg', online: true,
    followers: 0, friends: 0, endorsement: 0, interests: [], achievements: [], posts: [],
  };
}
