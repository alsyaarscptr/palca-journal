import Link from 'next/link';
import styles from '@/app/journal/journal.module.css';

export default function AccessDenied() {
  return (
    <div className={styles.empty}>
      <span className={styles.emptyIcon} aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="5" y="11" width="14" height="9" rx="2.5" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
      </span>
      <h2 className={styles.emptyTitle}>Akses ditolak</h2>
      <p className={styles.emptyText}>
        Kamu hanya bisa melihat jurnal orang yang sudah menjadi temanmu.
      </p>
      <div className={styles.emptyActions}>
        <Link href="/social" className={styles.backLink}>
          Kembali ke Sosial
        </Link>
      </div>
    </div>
  );
}
