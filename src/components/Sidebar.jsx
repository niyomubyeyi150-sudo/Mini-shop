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
    <div className="flex w-full flex-row items-center justify-around gap-1 rounded-2xl border border-[#EEE8E3] bg-white p-2 shadow-lg md:h-full md:min-h-0 md:flex-col md:justify-start md:gap-3 md:rounded-2xl md:px-2 md:py-6 md:shadow-sm">
      {/* Logo */}
      <button
        type="button"
        onClick={() => onNavigate("overview")}
        aria-label="Mivora Market home"
        className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#A83D1D] text-xl font-bold text-white md:flex"
      >
        M
      </button>

      {/* Navigation */}
      <nav
        aria-label="Main navigation"
        className="flex w-full items-center justify-around gap-1 md:mt-8 md:flex-col md:justify-start md:gap-3"
      >
        {navigation.map((item) => {
          const isActive = activePage === item.id;

          return (
            <button
              key={item.id}
              type="button"
              title={item.label}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              onClick={() => onNavigate(item.id)}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 transition md:h-12 md:w-12 md:flex-none md:gap-0 md:px-0 ${
                isActive
                  ? "bg-[#FCE9E2] text-[#A83D1D]"
                  : "text-slate-500 hover:bg-[#F7F4F2]"
              }`}
            >
              <span className="text-lg leading-none">
                {item.symbol}
              </span>

              <span className="text-[9px] font-medium md:hidden">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Desktop profile mark */}
      <div className="hidden flex-1 md:block" />

      <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-[#F7E8E2] text-sm font-semibold text-[#A83D1D] md:flex">
        M
      </div>
    </div>
  );
}

export default Sidebar;