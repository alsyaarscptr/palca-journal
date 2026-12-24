import styles from './AuthShowcase.module.css';

export default function AuthShowcase({
  mode = 'login',
}: {
  mode?: 'login' | 'register';
}) {
  const isRegister = mode === 'register';

  return (
    <aside className={styles.showcase}>
      <div className={styles.badgeRow}>
        <span className={styles.eyebrow}>Jurnal Kenangan</span>
        <span className={styles.tag}>
          {isRegister ? 'Rak baru' : 'Rak pribadi'}
        </span>
      </div>

      <h2 className={styles.headline}>
        {isRegister ? (
          <>
            Mulai rak ceritamu
            <br />
            <span className={styles.highlight}>hari ini.</span>
          </>
        ) : (
          <>
            Setiap momen
            <br />
            <span className={styles.highlight}>punya tempatnya.</span>
          </>
        )}
      </h2>

      <div className={styles.desk} aria-hidden="true">
        <div className={styles.scene}>
          <div className={`${styles.pageCard} ${styles.pageLeft}`}>
            <span className={styles.pageKicker}>Album tahun</span>
            <span className={styles.pageTitle}>2026</span>
            <span className={styles.pagePhoto} />
            <span className={styles.pageLine} />
            <span className={`${styles.pageLine} ${styles.pageLineShort}`} />
          </div>

          <div className={`${styles.pageCard} ${styles.pageRight}`}>
            <span className={styles.pagePhotoSmall} />
            <span className={styles.pageLine} />
            <span className={`${styles.pageLine} ${styles.pageLineShort}`} />
          </div>

          <div className={styles.cover}>
            <span className={styles.coverBand} />
            <svg
              className={styles.coverStar}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 2.6l2.4 6.2 6.6.5-5 4.1 1.6 6.4L12 16.2l-5.6 3.6 1.6-6.4-5-4.1 6.6-.5L12 2.6z" />
            </svg>
            <span className={styles.coverKicker}>Journal</span>
            <span className={styles.coverTitle}>
              {isRegister ? 'Cerita baru' : 'Jurnal Kenangan'}
            </span>
            <span className={styles.coverMeta}>
              {isRegister
                ? 'Halaman pertama menunggumu'
                : 'Setiap hari punya halaman'}
            </span>
          </div>
        </div>
      </div>

      <p className={styles.note}>
        {isRegister
          ? 'Buat akun, susun foto per tanggal, dan buka lagi rak kenanganmu kapan pun kamu rindu.'
          : 'Simpan cerita, foto, dan hari-hari yang ingin kamu ingat selamanya.'}
      </p>

      <div className={styles.chips}>
        <span className={styles.chip}>Album tahun</span>
        <span className={styles.chip}>Folder bulan</span>
        <span className={styles.chip}>Buku harian</span>
      </div>
    </aside>
  );
}
