import api from './axios';

export const authService = {
  login: (data) => api.post('/api/auth/login', data).then((r) => r.data),
  register: (data) => api.post('/api/auth/register', data).then((r) => r.data),
};

export const userService = {

  getMe: () => api.get('/api/users/me').then((r) => r.data),

  getUser: (id) => api.get(`/api/users/${id}`).then((r) => r.data),

  getAllUsers: (params) =>
    api.get("/api/users", { params }).then((r) => r.data),

  changeRole: (id, role) =>
    api.put(`/api/users/${id}/role`, { role }).then((r) => r.data),

  enableUser: (id) =>
    api.put(`/api/users/${id}/enable`).then((r) => r.data),

  disableUser: (id) =>
    api.put(`/api/users/${id}/disable`).then((r) => r.data),

};

export const bookService = {
  list: (params) => api.get('/api/books', { params }).then((r) => r.data),
  get: (id) => api.get(`/api/books/${id}`).then((r) => r.data),
  create: (data) => api.post('/api/books', data).then((r) => r.data),
  update: (id, data) => api.put(`/api/books/${id}`, data).then((r) => r.data),
  delete: (id) => api.delete(`/api/books/${id}`).then((r) => r.data),
  importByIsbn: (data) => api.post('/api/books/import', data).then((r) => r.data),
};

export const listingService = {
  getAll: () => api.get('/api/listings').then((r) => r.data),
  get: (id) => api.get(`/api/listings/${id}`).then((r) => r.data),
  getMy: () => api.get('/api/listings/my').then((r) => r.data),
  create: (data) => api.post('/api/listings', data).then((r) => r.data),
  update: (id, data) => api.put(`/api/listings/${id}`, data).then((r) => r.data),
  delete: (id) => api.delete(`/api/listings/${id}`).then((r) => r.data),
};

export const categoryService = {
  getAll: () => api.get('/api/categories').then((r) => r.data),

  create: (data) =>
    api.post('/api/categories', data).then((r) => r.data),

  update: (id, data) =>
    api.put(`/api/categories/${id}`, data).then((r) => r.data),

  delete: (id) =>
    api.delete(`/api/categories/${id}`).then((r) => r.data),
};

export const cartService = {
  get: () => api.get('/api/cart').then((r) => r.data),
  addItem: (data) => api.post('/api/cart/items', data).then((r) => r.data),
  updateItem: (itemId, data) =>
    api.put(`/api/cart/items/${itemId}`, data).then((r) => r.data),
  removeItem: (itemId) => api.delete(`/api/cart/items/${itemId}`).then((r) => r.data),
};

export const orderService = {
  place: () => api.post('/api/orders').then((r) => r.data),
  getMy: (params) => api.get('/api/orders/my', { params }).then((r) => r.data),
  getSeller: (params) => api.get('/api/orders/seller', { params }).then((r) => r.data),
  getAllSeller: async () => {
    const allOrders = [];
    let page = 0;
    let totalPages = 1;

    while (page < totalPages) {
      const data = await api
        .get('/api/orders/seller', { params: { page, size: 50 } })
        .then((r) => r.data);
      allOrders.push(...(data.content || []));
      totalPages = data.totalPages || 0;
      page += 1;
    }

    return allOrders;
  },
  getAdmin: (params) => api.get('/api/orders/admin', { params }).then((r) => r.data),
  ship: (id) => api.put(`/api/orders/${id}/ship`).then((r) => r.data),
  deliver: (id) => api.put(`/api/orders/${id}/deliver`).then((r) => r.data),
  confirm: (id) => api.put(`/api/orders/${id}/confirm`).then((r) => r.data),
  cancel: (id) => api.put(`/api/orders/${id}/cancel`).then((r) => r.data),
};

export const favoriteService = {
  getAll: (params) => api.get('/api/favorites', { params }).then((r) => r.data),
  add: (listingId) => api.post(`/api/favorites/${listingId}`).then((r) => r.data),
  remove: (listingId) => api.delete(`/api/favorites/${listingId}`).then((r) => r.data),
};

export const messageService = {
  send: (data) => api.post('/api/messages', data).then((r) => r.data),
  getInbox: (params) => api.get('/api/messages/inbox', { params }).then((r) => r.data),
  getSent: (params) => api.get('/api/messages/sent', { params }).then((r) => r.data),
  getConversation: (userId, params) =>
    api.get(`/api/messages/conversation/${userId}`, { params }).then((r) => r.data),
};

export const reviewService = {
  create: (data) => api.post('/api/reviews', data).then((r) => r.data),
  getByListing: (listingId, params) =>
    api.get(`/api/reviews/listing/${listingId}`, { params }).then((r) => r.data),
};
