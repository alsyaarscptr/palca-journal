import styles from './AuthShowcase.module.css';

export default function AuthShowcase() {
  return (
    <aside className={styles.showcase}>
      <span className={styles.eyebrow}>Jurnal Kenangan</span>
      <h2 className={styles.headline}>
        Setiap momen
        <br />
        punya tempatnya.
      </h2>

      <div className={styles.album} aria-hidden="true">
        <span className={styles.tape} />
        <div className={`${styles.polaroid} ${styles.polaroidLeft}`}>
          <div className={`${styles.photo} ${styles.photoOne}`} />
        </div>
        <div className={`${styles.polaroid} ${styles.polaroidRight}`}>
          <div className={`${styles.photo} ${styles.photoTwo}`} />
        </div>
        <div className={styles.folder}>
          <span className={styles.folderTab} />
          <div className={styles.folderBody}>
            <span className={styles.folderLabel}>kenangan</span>
            <span className={styles.folderCount}>album pribadi</span>
          </div>
        </div>
      </div>

      <p className={styles.note}>
        Simpan cerita, foto, dan hari-hari yang ingin kamu ingat selamanya.
      </p>
    </aside>
  );
}
