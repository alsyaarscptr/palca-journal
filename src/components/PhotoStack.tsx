import Image from 'next/image';
import styles from './PhotoStack.module.css';

type PhotoStackVariant = 'peek' | 'fan';

interface PhotoStackProps {
  images?: string[];
  alt?: string;
  variant?: PhotoStackVariant;
  max?: number;
  className?: string;
}

export default function PhotoStack({
  images = [],
  alt = 'Kenangan',
  variant = 'peek',
  max = 3,
  className = '',
}: PhotoStackProps) {
  const visible = images.filter(Boolean).slice(-max);

  return (
    <div
      className={`${styles.stack} ${styles[variant]} ${className}`}
      data-count={visible.length}
      aria-hidden={visible.length === 0 || undefined}
    >
      {visible.length === 0 ? (
        <div className={`${styles.photo} ${styles.placeholder}`}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <rect x="3" y="5" width="18" height="14" rx="3" />
            <circle cx="8.5" cy="10" r="1.5" />
            <path
              d="M4.5 17l4.2-4.2a1.4 1.4 0 0 1 2 0l3 3 1.6-1.6a1.4 1.4 0 0 1 2 0l2.2 2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ) : (
        visible.map((src, index) => (
          <div key={`${src}-${index}`} className={styles.photo}>
            <Image
              src={src}
              alt={alt}
              fill
              sizes={
                variant === 'fan'
                  ? '(max-width: 640px) 55vw, 300px'
                  : '(max-width: 640px) 40vw, 200px'
              }
              style={{ objectFit: 'cover' }}
            />
          </div>
        ))
      )}
    </div>
  );
}
