import { Menu } from "lucide-react";
import { useLocation } from "react-router-dom";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/invoices": "Invoices",
  "/invoices/new": "New Invoice",
  "/clients": "Clients",
};

const Topbar = ({ onMenuClick }) => {
  const { pathname } = useLocation();

  const title =
    pageTitles[pathname] ||
    (pathname.startsWith("/invoices/") ? "Invoice Detail" : "Paymint");

  return (
    <header className="h-16 border-b border-gray-100 bg-white flex items-center px-4 md:px-6 shrink-0">
      <button
        onClick={onMenuClick}
        className="lg:hidden mr-3 text-gray-500 hover:text-gray-700 transition-colors"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>
      <h1 className="text-sm font-medium text-gray-900">{title}</h1>
    </header>
  );
};

export default Topbar;
