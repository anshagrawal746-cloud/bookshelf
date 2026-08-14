import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listingService, categoryService } from '../api/services';
import { getErrorMessage } from '../api/axios';
import { fetchBooksByIds } from '../utils/books';
import ListingCard from '../components/listings/ListingCard';
import CategorySidebar from '../components/browse/CategorySidebar';
import FilterBar from '../components/browse/FilterBar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage, { EmptyState } from '../components/common/ErrorMessage';
import styles from './BrowsePage.module.css';

export default function BrowsePage() {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category');

  const [listings, setListings] = useState([]);
  const [books, setBooks] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [categoryId, setCategoryId] = useState(
  categoryParam ? Number(categoryParam) : null
);
  const [condition, setCondition] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    Promise.all([listingService.getAll(), categoryService.getAll()])
      .then(async ([listingsData, categoriesData]) => {
        setCategories(categoriesData);
        const available = listingsData.filter((l) => l.available);
        setListings(available);

        const bookIds = [...new Set(available.map((l) => l.bookId).filter(Boolean))];
        setBooks(await fetchBooksByIds(bookIds));
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
  setCategoryId(
    categoryParam ? Number(categoryParam) : null
  );
}, [categoryParam]);

  const filtered = useMemo(() => {
    let result = [...listings];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter((l) => {
        const book = books[l.bookId];
        return (
          l.title?.toLowerCase().includes(q) ||
          l.bookTitle?.toLowerCase().includes(q) ||
          book?.author?.toLowerCase().includes(q) ||
          book?.title?.toLowerCase().includes(q)
        );
      });
    }

    if (categoryId) {
      result = result.filter((l) => books[l.bookId]?.categoryId === categoryId);
    }

    if (condition) {
      result = result.filter((l) => l.condition === condition);
    }

    if (priceRange) {
      result = result.filter((l) => {
        const p = l.price;
        if (priceRange === '0-10') return p < 10;
        if (priceRange === '10-25') return p >= 10 && p < 25;
        if (priceRange === '25-50') return p >= 25 && p < 50;
        if (priceRange === '50+') return p >= 50;
        return true;
      });
    }

    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'title':
        result.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
        break;
      default:
        result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return result;
  }, [listings, books, searchQuery, categoryId, condition, priceRange, sortBy]);

  return (
    <div className={`page container ${styles.page}`}>
      <h1 className="pageTitle">Browse Books</h1>
      {searchQuery && (
        <p className="pageSubtitle">Results for &ldquo;{searchQuery}&rdquo;</p>
      )}

      <div className={styles.layout}>
        <CategorySidebar
          categories={categories}
          selectedId={categoryId}
          onSelect={setCategoryId}
        />

        <div className={styles.main}>
          <FilterBar
            condition={condition}
            onConditionChange={setCondition}
            sortBy={sortBy}
            onSortChange={setSortBy}
            priceRange={priceRange}
            onPriceChange={setPriceRange}
          />

          {loading && <LoadingSpinner fullPage />}
          {error && <ErrorMessage message={error} />}
          {!loading && !error && filtered.length === 0 && (
            <EmptyState
              title="No books found"
              description="Try adjusting your filters or search terms."
              actionLabel="View all books"
              onAction={() => {
                setCategoryId(null);
                setCondition('');
                setPriceRange('');
              }}
            />
          )}
          {!loading && !error && filtered.length > 0 && (
            <>
              <p className={styles.count}>{filtered.length} listing{filtered.length !== 1 ? 's' : ''}</p>
              <div className={styles.grid}>
                {filtered.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    book={books[listing.bookId]}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
