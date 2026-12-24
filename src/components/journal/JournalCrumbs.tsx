import Link from 'next/link';
import styles from '@/app/journal/journal.module.css';

export interface Crumb {
  label: string;
  href?: string;
}

export default function JournalCrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className={styles.crumbs} aria-label="Breadcrumb">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className={styles.crumbItem}>
          {index > 0 && (
            <span className={styles.crumbSep} aria-hidden="true">
              /
            </span>
          )}
          {item.href ? (
            <Link href={item.href} className={styles.crumbLink}>
              {item.label}
            </Link>
          ) : (
            <span className={styles.crumbCurrent} aria-current="page">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
