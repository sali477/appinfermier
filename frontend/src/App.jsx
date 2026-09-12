import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import InfoRequestModal from './components/InfoRequestModal';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import TrainingsPage from './pages/TrainingsPage';
import TrainingDetailPage from './pages/TrainingDetailPage';
import PricesPage from './pages/PricesPage';
import RegistrationPage from './pages/RegistrationPage';
import ContactPage from './pages/ContactPage';
import FaqPage from './pages/FaqPage';
import SpecialitesPage from './pages/SpecialitesPage';

// Admin Pages & Layout
import AdminLayout from './components/admin/AdminLayout';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminStudentsPage from './pages/admin/AdminStudentsPage';
import AdminTrainingsPage from './pages/admin/AdminTrainingsPage';
import AdminRegistrationsPage from './pages/admin/AdminRegistrationsPage';
import AdminMessagesPage from './pages/admin/AdminMessagesPage';
import AdminFaqPage from './pages/admin/AdminFaqPage';
import AdminTestimonialsPage from './pages/admin/AdminTestimonialsPage';

export default function App() {
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased font-sans" dir="rtl">
      <ScrollToTop />

      {/* Show Public Navbar only on non-admin routes */}
      {!isAdminRoute && (
        <Navbar onOpenInfoModal={() => setIsInfoModalOpen(true)} />
      )}

      {/* Global Info Request Modal */}
      <InfoRequestModal
        isOpen={isInfoModalOpen}
        onClose={() => setIsInfoModalOpen(false)}
      />

      {/* Route Views */}
      <div className="flex-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage onOpenInfoModal={() => setIsInfoModalOpen(true)} />} />
          <Route path="/a-propos" element={<AboutPage onOpenInfoModal={() => setIsInfoModalOpen(true)} />} />
          <Route path="/formations" element={<Navigate to="/specialites" replace />} />
          <Route path="/formations/:slug" element={<TrainingDetailPage onOpenInfoModal={() => setIsInfoModalOpen(true)} />} />
          <Route path="/specialites" element={<SpecialitesPage onOpenInfoModal={() => setIsInfoModalOpen(true)} />} />
          <Route path="/tarifs" element={<Navigate to="/specialites" replace />} />
          <Route path="/prices" element={<Navigate to="/specialites" replace />} />
          <Route path="/inscription" element={<RegistrationPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage onOpenInfoModal={() => setIsInfoModalOpen(true)} />} />

          {/* Admin Login Route */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected Admin Routes */}
          <Route path="/admin" element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="utilisateurs" element={<Navigate to="/admin/users" replace />} />
              <Route path="students" element={<AdminStudentsPage />} />
              <Route path="etudiants" element={<Navigate to="/admin/students" replace />} />
              <Route path="payments" element={<Navigate to="/admin/students" replace />} />
              <Route path="paiements" element={<Navigate to="/admin/students" replace />} />
              <Route path="trainings" element={<AdminTrainingsPage />} />
              <Route path="registrations" element={<Navigate to="/admin/users" replace />} />
              <Route path="inscrits" element={<Navigate to="/admin/users" replace />} />
              <Route path="messages" element={<AdminMessagesPage />} />
              <Route path="faq" element={<AdminFaqPage />} />
              <Route path="testimonials" element={<AdminTestimonialsPage />} />
            </Route>
          </Route>

          {/* Fallback 404 Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      {/* Show Public Footer only on non-admin routes */}
      {!isAdminRoute && <Footer />}
    </div>
  );
}

