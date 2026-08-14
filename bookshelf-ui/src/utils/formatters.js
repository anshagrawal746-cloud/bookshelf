export function formatPrice(amount) {
  if (amount == null) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCondition(condition) {
  const labels = {
    NEW: 'New',
    LIKE_NEW: 'Like New',
    USED_GOOD: 'Used - Good',
    USED_FAIR: 'Used - Fair',
    USED_POOR: 'Used - Poor',
  };
  return labels[condition] || condition;
}

export function formatOrderStatus(status) {
  return status
    ? status.charAt(0) + status.slice(1).toLowerCase().replace('_', ' ')
    : '';
}

export function getListingImage(listing, book) {
  if (listing?.images?.length > 0) return listing.images[0].url;
  if (book?.imageUrl) return book.imageUrl;
  return null;
}

export function getSellerItemsTotal(order, listingIds) {
  const ids = listingIds instanceof Set ? listingIds : new Set(listingIds);
  return (order.items || [])
    .filter((item) => ids.has(item.listingId))
    .reduce((sum, item) => sum + (item.unitPrice || 0) * (item.quantity || 0), 0);
}

export function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}
