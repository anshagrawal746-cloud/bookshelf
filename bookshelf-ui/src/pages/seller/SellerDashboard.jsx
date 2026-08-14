import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listingService, orderService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import { formatPrice, getSellerItemsTotal } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import Button from '../../components/common/Button';
import styles from './SellerDashboard.module.css';

export default function SellerDashboard() {
  const [listings, setListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([listingService.getMy(), orderService.getAllSeller()])
      .then(([listingsData, ordersData]) => {
        setListings(listingsData);
        setOrders(ordersData);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const listingIds = new Set(listings.map((listing) => listing.id));
  const activeListings = listings.filter((l) => l.available).length;
  const totalRevenue = orders
    .filter((order) => order.status === 'DELIVERED')
    .reduce((sum, order) => sum + getSellerItemsTotal(order, listingIds), 0);
  const pendingOrders = orders.filter(
    (order) => order.status === 'PENDING' || order.status === 'CONFIRMED'
  ).length;
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.orderDate || b.createdAt) - new Date(a.orderDate || a.createdAt))
    .slice(0, 5);

  if (loading) return <LoadingSpinner fullPage />;
  if (error) return <div className="container page"><ErrorMessage message={error} /></div>;

  return (
    <div className={`page container ${styles.page}`}>
      <div className={styles.header}>
        <div>
          <h1 className="pageTitle">Seller Dashboard</h1>
          <p className="pageSubtitle">Manage your listings and orders</p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>

  <Link to="/seller/books">
    <Button variant="secondary">
      My Books
    </Button>
  </Link>

  <Link to="/seller/listings/new">
    <Button>
      Create Listing
    </Button>
  </Link>

</div>
      </div>

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statValue}>{listings.length}</span>
          <span className={styles.statLabel}>Total Listings</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{activeListings}</span>
          <span className={styles.statLabel}>Active Listings</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{pendingOrders}</span>
          <span className={styles.statLabel}>Pending Orders</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{formatPrice(totalRevenue)}</span>
          <span className={styles.statLabel}>Revenue</span>
        </div>
      </div>

      <div className={styles.grid}>
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>Recent Orders</h2>
            <Link to="/seller/orders">View all</Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className={styles.empty}>No orders yet</p>
          ) : (
            <ul className={styles.list}>
              {recentOrders.map((order) => (
                <li key={order.id} className={styles.listItem}>
                  <span>Order #{order.id}</span>
                  <span>{order.buyerName}</span>
                  <span>{formatPrice(getSellerItemsTotal(order, listingIds))}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>My Listings</h2>
            <Link to="/seller/listings">View all</Link>
          </div>
          {listings.length === 0 ? (
            <p className={styles.empty}>No listings yet</p>
          ) : (
            <ul className={styles.list}>
              {listings.slice(0, 5).map((listing) => (
                <li key={listing.id} className={styles.listItem}>
                  <span>{listing.title}</span>
                  <span>{formatPrice(listing.price)}</span>
                  <span className={listing.available ? styles.active : styles.inactive}>
                    {listing.available ? 'Active' : 'Inactive'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
