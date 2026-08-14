import styles from './StarRating.module.css';

export default function StarRating({ rating, count, size = 'md' }) {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    const filled = i <= Math.round(rating);
    stars.push(
      <span key={i} className={`${styles.star} ${filled ? styles.filled : ''}`}>
        ★
      </span>
    );
  }

  return (
    <div className={`${styles.rating} ${styles[size]}`}>
      <div className={styles.stars}>{stars}</div>
      {count != null && <span className={styles.count}>({count})</span>}
    </div>
  );
}
