'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { markProfileSaved, profileEditPayload, saveProfile } from '../../../../lib/profile-edit.mjs';
import formStyles from '../../../setup/setup.module.css';
import mainStyles from '../../main.module.css';
import styles from './edit.module.css';

function Field({ name, label, error, hint, children }) {
  return (
    <div className={formStyles.field}>
      <label htmlFor={name} className={formStyles.label}>{label}</label>
      {children({
        id: name,
        name,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error || hint ? `${name}-note` : undefined,
      })}
      {(error || hint) && (
        <p id={`${name}-note`} className={error ? formStyles.error : formStyles.hint}>{error || hint}</p>
      )}
    </div>
  );
}

export default function ProfileEditForm({ profile, schools, teams }) {
  const submitting = useRef(false);
  const [hydrated, setHydrated] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const campusOptions = profile.school && !schools.some(({ id }) => id === profile.school.id)
    ? [profile.school, ...schools]
    : schools;

  useEffect(() => setHydrated(true), []);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!hydrated || submitting.current) return;
    const fields = new FormData(event.currentTarget);
    submitting.current = true;
    setSaving(true);
    setErrors({});
    setFormError('');

    const result = await saveProfile(profileEditPayload(fields, profile.interests));
    if (result.profile) {
      markProfileSaved(profile.handle);
      window.location.replace('/profile');
      return;
    }
    setErrors(result.errors ?? {});
    setFormError(result.message ?? 'Review the highlighted fields and try again.');
    submitting.current = false;
    setSaving(false);
  }

  return (
    <form method="post" onSubmit={handleSubmit}>
      <fieldset className={styles.fields} disabled={!hydrated || saving}>
        <section className={`${mainStyles.panel} ${styles.group}`} aria-labelledby="details-heading">
          <h2 id="details-heading" className={mainStyles.panelTitle}>Profile details</h2>
          <Field name="real_name" label="Real name" error={errors.real_name}>
            {(props) => <input {...props} className={formStyles.input} defaultValue={profile.real_name} maxLength={200} required />}
          </Field>
          <Field name="bio" label="Bio" error={errors.bio} hint="Up to 500 characters">
            {(props) => <textarea {...props} className={`${formStyles.input} ${formStyles.textarea}`} defaultValue={profile.bio} maxLength={500} />}
          </Field>
        </section>

        <section className={`${mainStyles.panel} ${styles.group}`} aria-labelledby="school-heading">
          <h2 id="school-heading" className={mainStyles.panelTitle}>School</h2>
          <Field name="school_id" label="Campus" error={errors.school_id}>
            {(props) => (
              <select {...props} className={formStyles.input} defaultValue={profile.school?.id ?? ''}>
                <option value="">No school</option>
                {campusOptions.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            )}
          </Field>
          <Field name="grad_year" label="Graduation year" error={errors.grad_year}>
            {(props) => <input {...props} className={formStyles.input} type="number" min={2000} max={2100} defaultValue={profile.grad_year ?? ''} />}
          </Field>
        </section>

        <section className={`${mainStyles.panel} ${styles.group}`} aria-labelledby="team-heading">
          <h2 id="team-heading" className={mainStyles.panelTitle}>Team and game</h2>
          <Field name="team_id" label="Current team" error={errors.team_id} hint="Choose a team you already belong to.">
            {(props) => (
              <select {...props} className={formStyles.input} defaultValue={profile.team?.id ?? ''}>
                <option value="">No team</option>
                {profile.team && !teams.some(({ id }) => id === profile.team.id) && (
                  <option value={profile.team.id}>{profile.team.name} (current)</option>
                )}
                {teams.map(({ id, name, school }) => <option key={id} value={id}>{name} · {school}</option>)}
              </select>
            )}
          </Field>
          <Field name="game" label="Main game" error={errors.game}>
            {(props) => <input {...props} className={formStyles.input} defaultValue={profile.game} maxLength={50} />}
          </Field>
        </section>

        <section className={`${mainStyles.panel} ${styles.group}`} aria-labelledby="interests-heading">
          <h2 id="interests-heading" className={mainStyles.panelTitle}>Interests</h2>
          <Field name="interests" label="Profile interests" error={errors.interests} hint="Enter one interest per line, up to 20.">
            {(props) => <textarea {...props} className={`${formStyles.input} ${formStyles.textarea}`} defaultValue={profile.interests.join('\n')} />}
          </Field>
        </section>
      </fieldset>

      {formError && <p className={formStyles.error} role="alert">{formError}</p>}
      <div className={styles.actions}>
        <button className={`${mainStyles.btn} ${mainStyles.btnPrimary}`} type="submit" disabled={!hydrated || saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        {!saving && <Link className={`${mainStyles.btn} ${mainStyles.btnOutline}`} href="/profile">Cancel</Link>}
      </div>
    </form>
  );
}
