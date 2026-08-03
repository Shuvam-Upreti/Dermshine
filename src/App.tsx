import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { PageLoader } from "@/components/ui/Spinner";
import { ProtectedRoute } from "@/pages/admin/ProtectedRoute";

const HomePage = lazy(() => import("@/pages/HomePage").then((m) => ({ default: m.HomePage })));
const AboutPage = lazy(() => import("@/pages/AboutPage").then((m) => ({ default: m.AboutPage })));
const ProductsPage = lazy(() => import("@/pages/ProductsPage").then((m) => ({ default: m.ProductsPage })));
const ProductDetailPage = lazy(() => import("@/pages/ProductDetailPage").then((m) => ({ default: m.ProductDetailPage })));
const AnnouncementsPage = lazy(() => import("@/pages/AnnouncementsPage").then((m) => ({ default: m.AnnouncementsPage })));
const AnnouncementDetailPage = lazy(() => import("@/pages/AnnouncementDetailPage").then((m) => ({ default: m.AnnouncementDetailPage })));
const ContactPage = lazy(() => import("@/pages/ContactPage").then((m) => ({ default: m.ContactPage })));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })));

// Admin — kept in a separate chunk entirely
const AdminLayout = lazy(() => import("@/pages/admin/AdminLayout").then((m) => ({ default: m.AdminLayout })));
const LoginPage = lazy(() => import("@/pages/admin/LoginPage").then((m) => ({ default: m.LoginPage })));
const DashboardPage = lazy(() => import("@/pages/admin/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const ProductsAdminPage = lazy(() => import("@/pages/admin/ProductsAdminPage").then((m) => ({ default: m.ProductsAdminPage })));
const ProductEditPage = lazy(() => import("@/pages/admin/ProductEditPage").then((m) => ({ default: m.ProductEditPage })));
const CategoriesAdminPage = lazy(() => import("@/pages/admin/CategoriesAdminPage").then((m) => ({ default: m.CategoriesAdminPage })));
const AnnouncementsAdminPage = lazy(() => import("@/pages/admin/AnnouncementsAdminPage").then((m) => ({ default: m.AnnouncementsAdminPage })));
const HeroSlidersAdminPage = lazy(() => import("@/pages/admin/HeroSlidersAdminPage").then((m) => ({ default: m.HeroSlidersAdminPage })));
const HomeAdminPage = lazy(() => import("@/pages/admin/HomeAdminPage").then((m) => ({ default: m.HomeAdminPage })));
const AboutAdminPage = lazy(() => import("@/pages/admin/AboutAdminPage").then((m) => ({ default: m.AboutAdminPage })));
const ContentAdminPage = lazy(() => import("@/pages/admin/ContentAdminPage").then((m) => ({ default: m.ContentAdminPage })));
const MediaAdminPage = lazy(() => import("@/pages/admin/MediaAdminPage").then((m) => ({ default: m.MediaAdminPage })));
const ContactAdminPage = lazy(() => import("@/pages/admin/ContactAdminPage").then((m) => ({ default: m.ContactAdminPage })));
const InquiriesAdminPage = lazy(() => import("@/pages/admin/InquiriesAdminPage").then((m) => ({ default: m.InquiriesAdminPage })));
const SubscribersAdminPage = lazy(() => import("@/pages/admin/SubscribersAdminPage").then((m) => ({ default: m.SubscribersAdminPage })));
const SettingsAdminPage = lazy(() => import("@/pages/admin/SettingsAdminPage").then((m) => ({ default: m.SettingsAdminPage })));
const LogsAdminPage = lazy(() => import("@/pages/admin/LogsAdminPage").then((m) => ({ default: m.LogsAdminPage })));

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Public site */}
        <Route element={<Layout />}>
          <Route path="/" element={<SuspenseWrapper><HomePage /></SuspenseWrapper>} />
          <Route path="/about" element={<SuspenseWrapper><AboutPage /></SuspenseWrapper>} />
          <Route path="/products" element={<SuspenseWrapper><ProductsPage /></SuspenseWrapper>} />
          <Route path="/products/:slug" element={<SuspenseWrapper><ProductDetailPage /></SuspenseWrapper>} />
          <Route path="/announcements" element={<SuspenseWrapper><AnnouncementsPage /></SuspenseWrapper>} />
          <Route path="/announcements/:slug" element={<SuspenseWrapper><AnnouncementDetailPage /></SuspenseWrapper>} />
          <Route path="/contact" element={<SuspenseWrapper><ContactPage /></SuspenseWrapper>} />
        </Route>

        {/* Admin */}
        <Route path="/admin/login" element={<SuspenseWrapper><LoginPage /></SuspenseWrapper>} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <SuspenseWrapper><AdminLayout /></SuspenseWrapper>
            </ProtectedRoute>
          }
        >
          <Route index element={<SuspenseWrapper><DashboardPage /></SuspenseWrapper>} />
          <Route path="products" element={<SuspenseWrapper><ProductsAdminPage /></SuspenseWrapper>} />
          <Route path="products/new" element={<SuspenseWrapper><ProductEditPage /></SuspenseWrapper>} />
          <Route path="products/:id" element={<SuspenseWrapper><ProductEditPage /></SuspenseWrapper>} />
          <Route path="categories" element={<SuspenseWrapper><CategoriesAdminPage /></SuspenseWrapper>} />
          <Route path="announcements" element={<SuspenseWrapper><AnnouncementsAdminPage /></SuspenseWrapper>} />
          <Route path="hero-sliders" element={<SuspenseWrapper><HeroSlidersAdminPage /></SuspenseWrapper>} />
          <Route path="home" element={<SuspenseWrapper><HomeAdminPage /></SuspenseWrapper>} />
          <Route path="about" element={<SuspenseWrapper><AboutAdminPage /></SuspenseWrapper>} />
          <Route path="content" element={<SuspenseWrapper><ContentAdminPage /></SuspenseWrapper>} />
          <Route path="media" element={<SuspenseWrapper><MediaAdminPage /></SuspenseWrapper>} />
          <Route path="contact" element={<SuspenseWrapper><ContactAdminPage /></SuspenseWrapper>} />
          <Route path="inquiries" element={<SuspenseWrapper><InquiriesAdminPage /></SuspenseWrapper>} />
          <Route path="subscribers" element={<SuspenseWrapper><SubscribersAdminPage /></SuspenseWrapper>} />
          <Route path="settings" element={<SuspenseWrapper><SettingsAdminPage /></SuspenseWrapper>} />
          <Route path="logs" element={<SuspenseWrapper><LogsAdminPage /></SuspenseWrapper>} />
        </Route>

        <Route path="/404" element={<SuspenseWrapper><NotFoundPage /></SuspenseWrapper>} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
