import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import PetTypes from './pages/PetTypes.jsx';
import PetTypeDetail from './pages/PetTypeDetail.jsx';
import Services from './pages/Services.jsx';
import Adoption from './pages/Adoption.jsx';
import AdoptionDetail from './pages/AdoptionDetail.jsx';
import Shop from './pages/Shop.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import About from './pages/About.jsx';
import Blog from './pages/Blog.jsx';
import BlogDetail from './pages/BlogDetail.jsx';
import Contact from './pages/Contact.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import BookAppointment from './pages/BookAppointment.jsx';
import NotFound from './pages/NotFound.jsx';
import DashboardLayout from './pages/dashboard/DashboardLayout.jsx';
import Profile from './pages/dashboard/Profile.jsx';
import MyPets from './pages/dashboard/MyPets.jsx';
import MyAppointments from './pages/dashboard/MyAppointments.jsx';
import MyApplications from './pages/dashboard/MyApplications.jsx';
import MyOrders from './pages/dashboard/MyOrders.jsx';
import MyReviews from './pages/dashboard/MyReviews.jsx';
import Notifications from './pages/dashboard/Notifications.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import AdminOverview from './pages/admin/AdminOverview.jsx';
import AdminResource from './pages/admin/AdminResource.jsx';
import AdminMessages from './pages/admin/AdminMessages.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="pet-types" element={<PetTypes />} />
        <Route path="pet-types/:slug" element={<PetTypeDetail />} />
        <Route path="services" element={<Services />} />
        <Route path="adoption" element={<Adoption />} />
        <Route path="adoption/:id" element={<AdoptionDetail />} />
        <Route path="shop" element={<Shop />} />
        <Route path="shop/:id" element={<ProductDetail />} />
        <Route path="cart" element={<Cart />} />
        <Route path="about" element={<About />} />
        <Route path="blog" element={<Blog />} />
        <Route path="blog/:slug" element={<BlogDetail />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />

        <Route element={<ProtectedRoute />}>
          <Route path="checkout" element={<Checkout />} />
          <Route path="book-appointment" element={<BookAppointment />} />
          <Route path="dashboard" element={<DashboardLayout />}>
            <Route index element={<Profile />} />
            <Route path="pets" element={<MyPets />} />
            <Route path="appointments" element={<MyAppointments />} />
            <Route path="applications" element={<MyApplications />} />
            <Route path="orders" element={<MyOrders />} />
            <Route path="reviews" element={<MyReviews />} />
            <Route path="notifications" element={<Notifications />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute admin />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="users" element={<AdminResource resource="users" />} />
            <Route path="categories" element={<AdminResource resource="categories" />} />
            <Route path="adoption" element={<AdminResource resource="adoption" />} />
            <Route path="applications" element={<AdminResource resource="applications" />} />
            <Route path="doctors" element={<AdminResource resource="doctors" />} />
            <Route path="appointments" element={<AdminResource resource="appointments" />} />
            <Route path="products" element={<AdminResource resource="products" />} />
            <Route path="orders" element={<AdminResource resource="orders" />} />
            <Route path="blogs" element={<AdminResource resource="blogs" />} />
            <Route path="reviews" element={<AdminResource resource="reviews" />} />
            <Route path="messages" element={<AdminMessages />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
