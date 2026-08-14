import styles from './CategorySidebar.module.css';

export default function CategorySidebar({ categories, selectedId, onSelect }) {
  return (
    <aside className={styles.sidebar}>
      <h2 className={styles.heading}>Categories</h2>
      <ul className={styles.list}>
        <li>
          <button
            type="button"
            className={`${styles.item} ${!selectedId ? styles.active : ''}`}
            onClick={() => onSelect(null)}
          >
            All Books
          </button>
        </li>
        {categories.map((cat) => (
          <li key={cat.id}>
            <button
              type="button"
              className={`${styles.item} ${selectedId === cat.id ? styles.active : ''}`}
              onClick={() => onSelect(cat.id)}
            >
              {cat.name}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
