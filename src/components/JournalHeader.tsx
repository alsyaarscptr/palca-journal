import Link from 'next/link';
import { logout } from '@/app/auth-actions';
import ThemeToggle from './ThemeToggle';
import styles from './JournalHeader.module.css';

interface JournalHeaderProps {
  userName?: string | null;
  backHref?: string;
  backLabel?: string;
}

export default function JournalHeader({
  userName,
  backHref,
  backLabel,
}: JournalHeaderProps) {
  return (
    <header className={styles.bar}>
      <Link href="/" className={styles.brand}>
        <span className={styles.brandMark} aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.2l1.1-1.6A1 1 0 0 1 9.6 4h4.8a1 1 0 0 1 .8.4L16.3 6h1.2A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5v-8z" />
            <circle cx="12" cy="12.5" r="3.2" />
          </svg>
        </span>
        <span className={styles.brandText}>Jurnal Kenangan</span>
      </Link>

      <nav className={styles.nav} aria-label="Navigasi utama">
        {backHref ? (
          <Link href={backHref} className={styles.link}>
            {backLabel ?? 'Kembali'}
          </Link>
        ) : (
          <Link href="/social" className={styles.link}>
            Sosial
          </Link>
        )}
        {userName && <span className={styles.greeting}>Hai, {userName}</span>}
        <ThemeToggle />
        <form action={logout}>
          <button type="submit" className={styles.logout}>
            Keluar
          </button>
        </form>
      </nav>
    </header>
  );
}
