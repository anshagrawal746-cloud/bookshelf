import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { orderService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import { formatPrice, formatDate, formatOrderStatus } from '../../utils/formatters';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage, { EmptyState } from '../../components/common/ErrorMessage';
import Pagination from '../../components/common/Pagination';
import styles from '../buyer/OrdersPage.module.css';
import adminStyles from './AdminPages.module.css';

export default function OrderManagementPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const load = async (p = 0) => {
    setLoading(true);
    try {
      const data = await orderService.getAdmin({ page: p, size: 15 });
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

  const handleCancel = async (id) => {
    try {
      await orderService.cancel(id);
      toast.success('Order cancelled');
      load(page);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className={`page container ${adminStyles.page}`}>
      <h1 className="pageTitle">Order Management</h1>
      <p className="pageSubtitle">View and manage all platform orders</p>

      {loading && <LoadingSpinner fullPage />}
      {error && <ErrorMessage message={error} onRetry={() => load(page)} />}
      {!loading && !error && orders.length === 0 && (
        <EmptyState title="No orders" description="No orders have been placed yet." />
      )}
      {!loading && !error && orders.length > 0 && (
        <>
          <div className={styles.list}>
            {orders.map((order) => (
              <article key={order.id} className={styles.order}>
                <div className={styles.orderHeader}>
                  <div>
                    <span className={styles.orderId}>Order #{order.id}</span>
                    <span> — {order.buyerName}</span>
                    <time>{formatDate(order.orderDate || order.createdAt)}</time>
                  </div>
                  <span className={styles.status}>{formatOrderStatus(order.status)}</span>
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
                  {order.status !== 'CANCELLED' && order.status !== 'DELIVERED' && (
                    <Button variant="danger" size="sm" onClick={() => handleCancel(order.id)}>
                      Cancel Order
                    </Button>
                  )}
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
