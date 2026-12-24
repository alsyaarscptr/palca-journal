import Link from 'next/link';
import DayGallery from '@/components/DayGallery';
import JournalCrumbs, { type Crumb } from './JournalCrumbs';
import JournalPageHead from './JournalPageHead';
import EmptyState from './EmptyState';
import {
  dateKey,
  daySlug,
  formatLongDate,
  getDayMemories,
  MONTH_NAMES,
  monthSlug,
} from '@/lib/journal';
import styles from '@/app/journal/journal.module.css';

interface GalleryViewProps {
  userId: string;
  basePath: string;
  rootHref: string;
  rootLabel?: string;
  year: number;
  month: number;
  day: number;
  allowEdit?: boolean;
}

export default async function GalleryView({
  userId,
  basePath,
  rootHref,
  rootLabel = 'Album',
  year,
  month,
  day,
  allowEdit = false,
}: GalleryViewProps) {
  const memories = await getDayMemories(userId, year, month, day);
  const monthName = MONTH_NAMES[month - 1];
  const monthHref = `${basePath}/${year}/${monthSlug(month)}`;
  const dateLabel = formatLongDate(year, month, day);

  const crumbs: Crumb[] = [
    { label: rootLabel, href: rootHref },
    { label: String(year), href: `${basePath}/${year}` },
    { label: monthName, href: monthHref },
    { label: daySlug(day) },
  ];

  if (memories.length === 0) {
    return (
      <>
        <div className={styles.galleryCrumbs}>
          <JournalCrumbs items={crumbs} />
        </div>
        <JournalPageHead
          eyebrow="Kenangan harian"
          title={`${day} ${monthName} ${year}`}
          subtitle={`Belum ada foto yang tersimpan pada ${dateLabel}.`}
        />
        <EmptyState
          title="Belum ada foto di tanggal ini"
          text="Kembali ke album bulan untuk memilih tanggal lain."
          action={
            <Link href={monthHref} className={styles.backLink}>
              ← Kembali ke {monthName} {year}
            </Link>
          }
        />
      </>
    );
  }

  return (
    <>
      <div className={styles.galleryCrumbs}>
        <JournalCrumbs items={crumbs} />
      </div>
      <DayGallery
        memories={memories}
        dateStr={dateKey(year, month, day)}
        dateLabel={dateLabel}
        backHref={monthHref}
        isReadOnly={!allowEdit}
      />
    </>
  );
}
