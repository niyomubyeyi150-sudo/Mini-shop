function ProductEditor({ product, onDelete, deleting }) {
  if (!product) {
    return (
      <aside className="rounded-2xl bg-white p-5">
        <h2 className="text-sm font-bold uppercase tracking-wider">
          Product editor
        </h2>

        <div className="mt-6 rounded-xl bg-[#F5F2EF] px-4 py-12 text-center">
          <p className="text-sm font-semibold text-slate-700">
            Select a product
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Choose a product card to see its details here.
          </p>
        </div>
      </aside>
    );
  }

  return (
    <aside className="h-fit rounded-2xl bg-white p-5">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider">
          Product editor
        </h2>

        <span className="text-xs text-[#A83D1D]">↗</span>
      </div>

      <div className="flex h-64 items-center justify-center overflow-hidden rounded-xl bg-[#F1EFEC] p-5">
        <img
          src={product.thumbnail}
          alt={product.title}
          className="h-full w-full object-contain"
        />
      </div>

      <p className="mt-5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
        {product.category}
      </p>

      <h3 className="mt-2 text-lg font-bold text-slate-900">{product.title}</h3>

      <div className="mt-3 flex items-center gap-3">
        <p className="text-xl font-bold text-[#A83D1D]">
          ${Number(product.price).toFixed(2)}
        </p>

        {product.discountPercentage > 0 && (
          <span className="text-xs text-slate-400">
            {product.discountPercentage.toFixed(1)}% discount
          </span>
        )}
      </div>

      <div className="my-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#F8F6F4] p-3">
          <p className="text-[10px] uppercase text-slate-400">Stock</p>
          <p className="mt-1 text-sm font-bold">{product.stock ?? "—"}</p>
        </div>

        <div className="rounded-xl bg-[#F8F6F4] p-3">
          <p className="text-[10px] uppercase text-slate-400">Rating</p>
          <p className="mt-1 text-sm font-bold">
            ★ {product.rating?.toFixed(1) ?? "—"}
          </p>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-4">
        <h4 className="text-xs font-bold uppercase tracking-wider">
          Description
        </h4>

        <p className="mt-2 text-xs leading-6 text-slate-500">
          {product.description || "No description available."}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onDelete(product.id)}
        disabled={deleting}
        className="mt-6 w-full rounded-xl border border-red-200 px-4 py-3 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
      >
        {deleting ? "Removing product..." : "Remove product"}
      </button>
    </aside>
  );
}

export default ProductEditor;
