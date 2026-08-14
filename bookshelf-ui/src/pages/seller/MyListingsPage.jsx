import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { listingService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import { formatPrice, formatCondition } from '../../utils/formatters';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage, { EmptyState } from '../../components/common/ErrorMessage';
import styles from './MyListingsPage.module.css';

export default function MyListingsPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await listingService.getMy();
      setListings(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await listingService.delete(id);
      toast.success('Listing deleted');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const toggleAvailable = async (listing) => {
    try {
      await listingService.update(listing.id, {
        title: listing.title,
        description: listing.description,
        price: listing.price,
        quantity: listing.quantity,
        condition: listing.condition,
        available: !listing.available,
      });
      toast.success(listing.available ? 'Listing deactivated' : 'Listing activated');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className={`page container ${styles.page}`}>
      <div className={styles.header}>
        <div>
          <h1 className="pageTitle">My Listings</h1>
          <p className="pageSubtitle">Manage your book listings</p>
        </div>
        <Link to="/seller/listings/new">
          <Button>Create Listing</Button>
        </Link>
      </div>

      {loading && <LoadingSpinner fullPage />}
      {error && <ErrorMessage message={error} onRetry={load} />}
      {!loading && !error && listings.length === 0 && (
        <EmptyState
          title="No listings yet"
          description="Create your first listing to start selling."
          actionLabel="List a book"
          actionTo="/seller/listings/new"
        />
      )}
      {!loading && !error && listings.length > 0 && (
        <div className={styles.table}>
          <div className={styles.tableHeader}>
            <span>Title</span>
            <span>Price</span>
            <span>Condition</span>
            <span>Qty</span>
            <span>Status</span>
            <span>Actions</span>
          </div>
          {listings.map((listing) => (
            <div key={listing.id} className={styles.row}>
              <span className={styles.title}>{listing.title}</span>
              <span>{formatPrice(listing.price)}</span>
              <span>{formatCondition(listing.condition)}</span>
              <span>{listing.quantity}</span>
              <span className={listing.available ? styles.active : styles.inactive}>
                {listing.available ? 'Active' : 'Inactive'}
              </span>
              <div className={styles.actions}>
                <Link to={`/seller/listings/${listing.id}/edit`}>Edit</Link>
                <button type="button" onClick={() => toggleAvailable(listing)}>
                  {listing.available ? 'Deactivate' : 'Activate'}
                </button>
                <button type="button" className={styles.delete} onClick={() => handleDelete(listing.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
