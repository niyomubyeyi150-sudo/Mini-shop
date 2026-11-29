function ProductCard({ product, isSelected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(product)}
      aria-pressed={isSelected}
      className={`min-w-0 overflow-hidden rounded-2xl border bg-white p-3 text-left transition hover:-translate-y-1 hover:shadow-md ${
        isSelected
          ? "border-[#B64B2B] ring-2 ring-[#F5D8CC]"
          : "border-transparent"
      }`}
    >
      <div className="relative flex h-52 items-center justify-center overflow-hidden rounded-xl bg-[#F1EFEC] p-4">
        <img
          src={product.thumbnail}
          alt={product.title}
          className="h-full w-full object-contain"
        />

        {product.discountPercentage > 0 && (
          <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-1 text-[9px] font-bold uppercase text-[#A83D1D]">
            Sale
          </span>
        )}
      </div>

      <div className="pt-3">
        <p className="truncate text-[10px] font-medium uppercase tracking-wider text-slate-400">
          {product.category}
        </p>

        <div className="mt-1 flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 min-h-9 text-xs font-bold text-slate-800">
            {product.title}
          </h3>

          <span className="shrink-0 text-[10px] font-semibold text-[#A83D1D]">
            ★ {product.rating?.toFixed(1) ?? "—"}
          </span>
        </div>

        <div className="mt-3 flex items-end justify-between gap-2">
          <p className="text-sm font-bold text-slate-900">
            ${Number(product.price).toFixed(2)}
          </p>

          <p
            className={`text-[10px] font-medium ${
              product.stock > 0 ? "text-slate-500" : "text-red-600"
            }`}
          >
            {product.stock > 0 ? `${product.stock} in stock` : "Sold out"}
          </p>
        </div>
      </div>
    </button>
  );
}

export default ProductCard;
