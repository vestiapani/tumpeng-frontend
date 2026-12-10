import { useApp } from "./context/AppContext";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import AuthWaModal from "./components/overlays/AuthWaModal";
import CartDrawer from "./components/overlays/CartDrawer";
import OrderSuccessModal from "./components/overlays/OrderSuccessModal";
import ReviewModal from "./components/overlays/ReviewModal";
import MobileCartBar from "./components/ui/MobileCartBar";
import Toast from "./components/ui/Toast";

import HomePage from "./pages/HomePage";
import MenuPage from "./pages/MenuPage";
import SchedulePage from "./pages/SchedulePage";
import OrdersPage from "./pages/OrdersPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";

export default function App() {
  const { currentPage } = useApp();

  if (currentPage === "admin") {
    return (
      <div className="min-h-screen bg-[#F9F7F2] text-[#1F2421]">
        <AdminDashboardPage />
        <Toast />
      </div>
    );
  }

  const renderActivePage = () => {
    switch (currentPage) {
      case "menu":
        return <MenuPage />;
      case "schedule":
        return <SchedulePage />;
      case "orders":
        return <OrdersPage />;
      case "home":
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F2] text-[#1F2421]">
      <Navbar />
      <main className="flex-1">{renderActivePage()}</main>
      <Footer />

      <AuthWaModal />
      <CartDrawer />
      <OrderSuccessModal />
      <ReviewModal />
      <MobileCartBar />
      <Toast />
    </div>
  );
}
