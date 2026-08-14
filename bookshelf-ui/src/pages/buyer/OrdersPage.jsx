import { useState, useEffect } from 'react';
import { orderService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import { formatPrice, formatDate, formatOrderStatus } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage, { EmptyState } from '../../components/common/ErrorMessage';
import Pagination from '../../components/common/Pagination';
import styles from './OrdersPage.module.css';

const STATUS_COLORS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  RETURNED: 'returned',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const load = async (p = 0) => {
    setLoading(true);
    try {
      const data = await orderService.getMy({ page: p, size: 10 });
      setOrders(data.content || []);
      setTotalPages(data.totalPages || 0);
      setPage(p);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className={`page container ${styles.page}`}>
      <h1 className="pageTitle">My Orders</h1>
      <p className="pageSubtitle">Track your book purchases</p>

      {loading && <LoadingSpinner fullPage />}
      {error && <ErrorMessage message={error} onRetry={() => load(page)} />}
      {!loading && !error && orders.length === 0 && (
        <EmptyState
          title="No orders yet"
          description="When you purchase books, they'll appear here."
          actionLabel="Browse books"
          actionTo="/browse"
        />
      )}
      {!loading && !error && orders.length > 0 && (
        <>
          <div className={styles.list}>
            {orders.map((order) => (
              <article key={order.id} className={styles.order}>
                <div className={styles.orderHeader}>
                  <div>
                    <span className={styles.orderId}>Order #{order.id}</span>
                    <time>{formatDate(order.orderDate || order.createdAt)}</time>
                  </div>
                  <span className={`${styles.status} ${styles[STATUS_COLORS[order.status]]}`}>
                    {formatOrderStatus(order.status)}
                  </span>
                </div>
                <div className={styles.items}>
                  {order.items?.map((item) => (
                    <div key={item.id} className={styles.orderItem}>
                      <span>{item.listingTitle}</span>
                      <span>×{item.quantity}</span>
                      <span>{formatPrice(item.unitPrice * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className={styles.orderFooter}>
                  <span className={styles.total}>Total: {formatPrice(order.totalAmount)}</span>
                </div>
              </article>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={load} />
        </>
      )}
    </div>
  );
}
