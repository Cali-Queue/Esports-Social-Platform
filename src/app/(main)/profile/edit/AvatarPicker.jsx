'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus } from 'lucide-react';
import { AVATAR_TYPES, avatarFileError, uploadAvatar } from '../../../../lib/avatar-upload.mjs';
import AvatarImage from '../../_components/AvatarImage';
import formStyles from '../../../setup/setup.module.css';
import mainStyles from '../../main.module.css';
import styles from './edit.module.css';

// Profile picture section of /profile/edit.
// Pick a file -> see a preview -> Save picture uploads it. Cancel goes back to the current picture.
export default function AvatarPicker({ avatar, initials }) {
  const router = useRouter();
  const [current, setCurrent] = useState(avatar);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  // the preview is a temporary browser-only url, free it when it's replaced or the page closes
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  function clearChoice() {
    setFile(null);
    setPreview('');
  }

  function handleChoose(event) {
    const chosen = event.target.files?.[0];
    event.target.value = ''; // lets the same file be picked again after Cancel
    if (!chosen) return;
    setMessage('');
    const problem = avatarFileError(chosen);
    if (problem) {
      clearChoice();
      setError(problem);
      return;
    }
    setError('');
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  }

  async function handleSave() {
    if (!file || saving) return;
    setSaving(true);
    setError('');
    const result = await uploadAvatar(file);
    setSaving(false);
    if (!result.avatar) {
      setError(result.message);
      return;
    }
    setCurrent(result.avatar);
    clearChoice();
    setMessage('Profile picture updated.');
    router.refresh(); // reloads the navbar and the rest of the page with the new picture
  }

  return (
    <section className={`${mainStyles.panel} ${styles.group} ${styles.avatarSection}`} aria-labelledby="avatar-heading">
      <h2 id="avatar-heading" className={mainStyles.panelTitle}>Profile picture</h2>
      <div className={styles.avatarRow}>
        <span className={`${mainStyles.avatar} ${mainStyles.avatarXl}`}>
          <AvatarImage person={{ avatar: preview || current, initials }} />
        </span>

        <div className={styles.avatarControls}>
          <p id="avatar-note" className={formStyles.hint}>
            {file ? 'Preview. Save to use this picture.' : 'JPG or PNG, up to 2 MB.'}
          </p>
          <div className={styles.actions}>
            <label className={`${mainStyles.btn} ${mainStyles.btnOutline} ${styles.chooseButton}`} aria-disabled={saving || undefined}>
              <ImagePlus size={16} />
              {current || file ? 'Choose a different image' : 'Choose image'}
              <input
                type="file"
                accept={AVATAR_TYPES.join(',')}
                className={formStyles.fileInput}
                onChange={handleChoose}
                disabled={saving}
                aria-describedby="avatar-note"
              />
            </label>
            {file && (
              <>
                <button type="button" className={`${mainStyles.btn} ${mainStyles.btnPrimary}`} onClick={handleSave} disabled={saving}>
                  {saving ? 'Uploading…' : 'Save picture'}
                </button>
                {!saving && (
                  <button type="button" className={`${mainStyles.btn} ${mainStyles.btnOutline}`} onClick={clearChoice}>
                    Cancel
                  </button>
                )}
              </>
            )}
          </div>
          {error && <p className={formStyles.error} role="alert">{error}</p>}
          {message && <p className={styles.avatarSaved} role="status">{message}</p>}
        </div>
      </div>
    </section>
  );
}
