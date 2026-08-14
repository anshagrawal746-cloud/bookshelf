import { Link } from 'react-router-dom';
import styles from './ErrorMessage.module.css';

export default function ErrorMessage({ message, onRetry }) {
  if (!message) return null;

  return (
    <div className={styles.error} role="alert">
      <p>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={styles.retry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, actionTo, onAction }) {
  return (
    <div className={styles.empty}>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className={styles.actionLink}>
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className={styles.actionLink}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
