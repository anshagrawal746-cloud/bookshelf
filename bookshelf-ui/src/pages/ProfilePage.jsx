import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatters';
import styles from './ProfilePage.module.css';

export default function ProfilePage() {
  const { user, role, logout } = useAuth();

  if (!user) return null;

  return (
    <div className={`page container ${styles.page}`}>
      <div className={styles.header}>
        <div className={styles.avatar}>{user.name?.charAt(0)?.toUpperCase()}</div>
        <div>
          <h1 className="pageTitle">{user.name}</h1>
          <span className={styles.role}>{role}</span>
        </div>
      </div>

      <div className={styles.card}>
        <h2>Account Details</h2>
        <dl className={styles.details}>
          <div>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
          {user.phone && (
            <div>
              <dt>Phone</dt>
              <dd>{user.phone}</dd>
            </div>
          )}
          {user.location && (
            <div>
              <dt>Location</dt>
              <dd>{user.location}</dd>
            </div>
          )}
          <div>
            <dt>Member since</dt>
            <dd>{formatDate(user.createdAt)}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{user.enabled ? 'Active' : 'Disabled'}</dd>
          </div>
        </dl>
      </div>

      <button type="button" className={styles.logout} onClick={logout}>
        Sign out
      </button>
    </div>
  );
}
