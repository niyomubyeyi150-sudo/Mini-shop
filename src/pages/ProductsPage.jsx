
import { useEffect, useState } from "react";
import axios from "axios";

import ProductGrid from "../components/ProductGrid";
import ProductEditor from "../components/ProductEditor";
import { useProducts } from "../hooks/useProducts";

import {
  searchProducts,
  createProduct,
  deleteProduct,
} from "../api/products";

export default function ProductsPage({ search = "" }) {
  const [category, setCategory] = useState(
    () => new URLSearchParams(window.location.search).get("category") || ""
  );

  const [page, setPage] = useState(() => {
    const value = Number(
      new URLSearchParams(window.location.search).get("page")
    );

    return Number.isInteger(value) && value > 0 ? value : 1;
  });

  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [searchResults, setSearchResults] = useState(null);
  const [searchStatus, setSearchStatus] = useState("idle");

  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const limit = 12;
  const skip = (page - 1) * limit;

  const {
    status,
    data,
    error,
    categories,
  } = useProducts({ category, limit, skip });

  // Update products when API data changes.
  useEffect(() => {
    if (data?.products) {
      setProducts(data.products);

      setSelectedProduct((current) =>
        current
          ? data.products.find((item) => item.id === current.id) || null
          : null
      );
    }
  }, [data]);

  // Keep URL synchronized with category and page.
  useEffect(() => {
    const url = new URL(window.location.href);

    if (category) {
      url.searchParams.set("category", category);
    } else {
      url.searchParams.delete("category");
    }

    if (page > 1) {
      url.searchParams.set("page", String(page));
    } else {
      url.searchParams.delete("page");
    }

    window.history.replaceState({}, "", url);
  }, [category, page]);

  // Search products.
  useEffect(() => {
    if (!search.trim()) {
      setSearchResults(null);
      setSearchStatus("idle");
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setSearchStatus("loading");

      try {
        const result = await searchProducts(search.trim(), {
          limit: 100,
          signal: controller.signal,
        });

        setSearchResults(result.products || []);
        setSearchStatus("success");
      } catch (err) {
        if (
          !axios.isCancel(err) &&
          err.code !== "ERR_CANCELED"
        ) {
          setSearchStatus("error");
        }
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  // Add product.
  async function handleAddProduct(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const newProduct = {
      title: formData.get("title")?.trim(),
      description: formData.get("description")?.trim(),
      price: Number(formData.get("price")),
      category: formData.get("category"),
    };

    if (
      !newProduct.title ||
      !newProduct.description ||
      !newProduct.category ||
      !Number.isFinite(newProduct.price) ||
      newProduct.price <= 0
    ) {
      setMessage("Please enter valid product details.");
      return;
    }

    setIsSaving(true);
    setMessage("");

    try {
      const createdProduct = await createProduct(newProduct);

      setProducts((current) => [
        createdProduct,
        ...current,
      ]);

      setSelectedProduct(createdProduct);
      form.reset();

      setMessage("Product added successfully.");
    } catch {
      setMessage("Could not add product.");
    } finally {
      setIsSaving(false);
    }
  }

  // Optimistic delete with rollback.
  async function handleDeleteProduct(id) {
    const previousProducts = products;

    setProducts((current) =>
      current.filter((item) => item.id !== id)
    );

    setSelectedProduct(null);
    setDeleting(true);
    setMessage("");

    try {
      await deleteProduct(id);
      setMessage("Product deleted successfully.");
    } catch {
      setProducts(previousProducts);
      setMessage("Delete failed. Product restored.");
    } finally {
      setDeleting(false);
    }
  }

  function handleCategoryChange(value) {
    setCategory(value);
    setPage(1);
    setSelectedProduct(null);
  }

  const displayedProducts =
    searchResults !== null ? searchResults : products;

  const loading =
    status === "loading" ||
    (search.trim() && searchStatus === "loading");

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A83D1D]">
            Mivora Market
          </p>

          <h1 className="mt-2 text-2xl font-bold text-slate-800">
            Product Collection
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage and explore your store inventory.
          </p>
        </div>

        <p className="text-sm text-slate-500">
          {data?.total ?? 0} products
        </p>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-slate-700">
          Browse products
        </h2>

        <select
          value={category}
          onChange={(event) =>
            handleCategoryChange(event.target.value)
          }
          className="rounded-xl border border-[#E5DDD7] bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-[#A83D1D]"
        >
          <option value="">All categories</option>

          {categories.map((item) => (
            <option key={item} value={item}>
              {item.replaceAll("-", " ")}
            </option>
          ))}
        </select>
      </div>

      {/* Add product */}
      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-bold text-slate-800">
          Add a new product
        </h2>

        <form
          onSubmit={handleAddProduct}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          <input
            name="title"
            required
            placeholder="Product name"
            className="rounded-xl border border-[#E5DDD7] px-4 py-3 text-sm outline-none focus:border-[#A83D1D]"
          />

          <input
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            required
            placeholder="Product price"
            className="rounded-xl border border-[#E5DDD7] px-4 py-3 text-sm outline-none focus:border-[#A83D1D]"
          />

          <select
            name="category"
            required
            defaultValue=""
            className="rounded-xl border border-[#E5DDD7] bg-white px-4 py-3 text-sm outline-none focus:border-[#A83D1D]"
          >
            <option value="" disabled>
              Select category
            </option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item.replaceAll("-", " ")}
              </option>
            ))}
          </select>

          <input
            name="description"
            required
            placeholder="Product description"
            className="rounded-xl border border-[#E5DDD7] px-4 py-3 text-sm outline-none focus:border-[#A83D1D]"
          />

          <button
            type="submit"
            disabled={isSaving}
            className="rounded-xl bg-[#A83D1D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#873016] disabled:opacity-50 sm:col-span-2"
          >
            {isSaving ? "Adding..." : "+ Add product"}
          </button>
        </form>
      </section>

      {/* Feedback */}
      {message && (
        <p className="rounded-xl bg-[#FCE9E2] px-4 py-3 text-sm text-[#A83D1D]">
          {message}
        </p>
      )}

      {/* Products and editor */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">

        <section className="min-w-0">
          {loading ? (
            <div className="rounded-2xl bg-white py-16 text-center text-sm text-slate-500">
              Loading products...
            </div>
          ) : status === "error" && searchResults === null ? (
            <div className="rounded-2xl bg-white p-8 text-center">
              <p className="font-semibold text-red-600">
                Unable to load products.
              </p>

              <p className="mt-2 text-sm text-slate-500">
                {error?.message || "Please check your connection."}
              </p>
            </div>
          ) : searchStatus === "error" ? (
            <div className="rounded-2xl bg-white p-8 text-center text-sm text-red-600">
              Search failed. Please try again.
            </div>
          ) : (
            <ProductGrid
              products={displayedProducts}
              selectedProduct={selectedProduct}
              onSelect={setSelectedProduct}
            />
          )}

          {/* Pagination */}
          {!search.trim() && data?.total > limit && (
            <div className="mt-6 flex items-center justify-center gap-4">
              <button
                disabled={page === 1 || status === "loading"}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-xl border border-[#E5DDD7] bg-white px-4 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-slate-500">
                Page {page} of {Math.ceil(data.total / limit)}
              </span>

              <button
                disabled={
                  page >= Math.ceil(data.total / limit) ||
                  status === "loading"
                }
                onClick={() => setPage((current) => current + 1)}
                className="rounded-xl border border-[#E5DDD7] bg-white px-4 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </section>

        {/* Product editor */}
        <div className="min-w-0">
          <ProductEditor
            product={selectedProduct}
            onDelete={handleDeleteProduct}
            deleting={deleting}
          />
        </div>
      </div>
    </div>
  );
}
