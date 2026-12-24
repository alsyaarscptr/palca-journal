import Link from 'next/link';
import FolderCard from '@/components/FolderCard';
import JournalPageHead from './JournalPageHead';
import EmptyState from './EmptyState';
import {
  getDayGroups,
  MONTH_NAMES,
  monthSlug,
  daySlug,
} from '@/lib/journal';
import styles from '@/app/journal/journal.module.css';

interface DayViewProps {
  userId: string;
  basePath: string;
  rootHref: string;
  rootLabel?: string;
  year: number;
  month: number;
}

export default async function DayView({
  userId,
  basePath,
  rootHref,
  rootLabel = 'Album',
  year,
  month,
}: DayViewProps) {
  const days = await getDayGroups(userId, year, month);
  const total = days.reduce((sum, group) => sum + group.count, 0);
  const monthName = MONTH_NAMES[month - 1];
  const yearHref = `${basePath}/${year}`;

  return (
    <>
      <JournalPageHead
        eyebrow="Album bulan"
        title={`${monthName} ${year}`}
        subtitle={
          total > 0
            ? `${total} kenangan dalam ${days.length} tanggal. Pilih tanggal untuk membuka galerinya.`
            : 'Belum ada kenangan di bulan ini.'
        }
        crumbs={[
          { label: rootLabel, href: rootHref },
          { label: String(year), href: yearHref },
          { label: monthName },
        ]}
      />

      {days.length === 0 ? (
        <EmptyState
          title="Bulan ini masih kosong"
          text="Tidak ada foto yang tersimpan di bulan ini. Pilih bulan lain dari album tahun."
          action={
            <Link href={yearHref} className={styles.backLink}>
              ← Kembali ke {year}
            </Link>
          }
        />
      ) : (
        <div className={`${styles.folderGrid} ${styles.folderGridDays}`}>
          {days.map((group) => (
            <FolderCard
              key={group.day}
              variant="day"
              title={daySlug(group.day)}
              subtitle={group.weekday}
              count={group.count}
              images={group.images}
              href={`${basePath}/${year}/${monthSlug(month)}/${daySlug(group.day)}`}
            />
          ))}
        </div>
      )}
    </>
  );
}
