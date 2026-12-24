import Link from 'next/link';
import FolderCard from '@/components/FolderCard';
import JournalPageHead from './JournalPageHead';
import EmptyState from './EmptyState';
import { getMonthGroups, monthSlug } from '@/lib/journal';
import styles from '@/app/journal/journal.module.css';

interface MonthViewProps {
  userId: string;
  basePath: string;
  rootHref: string;
  rootLabel?: string;
  year: number;
}

export default async function MonthView({
  userId,
  basePath,
  rootHref,
  rootLabel = 'Album',
  year,
}: MonthViewProps) {
  const months = await getMonthGroups(userId, year);
  const total = months.reduce((sum, group) => sum + group.count, 0);

  return (
    <>
      <JournalPageHead
        eyebrow="Album tahun"
        title={String(year)}
        subtitle={
          total > 0
            ? `${total} kenangan dalam ${months.length} bulan. Pilih bulan untuk membuka foldernya.`
            : 'Belum ada kenangan yang tersimpan di tahun ini.'
        }
        crumbs={[{ label: rootLabel, href: rootHref }, { label: String(year) }]}
      />

      {months.length === 0 ? (
        <EmptyState
          title="Tahun ini masih kosong"
          text="Tidak ada foto yang tersimpan di tahun ini. Kembali ke album untuk memilih tahun lain."
          action={
            <Link href={rootHref} className={styles.backLink}>
              ← Kembali ke album
            </Link>
          }
        />
      ) : (
        <div className={styles.folderGrid}>
          {months.map((group) => (
            <FolderCard
              key={group.month}
              variant="month"
              title={group.name}
              subtitle={String(year)}
              count={group.count}
              images={group.images}
              href={`${basePath}/${year}/${monthSlug(group.month)}`}
            />
          ))}
        </div>
      )}
    </>
  );
}
