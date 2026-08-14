import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/layout/Layout';
import { CartProvider } from './context/CartContext';
import { ProtectedRoute, RoleRoute, GuestRoute } from './components/common/ProtectedRoute';

import HomePage from './pages/HomePage';
import BrowsePage from './pages/BrowsePage';
import ListingDetailsPage from './pages/ListingDetailsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import MessagesPage from './pages/MessagesPage';

import FavoritesPage from './pages/buyer/FavoritesPage';
import CartPage from './pages/buyer/CartPage';
import OrdersPage from './pages/buyer/OrdersPage';

import SellerDashboard from './pages/seller/SellerDashboard';
import MyListingsPage from './pages/seller/MyListingsPage';
import CreateListingPage from './pages/seller/CreateListingPage';
import EditListingPage from './pages/seller/EditListingPage';
import SellerOrdersPage from './pages/seller/SellerOrdersPage';

import UserManagementPage from './pages/admin/UserManagementPage';
import BookManagementPage from './pages/admin/BookManagementPage';
import OrderManagementPage from './pages/admin/OrderManagementPage';
import SellerBookManagementPage from './pages/seller/BookManagementPage';
import CategoryManagementPage from './pages/admin/CategoryManagementPage';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="browse" element={<BrowsePage />} />
            <Route path="listings/:id" element={<ListingDetailsPage />} />

            <Route path="login" element={<GuestRoute><LoginPage /></GuestRoute>} />
            <Route path="register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

            <Route path="profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="messages" element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />

            <Route path="favorites" element={<RoleRoute roles={['BUYER']}><FavoritesPage /></RoleRoute>} />
            <Route path="cart" element={<RoleRoute roles={['BUYER']}><CartPage /></RoleRoute>} />
            <Route path="orders" element={<RoleRoute roles={['BUYER']}><OrdersPage /></RoleRoute>} />

            <Route path="seller" element={<RoleRoute roles={['SELLER']}><SellerDashboard /></RoleRoute>} />
            <Route path="seller/listings" element={<RoleRoute roles={['SELLER']}><MyListingsPage /></RoleRoute>} />
            <Route path="seller/listings/new" element={<RoleRoute roles={['SELLER']}><CreateListingPage /></RoleRoute>} />
            <Route path="seller/listings/:id/edit" element={<RoleRoute roles={['SELLER']}><EditListingPage /></RoleRoute>} />
            <Route path="seller/orders" element={<RoleRoute roles={['SELLER']}><SellerOrdersPage /></RoleRoute>} />
            <Route path="seller/books" element={<RoleRoute roles={['SELLER']}><SellerBookManagementPage /></RoleRoute>} />
            <Route path="admin" element={<RoleRoute roles={['ADMIN']}><UserManagementPage /></RoleRoute>} />

            <Route path="admin/users" element={<RoleRoute roles={['ADMIN']}><UserManagementPage /></RoleRoute>} />
            <Route path="admin/books" element={<RoleRoute roles={['ADMIN']}><BookManagementPage /></RoleRoute>} />
            <Route path="admin/orders" element={<RoleRoute roles={['ADMIN']}><OrderManagementPage /></RoleRoute>} />
            <Route path="admin/categories" element={<RoleRoute roles={['ADMIN']}><CategoryManagementPage /></RoleRoute>} />
          </Route>
        </Routes>
      </BrowserRouter>

<Toaster
  position="bottom-right"
  toastOptions={{
    duration: 3000,
    style: {
      background: '#1a1a1a',
      color: '#fff',
      borderRadius: '10px',
    },
  }}
/>

</CartProvider>
</AuthProvider>
  );
}
