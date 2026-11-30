import { notFound } from "next/navigation";
import styles from "./teams.module.css";
import SchoolTabs from "./SchoolTabs";
import FollowButton from "./FollowButton";
import { getSchool } from "../../_data/schools";

// [schoolId] in the folder name means this one layout works for every school.
// For /teams/uc-davis, params.schoolId is "uc-davis".
export default async function SchoolLayout({ children, params }) {
  const { schoolId } = await params;
  const school = getSchool(schoolId);

  // Unknown school in the URL → show the 404 page.
  if (!school) notFound();

  return (
    <div className={styles.page}>
      {/* School banner */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroAvatar}>{school.initials}</div>
          <div>
            <div className={styles.heroTitleRow}>
              <h1 className={styles.heroTitle}>{school.fullName}</h1>
              <span className={`${styles.badge} ${styles.badgeTeal}`}>Verified</span>
            </div>
            <p className={styles.heroTagline}>{school.description}</p>
            <p className={styles.heroMeta}>
              {school.teams.length} active {school.teams.length === 1 ? "team" : "teams"} · {school.location}
            </p>
          </div>
          {/* key resets the button when you switch to a different school */}
          <FollowButton key={school.id} />
        </div>
      </section>

      {/* Tabs */}
      <SchoolTabs />

      {/* The current tab's page shows here */}
      {children}
    </div>
  );
}
