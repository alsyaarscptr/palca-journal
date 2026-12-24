import FolderCard from '@/components/FolderCard';
import UploadLauncher from '@/components/UploadLauncher';
import JournalPageHead from './JournalPageHead';
import EmptyState from './EmptyState';
import { getYearGroups } from '@/lib/journal';
import styles from '@/app/journal/journal.module.css';

interface YearViewProps {
  userId: string;
  basePath: string;
  heading?: string;
  allowUpload?: boolean;
}

export default async function YearView({
  userId,
  basePath,
  heading = 'Jurnal Kenangan',
  allowUpload = false,
}: YearViewProps) {
  const years = await getYearGroups(userId);
  const total = years.reduce((sum, group) => sum + group.count, 0);

  const subtitle =
    total > 0
      ? `${total} kenangan tersimpan dalam ${years.length} album tahun. Pilih folder untuk menjelajah.`
      : 'Setiap foto yang kamu simpan akan tersusun rapi dalam folder tahun, bulan, dan tanggal.';

  return (
    <section className={styles.shelfPanel}>
      <JournalPageHead
        eyebrow="Rak kenangan"
        title={heading}
        subtitle={subtitle}
        action={
          allowUpload && total > 0 ? (
            <UploadLauncher label="Tambah kenangan" />
          ) : undefined
        }
      />

      {years.length === 0 ? (
        <EmptyState
          title="Belum ada kenangan"
          text="Mulai dengan menyimpan satu foto. Fotomu akan menempati folder tahun pada tanggal yang kamu pilih."
          action={
            allowUpload ? (
              <UploadLauncher label="Mulai simpan kenangan" />
            ) : undefined
          }
        />
      ) : (
        <div className={styles.folderGrid}>
          {years.map((group) => (
            <FolderCard
              key={group.year}
              variant="album"
              title={String(group.year)}
              subtitle="Album tahun"
              count={group.count}
              images={group.images}
              href={`${basePath}/${group.year}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
