'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import UploadModal from './UploadModal';
import styles from './UploadLauncher.module.css';

interface UploadLauncherProps {
  date?: string;
  label?: string;
  className?: string;
}

function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export default function UploadLauncher({
  date,
  label = 'Tambah kenangan',
  className = '',
}: UploadLauncherProps) {
  const router = useRouter();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickedDate, setPickedDate] = useState(todayISO());
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadDate, setUploadDate] = useState('');

  const handleOpen = () => {
    if (date) {
      setUploadDate(date);
      setUploadOpen(true);
      return;
    }
    setPickedDate(todayISO());
    setPickerOpen(true);
  };

  const handleContinue = () => {
    if (!pickedDate) return;
    setUploadDate(pickedDate);
    setPickerOpen(false);
    setUploadOpen(true);
  };

  return (
    <>
      <button
        type="button"
        className={`${styles.trigger} ${className}`}
        onClick={handleOpen}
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
        <span>{label}</span>
      </button>

      {pickerOpen && (
        <div className={styles.overlay} onClick={() => setPickerOpen(false)}>
          <div
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pick-date-title"
            onClick={(event) => event.stopPropagation()}
          >
            <span className={styles.kicker}>Kenangan baru</span>
            <h2 id="pick-date-title" className={styles.dialogTitle}>
              Pilih tanggal
            </h2>
            <p className={styles.dialogText}>
              Foto ini akan disimpan di folder tanggal yang kamu pilih.
            </p>

            <label className={styles.field}>
              <span>Tanggal</span>
              <input
                type="date"
                value={pickedDate}
                min="1900-01-01"
                max="2999-12-31"
                onChange={(event) => setPickedDate(event.target.value)}
              />
            </label>

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={() => setPickerOpen(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={handleContinue}
                disabled={!pickedDate}
              >
                Lanjut pilih foto
              </button>
            </div>
          </div>
        </div>
      )}

      {uploadOpen && (
        <UploadModal
          isOpen={uploadOpen}
          onClose={() => setUploadOpen(false)}
          selectedDate={uploadDate}
          onSuccess={() => router.refresh()}
        />
      )}
    </>
  );
}
