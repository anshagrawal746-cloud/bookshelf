import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { FiHeart, FiShare2 } from 'react-icons/fi';
import {
  listingService,
  bookService,
  reviewService,
  cartService,
  favoriteService,
  userService,
} from '../api/services';
import { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatPrice, formatCondition, formatDate, getListingImage } from '../utils/formatters';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import StarRating from '../components/common/StarRating';
import { TextArea } from '../components/common/Input';
import styles from './ListingDetailsPage.module.css';

export default function ListingDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isBuyer } = useAuth();
  const { refreshCart } = useCart();

  const [listing, setListing] = useState(null);
  const [book, setBook] = useState(null);
  const [seller, setSeller] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const listingData = await listingService.get(id);
        setListing(listingData);

        const [bookData, reviewsData, allListings] = await Promise.all([
          listingData.bookId ? bookService.get(listingData.bookId).catch(() => null) : null,
          reviewService.getByListing(id).catch(() => ({ content: [] })),
          listingService.getAll().catch(() => []),
        ]);

        setBook(bookData);
        setReviews(reviewsData.content || []);
        setRelated(
          allListings
            .filter((l) => l.id !== listingData.id && l.available)
            .slice(0, 4)
        );
if (isAuthenticated && listingData.sellerId) {
  try {
    const sellerData = await userService.getUser(listingData.sellerId);
    setSeller(sellerData);
  } catch {
    /* seller info optional */
  }
}

        if (isBuyer) {
          try {
            const favs = await favoriteService.getAll({ page: 0, size: 100 });
            const isFav = (favs.content || []).some((f) => f.listingId === Number(id));
            setIsFavorite(isFav);
          } catch {
            /* favorites optional */
          }
        }
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, isBuyer]);

  const avgRating = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  const handleAddToCart = async () => {
    try {
      await cartService.addItem({ listingId: Number(id), quantity: 1 });
      await refreshCart();
      toast.success('Added to cart');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleToggleFavorite = async () => {
    try {
      if (isFavorite) {
        await favoriteService.remove(id);
        setIsFavorite(false);
        toast.success('Removed from favorites');
      } else {
        await favoriteService.add(id);
        setIsFavorite(true);
        toast.success('Added to favorites');
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const review = await reviewService.create({
        listingId: Number(id),
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      setReviews((prev) => [review, ...prev]);
      setReviewForm({ rating: 5, comment: '' });
      toast.success('Review submitted');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;
  if (error) return <div className="container page"><ErrorMessage message={error} /></div>;
  if (!listing) return null;

  const imageUrl = getListingImage(listing, book);
  const title = listing.title || book?.title || 'Untitled';

  return (
    <div className={`page container ${styles.page}`}>
      <nav className={styles.breadcrumbs}>
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/browse">Browse</Link>
        <span>/</span>
        <span>{title}</span>
      </nav>

      <div className={styles.mainGrid}>
        <div className={styles.imageCol}>
          <div className={styles.imageWrap}>
            {imageUrl ? (
              <img src={imageUrl} alt={title} />
            ) : (
              <div className={styles.placeholder}>No cover image</div>
            )}
          </div>
          {isBuyer && listing.available && (
            <Button fullWidth size="lg" onClick={handleAddToCart} className={styles.buyBtn}>
              Buy Now
            </Button>
          )}
          {isAuthenticated && (
            <Button
              variant="secondary"
              fullWidth
              onClick={() => navigate(`/messages?userId=${listing.sellerId}`)}
            >
              Message Seller
            </Button>
          )}
        </div>

        <div className={styles.infoCol}>
          <h1 className={styles.title}>{title}</h1>
          {book?.author && <p className={styles.author}>By {book.author}</p>}
          <StarRating rating={avgRating} count={reviews.length} size="md" />
          <p className={styles.price}>{formatPrice(listing.price)}</p>
          <p className={styles.condition}>
            Condition: <strong>{formatCondition(listing.condition)}</strong>
          </p>
          {listing.description && (
            <div className={styles.description}>
              <h3>Description</h3>
              <p>{listing.description}</p>
            </div>
          )}
          <div className={styles.actions}>
            {isBuyer && (
              <button type="button" className={styles.iconAction} onClick={handleToggleFavorite}>
                <FiHeart /> {isFavorite ? 'Saved' : 'Add to wishlist'}
              </button>
            )}
            <button type="button" className={styles.iconAction} onClick={() => navigator.share?.({ title, url: window.location.href })}>
              <FiShare2 /> Share
            </button>
          </div>
        </div>

        <aside className={styles.sellerCol}>
          <div className={styles.sellerCard}>
            <h3>Sold by</h3>
            <div className={styles.sellerInfo}>
              <div className={styles.sellerAvatar}>
                {listing.sellerName?.charAt(0)?.toUpperCase() || 'S'}
              </div>
              <div>
               {isAuthenticated && seller?.location && (
  <p className={styles.sellerMeta}>{seller.location}</p>
)}

{isAuthenticated && seller?.createdAt && (
  <p className={styles.sellerMeta}>
    Joined {formatDate(seller.createdAt)}
  </p>
)}
              </div>
            </div>
            <Link to={`/messages?userId=${listing.sellerId}`} className={styles.viewProfile}>
              View Profile
            </Link>
          </div>

          {related.length > 0 && (
            <div className={styles.related}>
              <h3>You might also like</h3>
              {related.slice(0, 3).map((l) => (
                <Link key={l.id} to={`/listings/${l.id}`} className={styles.relatedItem}>
                  <span className={styles.relatedTitle}>{l.title}</span>
                  <span className={styles.relatedPrice}>{formatPrice(l.price)}</span>
                </Link>
              ))}
              <Link to="/browse" className={styles.seeMore}>See more</Link>
            </div>
          )}
        </aside>
      </div>

      <section className={styles.details}>
        <h2>Details</h2>
        <dl className={styles.detailsList}>
          <div><dt>Condition</dt><dd>{formatCondition(listing.condition)}</dd></div>
          {book?.isbn && <div><dt>ISBN</dt><dd>{book.isbn}</dd></div>}
          {book?.publisher && <div><dt>Publisher</dt><dd>{book.publisher}</dd></div>}
          {book?.publicationYear && <div><dt>Year</dt><dd>{book.publicationYear}</dd></div>}
          {book?.language && <div><dt>Language</dt><dd>{book.language}</dd></div>}
          {book?.pageCount && <div><dt>Pages</dt><dd>{book.pageCount}</dd></div>}
          <div><dt>Posted</dt><dd>{formatDate(listing.createdAt)}</dd></div>
          {isAuthenticated && seller?.location && (
  <div>
    <dt>Location</dt>
    <dd>{seller.location}</dd>
  </div>
)}
        </dl>
      </section>

      <section className={styles.reviews}>
        <h2>Reviews ({reviews.length})</h2>
        {isBuyer && (
          <form onSubmit={handleSubmitReview} className={styles.reviewForm}>
            <div className={styles.ratingInput}>
              <label htmlFor="rating">Rating</label>
              <select
                id="rating"
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>{r} stars</option>
                ))}
              </select>
            </div>
            <TextArea
              label="Your review"
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              required
            />
            <Button type="submit" disabled={submittingReview}>
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </Button>
          </form>
        )}
        <div className={styles.reviewList}>
          {reviews.map((r) => (
            <article key={r.id} className={styles.reviewItem}>
              <div className={styles.reviewHeader}>
                <strong>{r.userName}</strong>
                <StarRating rating={r.rating} size="sm" />
              </div>
              <p>{r.comment}</p>
              <time>{formatDate(r.createdAt)}</time>
            </article>
          ))}
          {reviews.length === 0 && (
            <p className={styles.noReviews}>No reviews yet. Be the first to review!</p>
          )}
        </div>
      </section>
    </div>
  );
}
