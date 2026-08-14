import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiSearch } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { ROLES } from '../../utils/constants';
import styles from './Navbar.module.css';

function Logo() {
  return (
    <Link to="/" className={styles.logo}>
      <span className={styles.logoIcon} aria-hidden="true">
        <span className={styles.book1} />
        <span className={styles.book2} />
        <span className={styles.book3} />
      </span>
      <span className={styles.logoText}>bookshelf</span>
    </Link>
  );
}

export default function Navbar() {
  const { isAuthenticated, user, role, logout } = useAuth();
  const { cartCount } = useCart();
  return (
    <header className={styles.navbar}>
      <div className={`container ${styles.inner}`}>
        <Logo />

        <form className={styles.searchForm} action="/browse" method="get">
          <FiSearch className={styles.searchIcon} />
          <input
            type="search"
            name="q"
            placeholder="Search books, authors, or keywords"
            className={styles.searchInput}
            aria-label="Search books"
          />
        </form>

        <nav className={styles.nav}>
          <Link to="/browse" className={styles.navLink}>Browse</Link>
         
          <Link to="/#how-it-works" className={styles.navLink}>How it works</Link>
        </nav>

        <div className={styles.actions}>
          {isAuthenticated ? (
            <>
              {role === ROLES.SELLER && (
                <Link to="/seller/listings/new" className={styles.sellLink}>
                  List a Book
                </Link>
              )}
              {role === ROLES.BUYER && (
                <>
                  <Link to="/favorites" className={styles.iconBtn} aria-label="Favorites">
                    <FiHeart />
                  </Link>
                  <Link
    to="/cart"
    className={styles.iconBtn}
    aria-label="Cart"
>

    <FiShoppingCart />

    {cartCount > 0 && (
    <span className={styles.cartBadge}>
        {cartCount > 99 ? "99+" : cartCount}
    </span>
)}

</Link>
                </>
              )}
              {role === ROLES.ADMIN && (
                <Link to="/admin/users" className={styles.navLink}>Admin</Link>
              )}
              <div className={styles.profileMenu}>
                <Link to="/profile" className={styles.avatar}>
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </Link>
                <div className={styles.dropdown}>
                  <Link to="/profile">Profile</Link>
                  {role === ROLES.BUYER && <Link to="/orders">Orders</Link>}
                  {role === ROLES.SELLER && (
                    <>
                      <Link to="/seller">Dashboard</Link>
                      <Link to="/seller/listings">My Listings</Link>
                      <Link to="/seller/books">My Books</Link>
                      <Link to="/seller/orders">Orders</Link>
                    </>
                  )}
                  {role === ROLES.ADMIN && (
                    <>
                      <Link to="/admin/users">Users</Link>
                      <Link to="/admin/books">Books</Link>
                      <Link to="/admin/categories">Categories</Link>
                      <Link to="/admin/orders">Orders</Link>
                    </>
                  )}
                  <Link to="/messages">Messages</Link>
                  <button type="button" onClick={logout}>Sign out</button>
                </div>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className={styles.navLink}>Sign in</Link>
              <Link to="/register" className={styles.signUpBtn}>Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
