import styles from '../main.module.css';

// What goes inside an avatar circle: the uploaded picture, or the initials when there isn't one (the default).
// alt is empty because the gamertag is always shown right next to it.
export default function AvatarImage({ person }) {
  if (!person.avatar) return person.initials;
  // eslint-disable-next-line @next/next/no-img-element -- uploaded files come from Django, not the Next image pipeline
  return <img src={person.avatar} alt="" className={styles.avatarImg} />;
}
