import { cache } from 'react';
import { requireUser } from '../../../../lib/auth';
import { backendGet } from '../../../../lib/backend';
import { profileFromApi } from '../../../../lib/player-profile.mjs';
import { notFound, redirect } from 'next/navigation';
import ProfileView from '../../_components/ProfileView';
import PlayerActions from './PlayerActions';
import { getPlayer } from '../../_data/mockPlayers';

// Loads a player from the database (GET /api/players/<handle>).
// cache() means the page and its metadata share one request.
const loadPlayer = cache(async (handle) => {
  const { data } = await backendGet(`/api/players/${encodeURIComponent(handle)}/`);
  if (data) return profileFromApi(data.player);
  // TODO(backend): remove once the home feed, friend requests and notifications stop linking to
  // mock players (kairoarc, astrazen...). Until then their links would otherwise show "not found".
  return getPlayer(handle) ?? null;
});

// Another player's profile, e.g. /players/astrazen
export default async function PlayerProfilePage({ params }) {
  const { handle } = await params;
  // your own handle goes to the editable version
  if (handle.toLowerCase() === (await requireUser()).handle?.toLowerCase()) redirect('/profile');

  const player = await loadPlayer(handle);
  if (!player) notFound();

  return <ProfileView player={player} actions={<PlayerActions handle={player.handle} />} />;
}

export async function generateMetadata({ params }) {
  const { handle } = await params;
  const player = await loadPlayer(handle);
  return { title: player ? `${player.gamertag} · Cali Queue` : 'Player not found · Cali Queue' };
}
