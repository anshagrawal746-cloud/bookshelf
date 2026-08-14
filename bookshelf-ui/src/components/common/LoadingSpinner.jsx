import styles from './LoadingSpinner.module.css';

export default function LoadingSpinner({ size = 'md', fullPage = false }) {
  const spinner = (
    <div className={`${styles.spinner} ${styles[size]}`} role="status">
      <span className="srOnly">Loading...</span>
    </div>
  );

  if (fullPage) {
    return <div className={styles.fullPage}>{spinner}</div>;
  }

  return spinner;
}
