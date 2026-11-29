import ProductCard from "./ProductCard";

function ProductGrid({ products, selectedProduct, onSelect }) {
  if (!products.length) {
    return (
      <div className="rounded-2xl bg-white px-5 py-16 text-center">
        <p className="text-sm font-semibold text-slate-700">
          No products found
        </p>
        <p className="mt-2 text-xs text-slate-400">
          Try another search or choose a different category.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isSelected={selectedProduct?.id === product.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

export default ProductGrid;
