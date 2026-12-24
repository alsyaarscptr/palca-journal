'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import PhotoStack from './PhotoStack';
import UploadModal from './UploadModal';
import { deleteMemory, updateMemory } from '@/app/actions';
import styles from './DayGallery.module.css';

interface GalleryMemory {
  id: string;
  imageUrl: string;
  caption: string | null;
}

interface DayGalleryProps {
  memories: GalleryMemory[];
  dateStr: string;
  dateLabel: string;
  backHref: string;
  isReadOnly?: boolean;
}

export default function DayGallery({
  memories,
  dateStr,
  dateLabel,
  backHref,
  isReadOnly = false,
}: DayGalleryProps) {
  const router = useRouter();
  const total = memories.length;
  const [activeIndex, setActiveIndex] = useState(total - 1);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const safeIndex = Math.min(Math.max(activeIndex, 0), Math.max(total - 1, 0));
  const active = memories[safeIndex];

  if (!active) return null;

  const stackImages =
    total === 1
      ? [active.imageUrl]
      : total === 2
        ? [memories[(safeIndex + 1) % total].imageUrl, active.imageUrl]
        : [
            memories[(safeIndex - 1 + total) % total].imageUrl,
            memories[(safeIndex + 1) % total].imageUrl,
            active.imageUrl,
          ];

  const goPrev = () => {
    setActiveIndex((safeIndex - 1 + total) % total);
    setIsEditing(false);
  };

  const goNext = () => {
    setActiveIndex((safeIndex + 1) % total);
    setIsEditing(false);
  };

  const select = (index: number) => {
    setActiveIndex(index);
    setIsEditing(false);
  };

  const startEdit = () => {
    setDraft(active.caption ?? '');
    setIsEditing(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    const result = await updateMemory(active.id, draft);
    setIsSaving(false);
    if (result.success) {
      setIsEditing(false);
      router.refresh();
    } else {
      alert('Gagal menyimpan cerita: ' + result.error);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Hapus foto ini beserta ceritanya?')) return;
    setIsDeleting(true);
    const result = await deleteMemory(active.id);
    setIsDeleting(false);
    if (!result.success) {
      alert('Gagal menghapus foto: ' + result.error);
      return;
    }
    if (total <= 1) {
      router.push(backHref);
      router.refresh();
      return;
    }
    setActiveIndex(Math.max(0, safeIndex - 1));
    setIsEditing(false);
    router.refresh();
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.stageArea}>
        {total > 1 && (
          <button
            type="button"
            className={`${styles.navBtn} ${styles.prev}`}
            onClick={goPrev}
            aria-label="Foto sebelumnya"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        )}

        <div className={styles.stage}>
          <PhotoStack
            images={stackImages}
            alt={active.caption || `Kenangan ${dateLabel}`}
            variant="fan"
          />
        </div>

        {total > 1 && (
          <button
            type="button"
            className={`${styles.navBtn} ${styles.next}`}
            onClick={goNext}
            aria-label="Foto berikutnya"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}
      </div>

      <div className={styles.meta}>
        <span>{dateLabel}</span>
        <span className={styles.counter}>
          {safeIndex + 1} / {total}
        </span>
      </div>

      {isEditing ? (
        <div className={styles.editBox}>
          <textarea
            className={styles.editArea}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Tulis cerita untuk foto ini..."
            rows={3}
          />
          <div className={styles.editActions}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={() => setIsEditing(false)}
              disabled={isSaving}
            >
              Batal
            </button>
            <button
              type="button"
              className={styles.saveBtn}
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? 'Menyimpan...' : 'Simpan cerita'}
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.captionArea}>
          {active.caption ? (
            <p className={styles.caption}>{active.caption}</p>
          ) : isReadOnly ? (
            <span className={styles.captionSpacer} aria-hidden="true" />
          ) : (
            <p className={styles.captionHint}>Belum ada cerita untuk foto ini.</p>
          )}
        </div>
      )}

      {!isReadOnly && !isEditing && (
        <div className={styles.toolbar}>
          <button
            type="button"
            className={`${styles.toolBtn} ${styles.addBtn}`}
            onClick={() => setIsUploadOpen(true)}
            aria-label="Tambah foto di tanggal ini"
            title="Tambah foto"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
          <button
            type="button"
            className={styles.toolBtn}
            onClick={startEdit}
            aria-label="Edit cerita"
            title="Edit cerita"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
            </svg>
          </button>
          <button
            type="button"
            className={`${styles.toolBtn} ${styles.deleteBtn}`}
            onClick={handleDelete}
            disabled={isDeleting}
            aria-label="Hapus foto"
            title="Hapus foto"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 7h16" />
              <path d="M10 11v6M14 11v6" />
              <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" />
              <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
        </div>
      )}

      {total > 1 && (
        <div className={styles.rail} role="tablist" aria-label="Semua foto di tanggal ini">
          {memories.map((memory, index) => (
            <button
              key={memory.id}
              type="button"
              role="tab"
              aria-selected={index === safeIndex}
              aria-label={`Foto ${index + 1}`}
              className={`${styles.thumb} ${
                index === safeIndex ? styles.thumbActive : ''
              }`}
              onClick={() => select(index)}
            >
              <Image
                src={memory.imageUrl}
                alt={memory.caption || `Foto ${index + 1}`}
                fill
                sizes="72px"
                style={{ objectFit: 'cover' }}
              />
            </button>
          ))}
        </div>
      )}

      {!isReadOnly && isUploadOpen && (
        <UploadModal
          isOpen={isUploadOpen}
          onClose={() => setIsUploadOpen(false)}
          selectedDate={dateStr}
          onSuccess={() => {
            setActiveIndex(memories.length);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
