'use client';

import { useEffect, useState } from 'react';
import { consumeProfileSaved } from '../../../lib/profile-edit.mjs';
import styles from './edit/edit.module.css';

export default function ProfileSaveStatus({ handle }) {
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    if (consumeProfileSaved(handle)) setUpdated(true);
  }, [handle]);

  return <div role="status">{updated && <p className={styles.confirmation}>Profile updated</p>}</div>;
}
