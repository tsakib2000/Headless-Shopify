import { Navigate, Route, Routes } from 'react-router'
import AboutPage from '../pages/AboutPage.jsx'
import AccountPage from '../pages/AccountPage.jsx'
import CartPage from '../pages/CartPage.jsx'
import CollectionPage from '../pages/CollectionPage.jsx'
import CollectionsPage from '../pages/CollectionsPage.jsx'
import { PolicyPage, StorePage } from '../pages/ContentPage.jsx'
import HomePage from '../pages/HomePage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import ProductPage from '../pages/ProductPage.jsx'
import ShopPage from '../pages/ShopPage.jsx'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/shop" element={<ShopPage />} />
      <Route path="/collections" element={<CollectionsPage />} />
      <Route path="/collections/all" element={<Navigate to="/shop" replace />} />
      <Route path="/collections/:handle" element={<CollectionPage />} />
      <Route path="/pages/:handle" element={<StorePage />} />
      <Route path="/policies/:handle" element={<PolicyPage />} />
      <Route path="/products/:handle" element={<ProductPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/account" element={<AccountPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
