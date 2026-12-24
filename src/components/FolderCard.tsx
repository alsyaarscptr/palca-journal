import Link from 'next/link';
import CountPill from './CountPill';
import PhotoStack from './PhotoStack';
import styles from './FolderCard.module.css';

interface FolderCardProps {
  title: string;
  href: string;
  images?: string[];
  count?: number;
  countLabel?: string;
  subtitle?: string;
  className?: string;
}

export default function FolderCard({
  title,
  href,
  images = [],
  count,
  countLabel = 'foto',
  subtitle,
  className = '',
}: FolderCardProps) {
  return (
    <Link href={href} className={`${styles.folder} ${className}`}>
      <span className={styles.tab} aria-hidden="true" />
      <div className={styles.stackWrap}>
        <PhotoStack images={images} alt={title} variant="peek" />
      </div>
      <div className={styles.body}>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
        <div className={styles.labelRow}>
          <span className={styles.title}>{title}</span>
          {typeof count === 'number' && (
            <CountPill count={count} label={countLabel} />
          )}
        </div>
      </div>
    </Link>
  );
}
