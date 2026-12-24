import styles from './CountPill.module.css';

interface CountPillProps {
  count: number;
  label?: string;
  className?: string;
}

export default function CountPill({
  count,
  label = 'foto',
  className = '',
}: CountPillProps) {
  return (
    <span
      className={`${styles.pill} ${className}`}
      aria-label={`${count} ${label}`}
    >
      <svg
        className={styles.icon}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        aria-hidden="true"
      >
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <circle cx="8.5" cy="10" r="1.4" fill="currentColor" stroke="none" />
        <path
          d="M4.5 17l4.2-4.2a1.4 1.4 0 0 1 2 0l3 3 1.6-1.6a1.4 1.4 0 0 1 2 0l2.2 2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>{count} {label}</span>
    </span>
  );
}
