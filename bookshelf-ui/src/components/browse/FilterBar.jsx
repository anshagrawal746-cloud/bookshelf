import { Select } from '../common/Input';
import { LISTING_CONDITIONS } from '../../utils/constants';
import styles from './FilterBar.module.css';

export default function FilterBar({
  condition,
  onConditionChange,
  sortBy,
  onSortChange,
  priceRange,
  onPriceChange,
}) {
  return (
    <div className={styles.bar}>
      <Select
        label=""
        value={condition}
        onChange={(e) => onConditionChange(e.target.value)}
        className={styles.select}
      >
        <option value="">All Conditions</option>
        {LISTING_CONDITIONS.map((c) => (
          <option key={c.value} value={c.value}>{c.label}</option>
        ))}
      </Select>

      <Select
        label=""
        value={priceRange}
        onChange={(e) => onPriceChange(e.target.value)}
        className={styles.select}
      >
        <option value="">Any Price</option>
        <option value="0-10">Under $10</option>
        <option value="10-25">$10 – $25</option>
        <option value="25-50">$25 – $50</option>
        <option value="50+">$50+</option>
      </Select>

      <Select
        label=""
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value)}
        className={styles.select}
      >
        <option value="newest">Newest</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="title">Title A–Z</option>
      </Select>
    </div>
  );
}
