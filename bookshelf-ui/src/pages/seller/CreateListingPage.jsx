import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { listingService, bookService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import { LISTING_CONDITIONS } from '../../utils/constants';
import { getListingImage } from '../../utils/formatters';
import Input, { TextArea, Select } from '../../components/common/Input';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import styles from './ListingFormPage.module.css';

export default function CreateListingPage() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [bookSearch, setBookSearch] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    quantity: 1,
    condition: 'LIKE_NEW',
    bookId: '',
  });

  useEffect(() => {
    Promise.all([
      bookService.list({ size: 100 }),
    ])
      .then(([booksData]) => {
        setBooks(booksData.content || []);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const filteredBooks = books.filter(
    (b) =>
      !bookSearch ||
      b.title?.toLowerCase().includes(bookSearch.toLowerCase()) ||
      b.author?.toLowerCase().includes(bookSearch.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const listing = await listingService.create({
        title: form.title,
        description: form.description,
        price: Number(form.price),
        quantity: Number(form.quantity),
        condition: form.condition,
        bookId: Number(form.bookId),
      });
      toast.success('Listing created!');
      navigate(`/listings/${listing.id}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  const selectedBook = books.find((book) => String(book.id) === String(form.bookId));
  const coverImage = getListingImage(null, selectedBook);

  return (
    <div className={`page container ${styles.page}`}>
      <h1 className="pageTitle">List a Book</h1>
      <p className="pageSubtitle">Fill in the details below to list your book.</p>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.mainCol}>
          <Input
            label="Listing Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            placeholder="e.g. The Midnight Library - Like New"
          />

          <div className={styles.bookSelect}>
            <label htmlFor="bookSearch">Select Book</label>
            <input
              id="bookSearch"
              type="search"
              placeholder="Search books by title or author..."
              value={bookSearch}
              onChange={(e) => setBookSearch(e.target.value)}
              className={styles.searchInput}
            />
            <Select
              label=""
              value={form.bookId}
              onChange={(e) => setForm({ ...form, bookId: e.target.value })}
              required
            >
              <option value="">Select a book</option>
              {filteredBooks.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.title} {book.author ? `— ${book.author}` : ''}
                </option>
              ))}
            </Select>
          </div>

          <Select
            label="Condition"
            value={form.condition}
            onChange={(e) => setForm({ ...form, condition: e.target.value })}
            required
          >
            {LISTING_CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </Select>

          <div className={styles.row}>
            <Input
              label="Price ($)"
              type="number"
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
            <Input
              label="Quantity"
              type="number"
              min="0"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              required
            />
          </div>

          <TextArea
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
            placeholder="Describe the condition, any markings, etc."
          />
        </div>

        <aside className={styles.sideCol}>
          <div className={styles.photoBox}>
            {coverImage ? (
              <img src={coverImage} alt={selectedBook?.title || 'Book cover'} className={styles.coverPreview} />
            ) : (
              <>
                <span className={styles.photoIcon}>+</span>
                <p>Book cover from catalog</p>
                <small>Select a book to use its cover image</small>
              </>
            )}
          </div>
        </aside>

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Listing'}
          </Button>
        </div>
      </form>
    </div>
  );
}
