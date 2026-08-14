import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { cartService, orderService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import { formatPrice } from '../../utils/formatters';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage, { EmptyState } from '../../components/common/ErrorMessage';
import styles from './CartPage.module.css';
import { useCart } from '../../context/CartContext';

export default function CartPage() {
  const navigate = useNavigate();
  const { refreshCart, clearCart } = useCart();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [checkingOut, setCheckingOut] = useState(false);

  const loadCart = async () => {
    setLoading(true);
    try {
      const data = await cartService.get();
      setCart(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const updateQuantity = async (itemId, quantity) => {
    try {
      const updated = await cartService.updateItem(itemId, { quantity });

setCart(updated);

await refreshCart();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const removeItem = async (itemId) => {
    try {
      await cartService.removeItem(itemId);

toast.success('Item removed');

await loadCart();

await refreshCart();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      await orderService.place();

clearCart();

toast.success('Order placed successfully!');

navigate('/orders');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCheckingOut(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;
  if (error) return <div className="container page"><ErrorMessage message={error} onRetry={loadCart} /></div>;

  const items = cart?.items || [];

  return (
    <div className={`page container ${styles.page}`}>
      <h1 className="pageTitle">Shopping Cart</h1>

      {items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Browse books and add items to your cart."
          actionLabel="Browse books"
          actionTo="/browse"
        />
      ) : (
        <div className={styles.layout}>
          <div className={styles.items}>
            {items.map((item) => (
              <div key={item.id} className={styles.item}>
                <div className={styles.itemInfo}>
                  <h3>{item.listingTitle}</h3>
                  <p className={styles.unitPrice}>{formatPrice(item.unitPrice)} each</p>
                </div>
                <div className={styles.itemActions}>
                  <div className={styles.quantity}>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                      disabled={item.quantity <= 1}
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <span className={styles.lineTotal}>
                    {formatPrice(item.unitPrice * item.quantity)}
                  </span>
                  <button type="button" className={styles.remove} onClick={() => removeItem(item.id)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className={styles.summary}>
            <h2>Order Summary</h2>
            <div className={styles.summaryRow}>
              <span>Subtotal</span>
              <span>{formatPrice(cart.totalPrice)}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Shipping</span>
              <span>Calculated at checkout</span>
            </div>
            <div className={`${styles.summaryRow} ${styles.total}`}>
              <span>Total</span>
              <span>{formatPrice(cart.totalPrice)}</span>
            </div>
            <Button fullWidth size="lg" onClick={handleCheckout} disabled={checkingOut}>
              {checkingOut ? 'Processing...' : 'Place Order'}
            </Button>
          </aside>
        </div>
      )}
    </div>
  );
}
