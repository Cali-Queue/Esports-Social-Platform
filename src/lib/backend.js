import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

// GET a Django API path from a server component, e.g. backendGet('/api/teams/5/').
// Server requests can't use the browser /api rewrite, so the user's cookies are forwarded
// (same as requireSession in auth.js). Returns { status, data }. A 401 sends the user to /login.
export async function backendGet(path) {
  const backendUrl = process.env.DJANGO_URL || 'http://127.0.0.1:8000';
  const response = await fetch(`${backendUrl}${path}`, {
    headers: { Cookie: (await cookies()).toString() },
    cache: 'no-store',
  });
  if (response.status === 401) redirect('/login');
  if (response.status === 404) return { status: 404, data: null };
  if (!response.ok) throw new Error(`Could not load ${path} (${response.status}).`);
  return { status: response.status, data: await response.json() };
}
