import { requireUser } from '../../../lib/auth';
import { backendGet } from '../../../lib/backend';
import { ownerProfile } from '../../../lib/profile-edit.mjs';
import Link from 'next/link';
import { Pencil } from 'lucide-react';
import ProfileView from '../_components/ProfileView';
import ProfileSaveStatus from './ProfileSaveStatus';
import { players } from '../_data/mockPlayers';
import styles from '../main.module.css';

export const metadata = { title: 'My profile · Cali Queue' };

// The logged-in user's own profile. Same layout as /players/[handle],
// but with Edit instead of Follow / Add friend / Message.
export default async function MyProfilePage() {
  const user = await requireUser();
  const { data } = await backendGet('/api/profile/me/');
  const me = ownerProfile(user, data?.profile);
  // TODO(backend): real suggestions endpoint
  const suggested = Object.values(players).filter((p) => p.handle !== me.handle);

  return (
    <>
      <ProfileSaveStatus key={me.handle} handle={me.handle} />
      <ProfileView
        player={me}
        isOwner
        sidebarExtra={
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Players you may know</h3>
            <ul className={styles.suggestions}>
              {suggested.map((p) => (
                <li key={p.handle} className={styles.suggestion}>
                  <span className={`${styles.avatar} ${styles.avatarMd}`}>{p.initials}</span>
                  <span className={styles.suggestionText}>
                    <strong>{p.gamertag}</strong>
                    <span>{p.school} · {p.position}</span>
                  </span>
                  <Link href={`/players/${p.handle}`} className={`${styles.btn} ${styles.btnTealOutline} ${styles.btnSm}`}>
                    View
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        }
        actions={
          <Link href="/profile/edit" className={`${styles.btn} ${styles.btnPrimary}`}>
            <Pencil size={16} /> Edit profile
          </Link>
        }
      />
    </>
  );
}
