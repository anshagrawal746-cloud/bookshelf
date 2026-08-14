import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { listingService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import { LISTING_CONDITIONS } from '../../utils/constants';
import Input, { TextArea, Select } from '../../components/common/Input';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import styles from './ListingFormPage.module.css';

export default function EditListingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    quantity: 1,
    condition: 'LIKE_NEW',
    available: true,
  });

  useEffect(() => {
    listingService
      .get(id)
      .then((listing) => {
        setForm({
          title: listing.title || '',
          description: listing.description || '',
          price: listing.price?.toString() || '',
          quantity: listing.quantity || 1,
          condition: listing.condition || 'LIKE_NEW',
          available: listing.available ?? true,
        });
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await listingService.update(id, {
        title: form.title,
        description: form.description,
        price: Number(form.price),
        quantity: Number(form.quantity),
        condition: form.condition,
        available: form.available,
      });
      toast.success('Listing updated!');
      navigate('/seller/listings');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;
  if (error) return <div className="container page"><ErrorMessage message={error} /></div>;

  return (
    <div className={`page container ${styles.page}`}>
      <h1 className="pageTitle">Edit Listing</h1>
      <p className="pageSubtitle">Update your listing details</p>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.mainCol}>
          <Input
            label="Listing Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />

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
          />

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={form.available}
              onChange={(e) => setForm({ ...form, available: e.target.checked })}
            />
            Listing is available for purchase
          </label>
        </div>

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}
