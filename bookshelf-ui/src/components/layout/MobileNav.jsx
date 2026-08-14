import { NavLink } from 'react-router-dom';
import { FiHome, FiSearch, FiPlusCircle, FiMessageSquare, FiUser, FiHeart, FiShoppingCart } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';
import styles from './MobileNav.module.css';

export default function MobileNav() {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) return null;

  return (
    <nav className={styles.mobileNav} aria-label="Mobile navigation">
      <NavLink to="/" className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}>
        <FiHome />
        <span>Home</span>
      </NavLink>
      <NavLink to="/browse" className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}>
        <FiSearch />
        <span>Browse</span>
      </NavLink>
      {role === ROLES.BUYER && (
        <>
          <NavLink to="/favorites" className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}>
            <FiHeart />
            <span>Saved</span>
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}>
            <FiShoppingCart />
            <span>Cart</span>
          </NavLink>
        </>
      )}
      {role === ROLES.SELLER && (
        <NavLink to="/seller/listings/new" className={({ isActive }) => `${styles.link} ${styles.sell} ${isActive ? styles.active : ''}`}>
          <FiPlusCircle />
          <span>Sell</span>
        </NavLink>
      )}
      {role === ROLES.ADMIN && (
        <NavLink to="/admin/users" className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}>
          <FiUser />
          <span>Admin</span>
        </NavLink>
      )}
      <NavLink to="/messages" className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}>
        <FiMessageSquare />
        <span>Messages</span>
      </NavLink>
      {role !== ROLES.ADMIN && (
        <NavLink to="/profile" className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}>
          <FiUser />
          <span>Profile</span>
        </NavLink>
      )}
    </nav>
  );
}
