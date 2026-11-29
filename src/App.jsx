import { useEffect, useState } from "react";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import ProductGrid from "./components/ProductGrid";
import ProductEditor from "./components/ProductEditor";

import {
  fetchCategories,
  searchProducts,
  createProduct,
  deleteProduct,
} from "./api/products";

import { useProducts } from "./hooks/useProducts";

function App() {
  const limit = 12;

  // Read category and page from the URL
  const [category, setCategory] = useState(
    () => new URLSearchParams(window.location.search).get("category") || "",
  );

  const [page, setPage] = useState(() =>
    Math.max(
      1,
      Number(new URLSearchParams(window.location.search).get("page")) || 1,
    ),
  );

  const [activePage, setActivePage] = useState("overview");
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const [searchResults, setSearchResults] = useState(null);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");

  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");

  const skip = (page - 1) * limit;

  // Get products using our custom hook
  const { status, data, error } = useProducts({ category, limit, skip });

  const [products, setProducts] = useState([]);

  // Update local products when API data changes
  useEffect(() => {
    if (data?.products) {
      setProducts(data.products);

      setSelectedProduct((current) => {
        if (!current) return data.products[0] ?? null;

        return (
          data.products.find((item) => item.id === current.id) ??
          data.products[0] ??
          null
        );
      });
    }
  }, [data]);

  // Load categories independently
  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const result = await fetchCategories({
          signal: controller.signal,
        });

        setCategories(result);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          setMessage("Could not load categories.");
        }
      }
    }

    loadCategories();

    return () => controller.abort();
  }, []);

  // Keep category and page synchronized with the URL
  useEffect(() => {
    const url = new URL(window.location.href);

    if (category) {
      url.searchParams.set("category", category);
    } else {
      url.searchParams.delete("category");
    }

    url.searchParams.set("page", String(page));

    window.history.replaceState(null, "", url);
  }, [category, page]);

  // Search products
  useEffect(() => {
    const query = search.trim();

    if (!query) {
      setSearchResults(null);
      return;
    }

    const controller = new AbortController();

    async function loadSearch() {
      try {
        const result = await searchProducts(query, {
          limit: 100,
          signal: controller.signal,
        });

        setSearchResults(result.products);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          setMessage("Search failed. Please try again.");
        }
      }
    }

    loadSearch();

    return () => controller.abort();
  }, [search]);

  const displayedProducts = search.trim() ? (searchResults ?? []) : products;

  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  // Add a product
  async function handleAddProduct(event) {
    event.preventDefault();

    if (!title.trim() || !price || Number(price) <= 0) {
      setMessage("Enter a product name and a valid price.");
      return;
    }

    try {
      setAdding(true);
      setMessage("");

      const newProduct = await createProduct({
        title: title.trim(),
        price: Number(price),
        category: category || "beauty",
      });

      setProducts((current) => [newProduct, ...current]);
      setSelectedProduct(newProduct);

      setTitle("");
      setPrice("");
      setShowAddForm(false);

      setMessage("Product added successfully.");
    } catch {
      setMessage("Could not add the product.");
    } finally {
      setAdding(false);
    }
  }

  // Optimistically delete a product
  async function handleDeleteProduct(id) {
    const previousProducts = products;

    setProducts((current) => current.filter((product) => product.id !== id));

    if (selectedProduct?.id === id) {
      setSelectedProduct(null);
    }

    setDeleting(true);
    setMessage("");

    try {
      await deleteProduct(id);
      setMessage("Product removed successfully.");
    } catch {
      setProducts(previousProducts);
      setMessage("Could not remove product. The product was restored.");
    } finally {
      setDeleting(false);
    }
  }

  function handleCategoryChange(event) {
    setCategory(event.target.value);
    setPage(1);
    setSearch("");
    setSelectedProduct(null);
  }

  function handleSelectProduct(product) {
    setSelectedProduct(product);
  }

  return (
    <div className="min-h-screen bg-[#F5E7E2] p-3 md:p-6">
      <div className="mx-auto flex min-h-[calc(100vh-48px)] max-w-[1600px] flex-col gap-3 md:flex-row">
        {/* SIDEBAR */}
        <Sidebar activePage={activePage} onNavigate={setActivePage} />

        {/* DASHBOARD */}
        <main className="min-w-0 flex-1 rounded-[28px] bg-[#F8FAFC] p-4 md:p-7">
          {/* TOP BAR */}
          <Topbar search={search} onSearchChange={setSearch} />

          {/* WELCOME */}
          <section className="mb-6 mt-6">
            <p className="text-xs font-medium uppercase tracking-widest text-[#A83D1D]">
              Mivora Market
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              Welcome back, Admin!
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your inventory and curate your collection.
            </p>
          </section>

          {/* DASHBOARD CONTENT */}
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
            {/* PRODUCT AREA */}
            <section className="min-w-0">
              {/* FILTERS */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-slate-800">
                  {search.trim() ? "Search results" : "Your products"}
                </h2>

                <select
                  value={category}
                  onChange={handleCategoryChange}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs outline-none focus:border-[#A83D1D]"
                  aria-label="Filter by category"
                >
                  <option value="">All categories</option>

                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {/* ADD PRODUCT */}
              <div className="mb-4">
                <button
                  type="button"
                  onClick={() => setShowAddForm((current) => !current)}
                  className="rounded-full bg-[#A83D1D] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#853016]"
                >
                  + Add new product
                </button>
              </div>

              {showAddForm && (
                <form
                  onSubmit={handleAddProduct}
                  className="mb-5 grid gap-3 rounded-2xl bg-white p-4 sm:grid-cols-[1fr_150px_auto]"
                >
                  <input
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Product name"
                    required
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#A83D1D]"
                  />

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    placeholder="Price"
                    required
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#A83D1D]"
                  />

                  <button
                    type="submit"
                    disabled={adding}
                    className="rounded-lg bg-[#29251F] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {adding ? "Saving..." : "Save"}
                  </button>
                </form>
              )}

              {message && (
                <p
                  role="status"
                  className="mb-4 rounded-xl bg-white p-3 text-xs text-slate-600"
                >
                  {message}
                </p>
              )}

              {status === "loading" && (
                <p className="py-16 text-center text-sm text-slate-500">
                  Loading your collection...
                </p>
              )}

              {status === "error" && (
                <p
                  role="alert"
                  className="py-16 text-center text-sm text-red-600"
                >
                  {error?.message || "Could not load products."}
                </p>
              )}

              {status === "success" && (
                <>
                  {search.trim() && searchResults === null ? (
                    <p className="py-16 text-center text-sm text-slate-500">
                      Searching products...
                    </p>
                  ) : (
                    <ProductGrid
                      products={displayedProducts}
                      selectedProduct={selectedProduct}
                      onSelect={handleSelectProduct}
                    />
                  )}
                </>
              )}

              {/* PAGINATION */}
              {!search.trim() && status === "success" && (
                <div className="mt-6 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() =>
                      setPage((current) => Math.max(1, current - 1))
                    }
                    className="rounded-full bg-white px-4 py-2 text-xs disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="text-xs text-slate-500">
                    Page {page} of {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() =>
                      setPage((current) => Math.min(totalPages, current + 1))
                    }
                    className="rounded-full bg-white px-4 py-2 text-xs disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </section>

            {/* RIGHT PRODUCT EDITOR */}
            <div className="xl:sticky xl:top-6">
              <ProductEditor
                product={selectedProduct}
                onDelete={handleDeleteProduct}
                deleting={deleting}
              />
            </div>
          </div>

          <footer className="mt-10 border-t border-slate-200 pt-5 text-center text-[10px] text-slate-400">
            © {new Date().getFullYear()} Mivora Market · Curated with care
          </footer>
        </main>
      </div>
    </div>
  );
}

export default App;
