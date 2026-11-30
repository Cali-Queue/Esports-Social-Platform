import Link from 'next/link';
import { requireUser } from '../../../../lib/auth';
import { backendGet } from '../../../../lib/backend';
import ProfileEditForm from './ProfileEditForm';
import styles from './edit.module.css';

export const metadata = { title: 'Edit profile · Cali Queue' };

export default async function EditProfilePage() {
  await requireUser();
  const { data } = await backendGet('/api/profile/me/');
  const schools = data && (await backendGet('/api/discover/schools/')).data?.schools;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Edit profile</h1>
      {data ? (
        <ProfileEditForm profile={data.profile} schools={schools ?? []} teams={data.available_teams} />
      ) : (
        <>
          <p>This account has no profile to edit.</p>
          <Link href="/profile">Back to profile</Link>
        </>
      )}
    </div>
  );
}
