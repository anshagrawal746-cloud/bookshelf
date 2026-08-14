import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listingService } from '../api/services';
import { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { fetchBooksByIds } from '../utils/books';
import ListingCard from '../components/listings/ListingCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import Button from '../components/common/Button';
import styles from './HomePage.module.css';

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [listings, setListings] = useState([]);
  const [books, setBooks] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setListings([]);
      setBooks({});
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    listingService
      .getAll()
      .then(async (data) => {
        const available = data.filter((l) => l.available).slice(0, 6);
        setListings(available);
        const bookMap = await fetchBooksByIds(available.map((l) => l.bookId));
        setBooks(bookMap);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  return (
    <div>
      <section className={styles.hero}>
        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>Find your next great read.</h1>
            <p className={styles.heroText}>
              Buy and sell books from readers in your community. Discover stories,
              share favorites, and give books a second life.
            </p>
            <div className={styles.heroActions}>
              <Link to="/browse">
                <Button size="lg">Browse Books</Button>
              </Link>
              <Link to="/register">
                <Button variant="secondary" size="lg">List a Book</Button>
              </Link>
            </div>
          </div>
          <div className={styles.heroImage}>
            <div className={styles.heroImageInner}>
              <div className={styles.bookStack}>
                <div className={styles.stackBook1} />
                <div className={styles.stackBook2} />
                <div className={styles.stackBook3} />
                <div className={styles.stackBook4} />
                <div className={styles.stackBook5} />
              </div>
              <div className={styles.plant} />
            </div>
          </div>
        </div>
      </section>

      <section className={styles.popular} id="popular">
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Popular Listings</h2>
            <Link to="/browse" className={styles.seeAll}>See all</Link>
          </div>

          {isAuthenticated && loading && <LoadingSpinner fullPage />}
          {isAuthenticated && error && <ErrorMessage message={error} onRetry={() => window.location.reload()} />}
          {isAuthenticated && !loading && !error && (
            <div className={styles.grid}>
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} book={books[listing.bookId]} />
              ))}
            </div>
          )}
          {isAuthenticated && !loading && !error && listings.length === 0 && (
            <p className={styles.emptyMsg}>No listings available yet. Be the first to list a book!</p>
          )}
          {!isAuthenticated && (
            <p className={styles.emptyMsg}>
              <Link to="/login">Sign in</Link> to browse popular listings.
            </p>
          )}
        </div>
      </section>

      <section className={styles.howItWorks} id="how-it-works">
        <div className="container">
          <h2 className={styles.sectionTitle}>How it works</h2>
          <div className={styles.steps}>
            <div className={styles.step}>
              <span className={styles.stepNum}>1</span>
              <h3>List books for sale</h3>
              <p>Create a listing in minutes with your book details and price.</p>
            </div>
            <div className={styles.step}>
              <span className={styles.stepNum}>2</span>
              <h3>Search and discover</h3>
              <p>Browse thousands of books from readers in your community.</p>
            </div>
            <div className={styles.step}>
              <span className={styles.stepNum}>3</span>
              <h3>Connect securely</h3>
              <p>Message sellers, checkout safely, and leave reviews.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
