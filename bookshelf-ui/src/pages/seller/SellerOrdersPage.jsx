import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { listingService, orderService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import { formatPrice, formatDate, formatOrderStatus, getSellerItemsTotal } from '../../utils/formatters';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage, { EmptyState } from '../../components/common/ErrorMessage';
import Pagination from '../../components/common/Pagination';
import styles from '../buyer/OrdersPage.module.css';

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [listingIds, setListingIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const load = async (p = 0) => {
    setLoading(true);
    try {
      const data = await orderService.getSeller({ page: p, size: 10 });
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
    Promise.all([load(), listingService.getMy()])
      .then(([, listings]) => {
        setListingIds(new Set(listings.map((listing) => listing.id)));
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const handleConfirm = async (id) => {
    try {
      await orderService.confirm(id);
      toast.success('Order confirmed');
      load(page);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleShip = async (id) => {
    try {
      await orderService.ship(id);
      toast.success('Order marked as shipped');
      load(page);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeliver = async (id) => {
    try {
      await orderService.deliver(id);
      toast.success('Order marked as delivered');
      load(page);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className={`page container ${styles.page}`}>
      <h1 className="pageTitle">Seller Orders</h1>
      <p className="pageSubtitle">Manage orders from buyers</p>

      {loading && <LoadingSpinner fullPage />}
      {error && <ErrorMessage message={error} onRetry={() => load(page)} />}
      {!loading && !error && orders.length === 0 && (
        <EmptyState title="No orders yet" description="Orders will appear here when buyers purchase your listings." />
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
                  <span className={styles.total}>
                    Your items: {formatPrice(getSellerItemsTotal(order, listingIds))}
                  </span>
                  <div className={styles.actions}>
                    {order.status === 'PENDING' && (
                      <Button size="sm" onClick={() => handleConfirm(order.id)}>Confirm Order</Button>
                    )}
                    {order.status === 'CONFIRMED' && (
                      <Button size="sm" onClick={() => handleShip(order.id)}>Mark Shipped</Button>
                    )}
                    {order.status === 'SHIPPED' && (
                      <Button size="sm" onClick={() => handleDeliver(order.id)}>Mark Delivered</Button>
                    )}
                  </div>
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
