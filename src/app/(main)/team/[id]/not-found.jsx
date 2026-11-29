import Link from 'next/link';
import { SearchX } from 'lucide-react';
import styles from '../../main.module.css';

export default function TeamNotFound() {
  return (
    <div className={styles.notFound}>
      <div className={`${styles.panel} ${styles.notFoundCard}`}>
        <SearchX size={28} />
        <h1 className={styles.panelTitle}>Team not found</h1>
        <p>This team doesn’t exist or has been removed.</p>
        <div className={styles.notFoundActions}>
          <Link href="/search?type=teams" className={`${styles.btn} ${styles.btnPrimary}`}>Search teams</Link>
          <Link href="/discover" className={`${styles.btn} ${styles.btnOutline}`}>Discover</Link>
        </div>
      </div>
    </div>
  );
}
