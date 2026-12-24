import type { CSSProperties } from 'react';
import styles from './PhotoStack.module.css';

export type PreviewImage =
  | string
  | {
      url: string;
      width?: number | null;
      height?: number | null;
    };

type PhotoStackVariant = 'shelf' | 'folder';

interface PhotoStackProps {
  images?: PreviewImage[];
  alt?: string;
  variant?: PhotoStackVariant;
  max?: number;
  className?: string;
}

function normalize(image: PreviewImage) {
  if (typeof image === 'string') return { url: image };
  return image;
}

export default function PhotoStack({
  images = [],
  alt = 'Kenangan',
  variant = 'shelf',
  max = 3,
  className = '',
}: PhotoStackProps) {
  const visible = images.filter(Boolean).slice(-max).map(normalize);

  return (
    <div
      className={`${styles.stack} ${styles[variant]} ${className}`}
      data-count={visible.length}
      aria-hidden="true"
    >
      {visible.length === 0 ? (
        <span className={`${styles.photo} ${styles.placeholder}`}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <rect x="3" y="5" width="18" height="14" rx="3" />
            <circle cx="8.5" cy="10" r="1.5" />
            <path
              d="M4.5 17l4.2-4.2a1.4 1.4 0 0 1 2 0l3 3 1.6-1.6a1.4 1.4 0 0 1 2 0l2.2 2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      ) : (
        visible.map((image, index) => (
          <span
            key={`${image.url}-${index}`}
            className={styles.photo}
            style={{ '--ratio': image.width && image.height ? image.width / image.height : 1.4 } as CSSProperties}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.url}
              alt={alt}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </span>
        ))
      )}
    </div>
  );
}
