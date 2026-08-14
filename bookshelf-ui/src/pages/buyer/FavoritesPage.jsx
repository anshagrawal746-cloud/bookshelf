import { useState, useEffect } from 'react';
import { favoriteService, listingService } from "../../api/services";
import { getErrorMessage } from "../../api/axios";
import { fetchBooksByIds } from '../../utils/books';
import ListingCard from '../../components/listings/ListingCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage, { EmptyState } from '../../components/common/ErrorMessage';
import Pagination from '../../components/common/Pagination';
import styles from './FavoritesPage.module.css';

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [listings, setListings] = useState({});
  const [books, setBooks] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const load = async (p = 0) => {
    setLoading(true);
    setError(null);
    try {
      const data = await favoriteService.getAll({ page: p, size: 12 });
      setFavorites(data.content || []);
      setTotalPages(data.totalPages || 0);
      setPage(p);

      const listingMap = {};
      await Promise.all(
        (data.content || []).map(async (fav) => {
          try {
            listingMap[fav.listingId] = await listingService.get(fav.listingId);
          } catch {
            /* listing may be deleted */
          }
        })
      );
      setListings(listingMap);
      const bookMap = await fetchBooksByIds(
        Object.values(listingMap).map((listing) => listing.bookId)
      );
      setBooks(bookMap);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const activeListings = favorites
    .map((f) => listings[f.listingId])
    .filter(Boolean);

  return (
    <div className={`page container ${styles.page}`}>
      <h1 className="pageTitle">Favorites</h1>
      <p className="pageSubtitle">Books you&apos;ve saved for later</p>

      {loading && <LoadingSpinner fullPage />}
      {error && <ErrorMessage message={error} onRetry={() => load(page)} />}
      {!loading && !error && activeListings.length === 0 && (
        <EmptyState
          title="No favorites yet"
          description="Save books you love by clicking the heart icon on any listing."
          actionLabel="Browse books"
          actionTo="/browse"
        />
      )}
      {!loading && !error && activeListings.length > 0 && (
        <>
          <div className={styles.grid}>
            {activeListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} book={books[listing.bookId]} />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={load} />
        </>
      )}
    </div>
  );
}
