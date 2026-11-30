"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import styles from "./teams.module.css";

export default function SchoolTabs() {
  const { schoolId } = useParams();
  const pathname = usePathname();
  const base = `/teams/${schoolId}`;

  // href: null means the tab isn't built yet.
  const tabs = [
    { label: "Overview", href: base },
    { label: "Teams & games", href: `${base}/games` },
    { label: "Rosters", href: `${base}/rosters` },
    { label: "Events & news", href: null },
    { label: "School Wiki", href: `${base}/wiki` },
  ];

  return (
    <nav className={styles.tabs}>
      {tabs.map((tab) =>
        tab.href ? (
          <Link
            key={tab.label}
            href={tab.href}
            className={pathname === tab.href ? styles.activeTab : undefined}
          >
            {tab.label}
          </Link>
        ) : (
          <span key={tab.label} className={styles.tabDisabled} title="Coming soon">
            {tab.label}
          </span>
        )
      )}
    </nav>
  );
}
