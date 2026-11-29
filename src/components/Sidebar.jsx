const navigation = [
  { id: "overview", symbol: "▦", label: "Overview" },
  { id: "products", symbol: "▣", label: "Products" },
  { id: "categories", symbol: "♧", label: "Categories" },
  { id: "customers", symbol: "♙", label: "Customers" },
  { id: "analytics", symbol: "⌁", label: "Analytics" },
  { id: "settings", symbol: "⚙", label: "Settings" },
];

function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="flex w-full shrink-0 flex-row items-center justify-between rounded-2xl bg-white p-3 shadow-sm md:min-h-[calc(100vh-48px)] md:w-[76px] md:flex-col md:justify-start md:py-6">
      {/* Shop logo */}
      <button
        type="button"
        onClick={() => onNavigate("overview")}
        aria-label="Mivora Market home"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#A83D1D] text-xl font-bold text-white"
      >
        M
      </button>

      {/* Navigation */}
      <nav
        aria-label="Main navigation"
        className="flex items-center gap-1 md:mt-10 md:w-full md:flex-col md:gap-3"
      >
        {navigation.map((item) => (
          <button
            key={item.id}
            type="button"
            title={item.label}
            aria-label={item.label}
            aria-current={activePage === item.id ? "page" : undefined}
            onClick={() => onNavigate(item.id)}
            className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg transition ${
              activePage === item.id
                ? "bg-[#FCE9E2] text-[#A83D1D]"
                : "text-slate-500 hover:bg-[#F7F4F2]"
            }`}
          >
            {item.symbol}
          </button>
        ))}
      </nav>

      {/* Bottom space / brand mark */}
      <div className="hidden flex-1 md:block" />

      <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-[#F7E8E2] text-sm font-semibold text-[#A83D1D] md:flex">
        M
      </div>
    </aside>
  );
}

export default Sidebar;
