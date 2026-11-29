import { cache } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Users } from 'lucide-react';
import { backendGet } from '../../../../lib/backend';
import styles from './team.module.css';

// Loads one team and its members from the database (GET /api/teams/<id>).
// cache() means the page and its metadata share one request.
const loadTeam = cache(async (id) => {
  if (!/^\d+$/.test(id)) return null; // ids are numbers, anything else can't be a team
  const { data } = await backendGet(`/api/teams/${id}/`);
  return data?.team ?? null;
});

// One team's profile, e.g. /team/5. Opened from search results and from a player's profile.
// (The /teams pages are the school overview, this is a single team.)
export default async function TeamProfilePage({ params }) {
  const { id } = await params;
  const team = await loadTeam(id);
  if (!team) notFound();

  return (
    <div className={styles.page}>
      <header className={`${styles.panel} ${styles.header}`}>
        <span className={styles.avatar} aria-hidden="true">{team.name.slice(0, 2).toUpperCase()}</span>
        <div>
          <h1 className={styles.name}>{team.name}</h1>
          <p className={styles.school}>{team.school}</p>
          {team.game && <span className={styles.gameBadge}>{team.game}</span>}
        </div>
      </header>

      <section className={styles.panel} aria-labelledby="roster-heading">
        <h2 id="roster-heading" className={styles.sectionTitle}>
          Roster <span className={styles.count}>{team.members.length}</span>
        </h2>

        {team.members.length === 0 ? (
          <p className={styles.empty}>
            <Users size={18} aria-hidden="true" /> No players on this team yet.
          </p>
        ) : (
          <ul className={styles.roster}>
            {team.members.map((member) => (
              <li key={member.handle} className={styles.member}>
                <span className={styles.memberAvatar} aria-hidden="true">
                  {member.gamertag.slice(0, 2).toUpperCase()}
                </span>
                <span className={styles.memberText}>
                  <strong>{member.gamertag}</strong>
                  <span>{[member.game_role, member.status].filter(Boolean).join(' · ') || 'Player'}</span>
                </span>
                <Link
                  href={`/players/${encodeURIComponent(member.handle)}`}
                  className={styles.viewLink}
                  aria-label={`View ${member.gamertag}'s profile`}
                >
                  View
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const team = await loadTeam(id);
  return { title: team ? `${team.name} · Cali Queue` : 'Team not found · Cali Queue' };
}
