function Topbar({ search, onSearchChange }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-full bg-[#F8E9E5] px-5 py-3">
      {/* Search */}
      <div className="flex min-w-[180px] flex-1 items-center gap-3 rounded-full bg-white px-4 py-3 md:max-w-[360px]">
        <span className="text-sm text-slate-400">⌕</span>

        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search curated products..."
          aria-label="Search products"
          className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
        />
      </div>

      {/* Actions and profile */}
      <div className="ml-auto flex items-center gap-4">
        <button
          type="button"
          aria-label="Notifications"
          className="text-sm text-slate-600 hover:text-[#A83D1D]"
        >
          ♧
        </button>

        <button
          type="button"
          aria-label="Toggle appearance"
          className="text-sm text-slate-600 hover:text-[#A83D1D]"
        >
          ☾
        </button>

        <div className="flex items-center gap-2">
          <div className="hidden text-right sm:block">
            <p className="text-xs font-semibold text-slate-800">Mivora Admin</p>
            <p className="text-[9px] uppercase tracking-wider text-slate-500">
              Store manager
            </p>
          </div>

          <div
            aria-label="Admin profile"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D9B8A7] text-xs font-bold text-[#633B2B]"
          >
            MA
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
