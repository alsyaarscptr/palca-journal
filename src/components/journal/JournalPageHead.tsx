import type { ReactNode } from 'react';
import JournalCrumbs, { type Crumb } from './JournalCrumbs';
import styles from '@/app/journal/journal.module.css';

interface JournalPageHeadProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  crumbs?: Crumb[];
  action?: ReactNode;
}

export default function JournalPageHead({
  eyebrow,
  title,
  subtitle,
  crumbs,
  action,
}: JournalPageHeadProps) {
  return (
    <div className={styles.pageHead}>
      {crumbs && <JournalCrumbs items={crumbs} />}
      <div className={styles.pageHeadRow}>
        <div className={styles.pageHeadText}>
          {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
          <h1 className={styles.pageTitle}>{title}</h1>
          {subtitle && <p className={styles.pageSubtitle}>{subtitle}</p>}
        </div>
        {action && <div className={styles.pageHeadAction}>{action}</div>}
      </div>
    </div>
  );
}
