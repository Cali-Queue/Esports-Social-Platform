import { csrfFormRequest } from './auth-client.mjs';

// Same limits as accounts/avatar_upload.py. The server checks again, this just gives faster feedback.
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
export const AVATAR_TYPES = ['image/jpeg', 'image/png'];
const AVATAR_EXTENSIONS = ['.jpg', '.jpeg', '.png'];

// Returns an error message for a file the server would reject, or '' if it looks fine.
export function avatarFileError(file) {
  if (!file) return 'Choose an image to upload.';
  const name = file.name.toLowerCase();
  if (!AVATAR_TYPES.includes(file.type) || !AVATAR_EXTENSIONS.some((ext) => name.endsWith(ext))) {
    return 'Only JPG and PNG images are allowed.';
  }
  if (file.size === 0) return 'That file is empty.';
  if (file.size > MAX_AVATAR_BYTES) return 'Image must be 2 MB or smaller.';
  return '';
}

// POST /api/profile/me/avatar. Returns { avatar } on success or { message } on failure.
export async function uploadAvatar(file) {
  const body = new FormData();
  body.append('avatar', file);
  try {
    const response = await csrfFormRequest('/api/profile/me/avatar', 'POST', body);
    const data = await response.json().catch(() => ({}));
    if (response.ok && data.avatar) return { avatar: data.avatar };
    if (response.status === 400 && data.errors?.avatar) return { message: data.errors.avatar };
    if (response.status === 401) return { message: 'Your session expired. Sign in again to change your picture.' };
    if (response.status === 413) return { message: 'Image must be 2 MB or smaller.' };
    return { message: data.detail || 'Could not upload your picture. Please try again.' };
  } catch {
    return { message: 'Could not upload your picture. Check your connection and try again.' };
  }
}
