
import { useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";

import { useProducts } from "../hooks/useProducts";

const COLORS = [
  "#A83D1D",
  "#C66A49",
  "#D99578",
  "#E8B9A5",
  "#B77C62",
  "#8C5947",
];

const money = (value) =>
  `$${Number(value || 0).toFixed(2)}`;

export default function AnalyticsPage() {
  const { status, data, error } = useProducts({
    limit: 0,
    skip: 0,
  });

  const products = data?.products || [];

  const analytics = useMemo(() => {
    const categories = {};

    products.forEach((product) => {
      const category = product.category || "Other";

      if (!categories[category]) {
        categories[category] = {
          category,
          products: 0,
          stock: 0,
          totalPrice: 0,
          ratings: [],
        };
      }

      categories[category].products += 1;
      categories[category].stock += product.stock || 0;
      categories[category].totalPrice += product.price || 0;
      categories[category].ratings.push(product.rating || 0);
    });

    const categoryData = Object.values(categories).map((item) => ({
      ...item,
      averagePrice:
        item.products > 0
          ? Number((item.totalPrice / item.products).toFixed(2))
          : 0,
    }));

    const stockData = [
      {
        name: "High stock",
        value: products.filter((p) => p.stock >= 100).length,
      },
      {
        name: "Medium stock",
        value: products.filter(
          (p) => p.stock >= 20 && p.stock < 100,
        ).length,
      },
      {
        name: "Low stock",
        value: products.filter(
          (p) => p.stock > 0 && p.stock < 20,
        ).length,
      },
      {
        name: "Out of stock",
        value: products.filter((p) => p.stock === 0).length,
      },
    ];

    const ratingData = [
      { name: "Below 2", value: products.filter((p) => p.rating < 2).length },
      { name: "2–3", value: products.filter((p) => p.rating >= 2 && p.rating < 3).length },
      { name: "3–4", value: products.filter((p) => p.rating >= 3 && p.rating < 4).length },
      { name: "4–5", value: products.filter((p) => p.rating >= 4).length },
    ];

    const topProducts = [...products]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 5);

    return {
      categoryData,
      stockData,
      ratingData,
      topProducts,
      totalStock: products.reduce(
        (total, product) => total + (product.stock || 0),
        0,
      ),
      averagePrice:
        products.length > 0
          ? products.reduce((total, p) => total + p.price, 0) /
            products.length
          : 0,
    };
  }, [products]);

  if (status === "loading") {
    return (
      <div className="rounded-2xl bg-white p-10 text-center text-[#77716D]">
        Loading analytics...
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="rounded-2xl bg-white p-10 text-center text-red-600">
        {error?.message || "Unable to load analytics."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#A83D1D]">
          Store performance
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#292522]">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-[#817A75]">
          Detailed insights into your product catalog and inventory.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: "Total products",
            value: products.length,
          },
          {
            label: "Total categories",
            value: analytics.categoryData.length,
          },
          {
            label: "Total inventory",
            value: analytics.totalStock.toLocaleString(),
          },
          {
            label: "Average price",
            value: money(analytics.averagePrice),
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-[#EEE8E3] bg-white p-4 sm:p-5"
          >
            <p className="text-xs text-[#817A75]">{item.label}</p>
            <p className="mt-2 text-xl font-bold text-[#292522] sm:text-2xl">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Category and inventory charts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#EEE8E3] bg-white p-4 sm:p-5">
          <h2 className="font-semibold text-[#292522]">
            Products by category
          </h2>
          <p className="mt-1 text-xs text-[#817A75]">
            Number of products in each category
          </p>

          <div className="mt-5 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.categoryData}
                margin={{ left: 0, right: 10, bottom: 45 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="category"
                  angle={-30}
                  textAnchor="end"
                  interval={0}
                  tick={{ fontSize: 10 }}
                />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="products"
                  name="Products"
                  fill="#A83D1D"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-[#EEE8E3] bg-white p-4 sm:p-5">
          <h2 className="font-semibold text-[#292522]">
            Inventory distribution
          </h2>
          <p className="mt-1 text-xs text-[#817A75]">
            Products grouped by available stock
          </p>

          <div className="mt-5 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.stockData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={3}
                >
                  {analytics.stockData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Ratings and prices */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#EEE8E3] bg-white p-4 sm:p-5">
          <h2 className="font-semibold text-[#292522]">
            Product rating distribution
          </h2>
          <p className="mt-1 text-xs text-[#817A75]">
            Number of products in each rating range
          </p>

          <div className="mt-5 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.ratingData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="value"
                  name="Products"
                  fill="#C66A49"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-[#EEE8E3] bg-white p-4 sm:p-5">
          <h2 className="font-semibold text-[#292522]">
            Average price by category
          </h2>
          <p className="mt-1 text-xs text-[#817A75]">
            Average listed product price in each category
          </p>

          <div className="mt-5 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.categoryData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 10 }}
                  angle={-25}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis />
                <Tooltip formatter={(value) => money(value)} />
                <Line
                  type="monotone"
                  dataKey="averagePrice"
                  name="Average price"
                  stroke="#A83D1D"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Top-rated products */}
      <section className="rounded-2xl border border-[#EEE8E3] bg-white p-4 sm:p-5">
        <h2 className="font-semibold text-[#292522]">
          Top-rated products
        </h2>
        <p className="mt-1 text-xs text-[#817A75]">
          Products with the highest customer ratings in the sample catalog
        </p>

        <div className="mt-4 divide-y divide-[#F1EFEC]">
          {analytics.topProducts.map((product) => (
            <div
              key={product.id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  className="h-11 w-11 rounded-xl bg-[#F5F2EF] object-contain"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#292522]">
                    {product.title}
                  </p>
                  <p className="text-xs text-[#817A75]">
                    {product.category}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold text-[#A83D1D]">
                  ★ {Number(product.rating || 0).toFixed(1)}
                </p>
                <p className="text-xs text-[#817A75]">
                  {money(product.price)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="text-xs text-[#817A75]">
        These statistics describe the DummyJSON sample product catalog.
        They are not actual store sales, revenue, or customer activity.
      </p>
    </div>
  );
}
