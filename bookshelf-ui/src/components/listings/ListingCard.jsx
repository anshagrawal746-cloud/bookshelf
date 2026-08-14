import { Link } from 'react-router-dom';
import { formatPrice, getListingImage } from '../../utils/formatters';
import styles from './ListingCard.module.css';

export default function ListingCard({ listing, book, variant = 'grid' }) {
  const imageUrl = getListingImage(listing, book);
  const title = listing.title || listing.bookTitle || book?.title || 'Untitled';
  const author = book?.author || listing.sellerName;

  if (variant === 'list') {
    return (
      <Link to={`/listings/${listing.id}`} className={styles.listCard}>
        <div className={styles.listImage}>
          {imageUrl ? (
            <img src={imageUrl} alt={title} loading="lazy" />
          ) : (
            <div className={styles.placeholder} />
          )}
        </div>
        <div className={styles.listContent}>
          <h3 className={styles.title}>{title}</h3>
          {author && <p className={styles.author}>{author}</p>}
          {listing.condition && (
            <p className={styles.condition}>{listing.condition.replace(/_/g, ' ')}</p>
          )}
        </div>
        <span className={styles.listPrice}>{formatPrice(listing.price)}</span>
      </Link>
    );
  }

  return (
    <Link to={`/listings/${listing.id}`} className={styles.card}>
      <div className={styles.imageWrap}>
        {imageUrl ? (
          <img src={imageUrl} alt={title} loading="lazy" />
        ) : (
          <div className={styles.placeholder}>
            <span>No cover</span>
          </div>
        )}
      </div>
      <div className={styles.info}>
        <h3 className={styles.title}>{title}</h3>
        {author && <p className={styles.author}>{author}</p>}
        <p className={styles.price}>{formatPrice(listing.price)}</p>
      </div>
    </Link>
  );
}
