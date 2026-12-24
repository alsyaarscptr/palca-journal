'use client';

import { useRef, useState } from 'react';
import { uploadMemory } from '@/app/actions';
import styles from './UploadModal.module.css';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: string;
  onSuccess?: () => void;
}

interface PickedFile {
  id: string;
  file: File;
  preview: string;
  caption: string;
}

const MAX_FILE_SIZE = 4 * 1024 * 1024;

function formatDate(dateStr: string) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function makeId(file: File) {
  return `${file.name}-${file.size}-${file.lastModified}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export default function UploadModal({
  isOpen,
  onClose,
  selectedDate,
  onSuccess,
}: UploadModalProps) {
  const [items, setItems] = useState<PickedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const addFiles = (incoming: FileList | File[]) => {
    if (isUploading) return;
    const files = Array.from(incoming);
    const messages: string[] = [];
    const accepted: File[] = [];

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        messages.push(`${file.name} bukan file gambar`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        messages.push(`${file.name} lebih dari 4 MB`);
        continue;
      }
      if (
        items.some(
          (item) =>
            item.file.name === file.name &&
            item.file.size === file.size &&
            item.file.lastModified === file.lastModified
        ) ||
        accepted.some(
          (picked) =>
            picked.name === file.name &&
            picked.size === file.size &&
            picked.lastModified === file.lastModified
        )
      ) {
        continue;
      }
      accepted.push(file);
    }

    if (accepted.length > 0) {
      setItems((previous) => [
        ...previous,
        ...accepted.map((file) => ({
          id: makeId(file),
          file,
          preview: URL.createObjectURL(file),
          caption: '',
        })),
      ]);
    }

    setError(messages.length > 0 ? messages.join('. ') + '.' : null);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      addFiles(event.target.files);
    }
    event.target.value = '';
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files) {
      addFiles(event.dataTransfer.files);
    }
  };

  const removeItem = (id: string) => {
    if (isUploading) return;
    setItems((previous) => {
      const target = previous.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return previous.filter((item) => item.id !== id);
    });
  };

  const clearItems = () => {
    items.forEach((item) => URL.revokeObjectURL(item.preview));
    setItems([]);
  };

  const updateCaption = (id: string, caption: string) => {
    setItems((previous) =>
      previous.map((item) => (item.id === id ? { ...item, caption } : item))
    );
  };

  const handleClose = () => {
    if (isUploading) return;
    clearItems();
    setError(null);
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (items.length === 0 || !selectedDate || isUploading) return;

    setIsUploading(true);
    setError(null);
    setProgress(0);

    const failed: PickedFile[] = [];
    let uploaded = 0;

    for (let index = 0; index < items.length; index += 1) {
      setProgress(index + 1);
      const item = items[index];
      const formData = new FormData();
      formData.append('file', item.file);
      formData.append('date', selectedDate);
      formData.append('caption', item.caption.trim());

      try {
        const result = await uploadMemory(formData);
        if (result.success) {
          uploaded += 1;
        } else {
          failed.push(item);
        }
      } catch {
        failed.push(item);
      }
    }

    setIsUploading(false);
    setProgress(0);

    if (uploaded > 0) {
      onSuccess?.();
    }

    if (failed.length === 0) {
      clearItems();
      onClose();
      return;
    }

    const failedIds = new Set(failed.map((item) => item.id));
    items.forEach((item) => {
      if (!failedIds.has(item.id)) URL.revokeObjectURL(item.preview);
    });

    setItems(failed);
    const failedNames = failed
      .map((item) => item.file.name)
      .slice(0, 3)
      .join(', ');
    setError(
      `${failed.length} dari ${items.length} foto gagal diunggah${
        uploaded > 0 ? ` (${uploaded} berhasil)` : ''
      }: ${failedNames}${failed.length > 3 ? ', dst.' : ''}. Coba unggah lagi.`
    );
  };

  return (
    <div className={styles.overlay} onClick={handleClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className={styles.closeBtn}
          onClick={handleClose}
          aria-label="Tutup"
          disabled={isUploading}
        >
          &times;
        </button>

        <div className={styles.header}>
          <span className={styles.kicker}>Kenangan baru</span>
          <h2 id="upload-modal-title" className={styles.title}>
            Tambah Foto
          </h2>
          <p className={styles.dateLabel}>{formatDate(selectedDate)}</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div
            className={`${styles.dropzone} ${
              isDragging ? styles.dropzoneActive : ''
            }`}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <input
              id="photo-upload"
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className={styles.hiddenInput}
              disabled={isUploading}
            />
            <label htmlFor="photo-upload" className={styles.dropLabel}>
              <span className={styles.dropIcon} aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="5" width="18" height="14" rx="3" />
                  <circle cx="8.5" cy="10" r="1.5" />
                  <path d="M4.5 17l4.2-4.2a1.4 1.4 0 0 1 2 0l3 3 1.6-1.6a1.4 1.4 0 0 1 2 0l2.2 2.2" />
                </svg>
              </span>
              <span className={styles.dropText}>
                <strong>Pilih beberapa foto</strong> atau seret ke sini
              </span>
              <span className={styles.dropHint}>
                JPG, PNG, WEBP · maks 4 MB per foto · bisa ditambah lagi kapan
                saja
              </span>
            </label>
          </div>

          {items.length > 0 && (
            <div className={styles.listHead}>
              <span>{items.length} foto dipilih</span>
              <button
                type="button"
                className={styles.clearBtn}
                onClick={clearItems}
                disabled={isUploading}
              >
                Hapus semua
              </button>
            </div>
          )}

          {items.length > 0 && (
            <div className={styles.items}>
              {items.map((item) => (
                <div key={item.id} className={styles.item}>
                  <div className={styles.previewWrap}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.preview}
                      alt={item.file.name}
                      className={styles.previewImg}
                    />
                    <button
                      type="button"
                      className={styles.removeBtn}
                      onClick={() => removeItem(item.id)}
                      aria-label={`Hapus ${item.file.name}`}
                      disabled={isUploading}
                    >
                      &times;
                    </button>
                  </div>
                  <input
                    type="text"
                    className={styles.captionInput}
                    placeholder="Tulis cerita untuk foto ini..."
                    value={item.caption}
                    onChange={(event) =>
                      updateCaption(item.id, event.target.value)
                    }
                    disabled={isUploading}
                    aria-label={`Cerita untuk ${item.file.name}`}
                  />
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className={styles.error} role="alert">
              {error}
            </div>
          )}

          {isUploading && (
            <div className={styles.progress} role="status" aria-live="polite">
              <span>
                Mengunggah {progress} dari {items.length} foto...
              </span>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressBar}
                  style={{
                    width: `${(progress / Math.max(items.length, 1)) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}

          <div className={styles.footer}>
            <span className={styles.footerHint}>
              Setiap foto disimpan dengan ceritanya sendiri.
            </span>
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={handleClose}
                disabled={isUploading}
              >
                Batal
              </button>
              <button
                type="submit"
                className={styles.submitBtn}
                disabled={items.length === 0 || isUploading}
              >
                {isUploading
                  ? `Mengunggah ${progress}/${items.length}...`
                  : items.length > 1
                    ? `Unggah ${items.length} foto`
                    : 'Simpan Kenangan'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
