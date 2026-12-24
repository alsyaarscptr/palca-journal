import Link from 'next/link';
import CountPill from './CountPill';
import PhotoStack, { type PreviewImage } from './PhotoStack';
import styles from './FolderCard.module.css';

type FolderCardVariant = 'album' | 'month' | 'day';

interface FolderCardProps {
  title: string;
  href: string;
  images?: PreviewImage[];
  count?: number;
  countLabel?: string;
  subtitle?: string;
  className?: string;
  variant?: FolderCardVariant;
}

export default function FolderCard({
  title,
  href,
  images = [],
  count,
  countLabel = 'foto',
  subtitle,
  className = '',
  variant = 'month',
}: FolderCardProps) {
  if (variant === 'album') {
    return (
      <Link href={href} className={`${styles.card} ${styles.album} ${className}`}>
        <div className={styles.albumTop}>
          <div className={styles.albumTitles}>
            {subtitle && <span className={styles.kicker}>{subtitle}</span>}
            <span className={styles.albumTitle}>{title}</span>
          </div>
          {typeof count === 'number' && (
            <CountPill count={count} label={countLabel} />
          )}
        </div>
        <div className={styles.albumArt}>
          <PhotoStack images={images} alt={title} variant="shelf" />
        </div>
      </Link>
    );
  }

  if (variant === 'day') {
    return (
      <Link href={href} className={`${styles.card} ${styles.day} ${className}`}>
        <div className={styles.dayTop}>
          <span className={styles.dayNumber}>{title}</span>
          {typeof count === 'number' && (
            <CountPill count={count} label={countLabel} />
          )}
        </div>
        {subtitle && <span className={styles.kicker}>{subtitle}</span>}
        <div className={styles.dayArt}>
          <PhotoStack images={images} alt={title} variant="shelf" />
        </div>
      </Link>
    );
  }

  return (
    <Link href={href} className={`${styles.card} ${styles.month} ${className}`}>
      <div className={styles.folderArt}>
        <div className={styles.folderPhotos}>
          <PhotoStack images={images} alt={title} variant="folder" />
        </div>
        <div className={styles.folderFront}>
          <span className={styles.folderTab} aria-hidden="true" />
          <span className={styles.sticker} aria-hidden="true">
            {title.slice(0, 3).toUpperCase()}
          </span>
        </div>
      </div>
      <div className={styles.monthMeta}>
        <span className={styles.monthTitle}>
          {title}
          {subtitle && <span className={styles.monthYear}> {subtitle}</span>}
        </span>
        {typeof count === 'number' && (
          <CountPill count={count} label={countLabel} />
        )}
      </div>
    </Link>
  );
}
