import { Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ServicesPage from './pages/ServicesPage';
import LicensingPage from './pages/LicensingPage';
import ContactPage from './pages/ContactPage';
import ResourcesPage from './pages/ResourcesPage';
import NewsPage from './pages/NewsPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ComplaintsPortalPage from './pages/complaints/ComplaintsPortalPage';
import ComplaintHistoryPage from './pages/complaints/ComplaintHistoryPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminComplaintsPage from './pages/admin/AdminComplaintsPage';
import AdminLicenseApplicationsPage from './pages/admin/AdminLicenseApplicationsPage';
import LicenseApplyPage from './pages/LicenseApplyPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import ProtectedRoute from './components/auth/ProtectedRoute';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="licensing" element={<LicensingPage />} />
        <Route
          path="licensing/apply"
          element={
            <ProtectedRoute allowedRoles={['CITIZEN', 'OPERATOR', 'ADMIN']}>
              <LicenseApplyPage />
            </ProtectedRoute>
          }
        />
        <Route path="resources" element={<ResourcesPage />} />
        <Route path="tenders" element={<NewsPage mode="tenders" />} />
        <Route path="mandate" element={<AboutPage mode="mandate" />} />
        <Route path="register-bw" element={<ServicesPage mode="register" />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="auth/login" element={<LoginPage />} />
        <Route path="auth/register" element={<RegisterPage />} />
        <Route
          path="complaints"
          element={
            <ProtectedRoute allowedRoles={['CITIZEN', 'OPERATOR', 'ADMIN']}>
              <ComplaintsPortalPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="complaints/track"
          element={
            <ProtectedRoute allowedRoles={['CITIZEN', 'OPERATOR', 'ADMIN']}>
              <ComplaintHistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/complaints"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminComplaintsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/license-applications"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminLicenseApplicationsPage />
            </ProtectedRoute>
          }
        />
        <Route path="unauthorized" element={<UnauthorizedPage />} />
      </Route>
    </Routes>
  );
}
