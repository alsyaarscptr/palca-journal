'use client';

import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import UploadModal from './UploadModal';
import { deleteMemory, updateMemory } from '@/app/actions';
import styles from './DayGallery.module.css';

interface GalleryMemory {
  id: string;
  imageUrl: string;
  caption: string | null;
  width: number | null;
  height: number | null;
}

interface DayGalleryProps {
  memories: GalleryMemory[];
  dateStr: string;
  dateLabel: string;
  backHref: string;
  isReadOnly?: boolean;
}

const SWIPE_THRESHOLD = 56;

export default function DayGallery({
  memories,
  dateStr,
  dateLabel,
  backHref,
  isReadOnly = false,
}: DayGalleryProps) {
  const router = useRouter();
  const total = memories.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [naturalDims, setNaturalDims] = useState<
    Record<string, { width: number; height: number }>
  >({});
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragState = useRef<{
    startX: number;
    startY: number;
    locked: boolean;
    active: boolean;
  } | null>(null);
  const dragXRef = useRef(0);

  const safeIndex = Math.min(Math.max(activeIndex, 0), Math.max(total - 1, 0));
  const active = memories[safeIndex];

  if (!active) return null;

  const dimsFor = (memory: GalleryMemory) => {
    const width = memory.width ?? naturalDims[memory.id]?.width ?? 0;
    const height = memory.height ?? naturalDims[memory.id]?.height ?? 0;
    return { width, height };
  };
  const activeDims = dimsFor(active);
  const ratio =
    activeDims.width > 0 && activeDims.height > 0
      ? activeDims.width / activeDims.height
      : 0.75;
  const isLandscape =
    activeDims.width > 0 &&
    activeDims.height > 0 &&
    activeDims.width > activeDims.height;
  const pageWord = total === 1 ? 'halaman' : 'halaman';

  const goNext = () => {
    if (total <= 1) return;
    setDirection('next');
    setActiveIndex((safeIndex + 1) % total);
    setIsEditing(false);
  };

  const goPrev = () => {
    if (total <= 1) return;
    setDirection('prev');
    setActiveIndex((safeIndex - 1 + total) % total);
    setIsEditing(false);
  };

  const select = (index: number) => {
    if (index === safeIndex) return;
    setDirection(index > safeIndex ? 'next' : 'prev');
    setActiveIndex(index);
    setIsEditing(false);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (total <= 1 || isEditing || isSaving || isDeleting) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if ((event.target as HTMLElement).closest('button, textarea, input, a')) return;
    dragState.current = {
      startX: event.clientX,
      startY: event.clientY,
      locked: false,
      active: false,
    };
    dragXRef.current = 0;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = dragState.current;
    if (!state) return;
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    if (!state.locked) {
      if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        dragState.current = null;
        return;
      }
      state.locked = true;
      state.active = true;
      setIsDragging(true);
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    dragXRef.current = dx;
    setDragX(dx);
  };

  const endDrag = (cancelled = false) => {
    const state = dragState.current;
    dragState.current = null;
    const dx = dragXRef.current;
    dragXRef.current = 0;
    setDragX(0);
    setIsDragging(false);
    if (!state?.active || cancelled) return;
    if (dx <= -SWIPE_THRESHOLD) goNext();
    else if (dx >= SWIPE_THRESHOLD) goPrev();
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
    setDirection('prev');
    setActiveIndex(Math.max(0, safeIndex - 1));
    setIsEditing(false);
    router.refresh();
  };

  const prevMemory = total > 1 ? memories[(safeIndex - 1 + total) % total] : null;
  const nextMemory = total > 1 ? memories[(safeIndex + 1) % total] : null;
  const dragStyle =
    dragX !== 0
      ? { transform: `translateX(${dragX * 0.34}px) rotate(${dragX * 0.012}deg)` }
      : undefined;

  return (
    <div className={styles.wrap}>
      <section className={styles.stage}>
        <header className={styles.heroHead}>
          <h1 className={styles.title}>Jurnal</h1>
          <p className={styles.subtitle}>
            <svg
              className={styles.subtitleIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 4.5h10.5A2.5 2.5 0 0 1 18 7v12.5H7.5A2.5 2.5 0 0 1 5 17V4.5z" />
              <path d="M5 17a2.5 2.5 0 0 1 2.5-2.5H18" />
              <path d="M9 8h5" />
            </svg>
            <span>
              {total} {pageWord}
            </span>
            <span className={styles.sep}>·</span>
            <span>{dateLabel}</span>
          </p>
        </header>

        <div
          className={`${styles.bookArea} ${isDragging ? styles.dragging : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={() => endDrag(false)}
          onPointerCancel={() => endDrag(true)}
        >
          {prevMemory && (
            <div className={`${styles.peek} ${styles.peekPrev}`} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={prevMemory.imageUrl} alt="" draggable={false} />
            </div>
          )}
          {nextMemory && (
            <div className={`${styles.peek} ${styles.peekNext}`} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={nextMemory.imageUrl} alt="" draggable={false} />
            </div>
          )}

          <div
            key={active.id}
            className={`${styles.book} ${
              isLandscape ? styles.spread : styles.single
            } ${direction === 'next' ? styles.turnNext : styles.turnPrev}`}
            data-orientation={isLandscape ? 'landscape' : 'portrait'}
            style={{ ...dragStyle, '--ratio': ratio } as CSSProperties}
          >
            {isLandscape ? (
              <span className={styles.gutter} aria-hidden="true" />
            ) : (
              <span className={styles.ribbon} aria-hidden="true" />
            )}

            <div className={styles.photoFrame}>
              <Image
                src={active.imageUrl}
                alt={active.caption || `Kenangan ${dateLabel}`}
                width={activeDims.width || 1200}
                height={activeDims.height || 1600}
                sizes={
                  isLandscape
                    ? '(max-width: 900px) 92vw, 900px'
                    : '(max-width: 900px) 80vw, 460px'
                }
                className={styles.photo}
                draggable={false}
                onLoad={(event) => {
                  if (!active.width || !active.height) {
                    const width = event.currentTarget.naturalWidth;
                    const height = event.currentTarget.naturalHeight;
                    setNaturalDims((previous) =>
                      previous[active.id]
                        ? previous
                        : { ...previous, [active.id]: { width, height } }
                    );
                  }
                }}
              />
            </div>

            <div className={styles.captionArea}>
              {isEditing ? (
                <div className={styles.editBox}>
                  <textarea
                    className={styles.editArea}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Tulis cerita untuk foto ini..."
                    rows={2}
                    autoFocus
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
                      {isSaving ? 'Menyimpan...' : 'Simpan'}
                    </button>
                  </div>
                </div>
              ) : active.caption ? (
                <p className={styles.caption}>{active.caption}</p>
              ) : (
                <p className={styles.captionEmpty}>
                  {isReadOnly
                    ? 'Tanpa cerita.'
                    : 'Belum ada cerita — klik pensil untuk menulis.'}
                </p>
              )}
            </div>
          </div>
        </div>

        {total > 1 && (
          <div
            className={styles.dots}
            role="tablist"
            aria-label="Halaman jurnal"
          >
            {memories.map((memory, index) => (
              <button
                key={memory.id}
                type="button"
                role="tab"
                aria-selected={index === safeIndex}
                aria-label={`Halaman ${index + 1}`}
                className={`${styles.dot} ${
                  index === safeIndex ? styles.dotActive : ''
                }`}
                onClick={() => select(index)}
              />
            ))}
          </div>
        )}

        <div className={styles.controls}>
          {total > 1 && (
            <button
              type="button"
              className={styles.roundBtn}
              onClick={goPrev}
              aria-label="Halaman sebelumnya"
              title="Halaman sebelumnya"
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
          {!isReadOnly && (
            <button
              type="button"
              className={`${styles.roundBtn} ${styles.roundAccent}`}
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
          )}
          {!isReadOnly && (
            <button
              type="button"
              className={styles.roundBtn}
              onClick={startEdit}
              aria-label="Edit cerita"
              title="Edit cerita"
              disabled={isEditing}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 20h4.2l10.3-10.3a2.1 2.1 0 0 0-3-3L5.2 17 4 20z" />
                <path d="M14.5 7.5l2 2" />
              </svg>
            </button>
          )}
          {!isReadOnly && (
            <button
              type="button"
              className={`${styles.roundBtn} ${styles.roundDanger}`}
              onClick={handleDelete}
              aria-label="Hapus foto"
              title="Hapus foto"
              disabled={isDeleting}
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
          )}
          {total > 1 && (
            <button
              type="button"
              className={styles.roundBtn}
              onClick={goNext}
              aria-label="Halaman berikutnya"
              title="Halaman berikutnya"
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

        <p className={styles.hint}>
          {total > 1
            ? 'Geser halaman ke kiri atau kanan untuk membalik buku.'
            : isReadOnly
              ? 'Halaman kenangan dari jurnal temanmu.'
              : 'Tambah foto lain untuk mengisi hari ini.'}
        </p>
      </section>

      {!isReadOnly && isUploadOpen && (
        <UploadModal
          isOpen={isUploadOpen}
          onClose={() => setIsUploadOpen(false)}
          selectedDate={dateStr}
          onSuccess={() => {
            setDirection('next');
            setActiveIndex(memories.length);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
