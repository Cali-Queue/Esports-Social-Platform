'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, ChevronDown, Compass, House, LogOut, Map as MapIcon, MessageCircle, Search, UserRound } from 'lucide-react';
import { useUser } from '../../../components/AuthProvider';
import { userProfile } from '../../../lib/auth-client.mjs';
import { MAX_SEARCH_LENGTH } from '../../../lib/search-query.mjs';
import AvatarImage from './AvatarImage';
import { useFriendRequests } from './FriendRequestsProvider';
import styles from '../main.module.css';

// map and messages are placeholder pages until those tickets are done
const LINKS = [
  { href: '/home', label: 'Home Feed', icon: House },
  { href: '/discover', label: 'Discover', icon: Compass, match: ['/discover', '/players'] },
  { href: '/map', label: 'Map', icon: MapIcon },
  { href: '/messages', label: 'Messages', icon: MessageCircle },
  { href: '/notifications', label: 'Notifications', icon: Bell },
];

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const me = userProfile(useUser());
  const { incoming } = useFriendRequests();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // close the account menu when clicking anywhere else
  useEffect(() => {
    if (!menuOpen) return;
    function onClick(event) {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [menuOpen]);

  // close it after navigating too
  useEffect(() => setMenuOpen(false), [pathname]);

  // student + team results live on /search, which also checks the query and shows any error
  function handleSearch(event) {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get('q').trim();
    router.push(text ? `/search?q=${encodeURIComponent(text)}` : '/search');
  }

  return (
    <header className={styles.nav}>
      <Link href="/home" className={styles.brand}>
        <span className={styles.logo}>CCE</span>
        <span className={styles.brandName}>California Collegiate Esports</span>
      </Link>

      <nav className={styles.navLinks} aria-label="Main">
        {LINKS.map(({ href, label, icon: Icon, match = [href] }) => {
          const active = match.some((path) => pathname.startsWith(path));
          const badge = href === '/notifications' ? incoming.length : 0;
          return (
            <Link
              key={href}
              href={href}
              className={`${styles.navLink} ${active ? styles.navLinkActive : ''}`}
              aria-current={active ? 'page' : undefined}
              aria-label={badge ? `${label}, ${badge} new` : undefined}
            >
              <span className={styles.navIcon}>
                <Icon size={18} />
                {badge > 0 && <span className={styles.navBadge}>{badge}</span>}
              </span>
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className={styles.navRight}>
        <form className={styles.search} role="search" onSubmit={handleSearch}>
          <Search size={17} />
          {/* TODO(backend): suggestions dropdown from GET /api/search/suggest (Story 2.5) */}
          <input
            type="search"
            name="q"
            placeholder="Students or teams"
            aria-label="Search students or teams"
            maxLength={MAX_SEARCH_LENGTH}
          />
        </form>

        <div className={styles.account} ref={menuRef}>
          <button
            type="button"
            className={styles.accountButton}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Account menu"
          >
            <span className={`${styles.avatar} ${styles.avatarSm}`}>
              <AvatarImage person={me} />
              <span className={styles.onlineDot} />
            </span>
            <ChevronDown size={16} className={menuOpen ? styles.chevronOpen : ''} />
          </button>

          {menuOpen && (
            <div className={styles.menu} role="menu">
              <div className={styles.menuHeader}>
                <strong>{me.gamertag}</strong>
                <span>{me.school}</span>
              </div>
              <Link href="/profile" className={styles.menuItem} role="menuitem">
                <UserRound size={16} /> View profile
              </Link>
              <Link href="/logout" className={styles.menuItem} role="menuitem">
                <LogOut size={16} /> Log out
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
