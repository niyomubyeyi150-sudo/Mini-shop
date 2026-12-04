
import { useMemo } from "react";
import { useProducts } from "../hooks/useProducts";

export default function CategoriesPage({ onBrowseCategory }) {
  const {
    status,
    data,
    categories,
    error,
  } = useProducts({ limit: 0, skip: 0 });

  const categoryCounts = useMemo(() => {
    const counts = {};

    (data?.products || []).forEach((product) => {
      counts[product.category] =
        (counts[product.category] || 0) + 1;
    });

    return counts;
  }, [data]);

  if (status === "loading") {
    return (
      <div className="rounded-2xl bg-white p-12 text-center text-sm text-slate-500">
        Loading categories...
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="rounded-2xl bg-white p-8 text-center text-red-600">
        {error?.message || "Could not load categories."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A83D1D]">
          Mivora Market
        </p>

        <h1 className="mt-2 text-2xl font-bold text-slate-800 sm:text-3xl">
          Product Categories
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Explore the different collections available in your store.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category, index) => {
          const count = categoryCounts[category] || 0;

          return (
            <article
              key={category}
              className="rounded-2xl border border-[#EEE8E3] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FCE9E2] text-lg font-bold text-[#A83D1D]">
                  {category.charAt(0).toUpperCase()}
                </span>

                <span className="text-xs text-slate-400">
                  Collection {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              <h2 className="mt-5 text-base font-bold capitalize text-slate-800">
                {category.replaceAll("-", " ")}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {count} {count === 1 ? "product" : "products"}
              </p>

              <button
                type="button"
                onClick={() => onBrowseCategory(category)}
                className="mt-5 w-full rounded-xl border border-[#EAD7CE] px-4 py-3 text-xs font-semibold text-[#A83D1D] transition hover:bg-[#FCE9E2]"
              >
                Browse collection →
              </button>
            </article>
          );
        })}
      </div>

      <p className="text-xs text-slate-400">
        Showing {categories.length} categories from the product catalog.
      </p>
    </div>
  );
}
