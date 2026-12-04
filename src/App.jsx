import { useState } from "react";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";

import OverviewPage from "./pages/OverviewPage";
import ProductsPage from "./pages/ProductsPage";
import CategoriesPage from "./pages/CategoriesPage";
import CustomersPage from "./pages/CustomersPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import SettingsPage from "./pages/SettingsPage";

export default function App() {
  const [activePage, setActivePage] = useState("overview");
  const [search, setSearch] = useState("");

  function handleNavigate(page) {
    setActivePage(page);
    setSearch("");
  }

  function handleBrowseCategory(category) {
    const url = new URL(window.location.href);

    url.searchParams.set("category", category);
    url.searchParams.delete("page");

    window.history.replaceState({}, "", url);
    setActivePage("products");
  }

  function renderPage() {
    switch (activePage) {
      case "overview":
        return <OverviewPage />;

      case "products":
        return <ProductsPage search={search} />;

      case "categories":
        return (
          <CategoriesPage onBrowseCategory={handleBrowseCategory} />
        );

      case "customers":
        return <CustomersPage search={search} />;

      case "analytics":
        return <AnalyticsPage />;

      case "settings":
        return <SettingsPage />;

      default:
        return <OverviewPage />;
    }
  }

  return (
    <div className="h-dvh overflow-hidden bg-[#F5F2EF]">
      {/* Desktop sidebar and mobile bottom navigation */}
      <aside className="fixed inset-x-0 bottom-0 z-30 p-2 md:inset-y-0 md:left-0 md:right-auto md:w-[76px] md:p-3">
        <Sidebar
          activePage={activePage}
          onNavigate={handleNavigate}
        />
      </aside>

      {/* Independently scrollable main area */}
      <div className="flex h-full min-w-0 flex-col overflow-y-auto px-3 pb-24 pt-3 sm:px-5 sm:pt-5 md:ml-[76px] md:px-6 md:pb-5 md:pt-6">
        <Topbar
          search={search}
          onSearchChange={setSearch}
        />

        <main className="mt-5 min-w-0 flex-1 sm:mt-6">
          {renderPage()}
        </main>

        <footer className="mt-8 border-t border-[#E8DED7] py-5">
          <p className="text-center text-[10px] text-slate-400">
            © {new Date().getFullYear()} Mivora Market. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}