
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

const money = (value) => `$${Number(value || 0).toFixed(2)}`;

const chartCard =
  "min-w-0 overflow-hidden rounded-2xl border border-[#EEE8E3] bg-white p-3 shadow-sm sm:p-5";

const chartTick = {
  fontSize: 10,
  fill: "#57534E",
};

const legendStyle = {
  fontSize: "11px",
  lineHeight: "22px",
  width: "100%",
  paddingTop: "10px",
};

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
          totalPrice: 0,
        };
      }

      categories[category].products += 1;
      categories[category].totalPrice += Number(product.price || 0);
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
          (p) => p.stock >= 20 && p.stock < 100
        ).length,
      },
      {
        name: "Low stock",
        value: products.filter(
          (p) => p.stock > 0 && p.stock < 20
        ).length,
      },
      {
        name: "Out of stock",
        value: products.filter((p) => p.stock === 0).length,
      },
    ];

    const ratingData = [
      {
        name: "Below 2",
        value: products.filter((p) => p.rating < 2).length,
      },
      {
        name: "2–3",
        value: products.filter(
          (p) => p.rating >= 2 && p.rating < 3
        ).length,
      },
      {
        name: "3–4",
        value: products.filter(
          (p) => p.rating >= 3 && p.rating < 4
        ).length,
      },
      {
        name: "4–5",
        value: products.filter((p) => p.rating >= 4).length,
      },
    ];

    return {
      categoryData,
      stockData,
      ratingData,

      topProducts: [...products]
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 5),

      totalStock: products.reduce(
        (total, product) => total + (product.stock || 0),
        0
      ),

      averagePrice:
        products.length > 0
          ? products.reduce(
              (total, p) => total + Number(p.price || 0),
              0
            ) / products.length
          : 0,
    };
  }, [products]);

  if (status === "loading") {
    return (
      <div className="rounded-2xl bg-white p-10 text-center text-sm text-[#77716D]">
        Loading analytics...
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="rounded-2xl bg-white p-10 text-center text-sm text-red-600">
        {error?.message || "Unable to load analytics."}
      </div>
    );
  }

  const categoryChartData = [...analytics.categoryData]
    .sort((a, b) => b.products - a.products)
    .slice(0, 8);

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-7">

      {/* Header */}
      <section className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A83D1D]">
          Store performance
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#292522] sm:text-3xl">
          Analytics
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#817A75]">
          Explore product distribution, inventory levels and
          product ratings across your catalog.
        </p>
      </section>

      {/* Summary cards */}
      <section className="grid min-w-0 grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Total products", value: products.length },
          { label: "Categories", value: analytics.categoryData.length },
          {
            label: "Total inventory",
            value: analytics.totalStock.toLocaleString(),
          },
          {
            label: "Average price",
            value: money(analytics.averagePrice),
          },
        ].map((item) => (
          <article
            key={item.label}
            className="min-w-0 rounded-2xl border border-[#EEE8E3] bg-white p-3 shadow-sm sm:p-5"
          >
            <p className="text-xs leading-5 text-[#817A75]">
              {item.label}
            </p>

            <p className="mt-2 break-words text-xl font-bold text-[#292522] sm:text-2xl">
              {item.value}
            </p>
          </article>
        ))}
      </section>

      {/* Category and stock charts */}
      <section className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2 sm:gap-5">

        {/* Products by category */}
        <article className={chartCard}>
          <h2 className="text-sm font-bold text-[#292522] sm:text-base">
            Products by category
          </h2>

          <p className="mt-1 text-xs text-[#817A75]">
            Top eight categories by product count
          </p>

          <div
            className="mt-5 w-full min-w-0"
            style={{
              height: Math.max(280, categoryChartData.length * 44),
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryChartData}
                layout="vertical"
                margin={{ top: 5, right: 15, left: 5, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#EEE8E3"
                />

                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={chartTick}
                />

                <YAxis
                  type="category"
                  dataKey="category"
                  width={120}
                  tick={chartTick}
                  interval={0}
                  tickFormatter={(value) =>
                    value.replaceAll("-", " ")
                  }
                />

                <Tooltip />

                <Bar
                  dataKey="products"
                  name="Products"
                  fill="#A83D1D"
                  radius={[0, 5, 5, 0]}
                  barSize={19}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Inventory distribution */}
        <article className={chartCard}>
          <h2 className="text-sm font-bold text-[#292522] sm:text-base">
            Inventory distribution
          </h2>

          <p className="mt-1 text-xs text-[#817A75]">
            Products grouped by available stock
          </p>

          <div className="mt-4 h-[300px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.stockData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="42%"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={3}
                >
                  {analytics.stockData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index]}
                    />
                  ))}
                </Pie>

                <Tooltip />

                <Legend
                  verticalAlign="bottom"
                  align="center"
                  iconType="circle"
                  wrapperStyle={legendStyle}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      {/* Rating and price charts */}
      <section className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2 sm:gap-5">

        {/* Product rating distribution */}
        <article className={chartCard}>
          <h2 className="text-sm font-bold text-[#292522] sm:text-base">
            Product rating distribution
          </h2>

          <p className="mt-1 text-xs text-[#817A75]">
            Number of products in each rating range
          </p>

          <div className="mt-5 h-[260px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.ratingData}
                layout="vertical"
                margin={{ top: 5, right: 15, left: 5, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#EEE8E3"
                />

                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={chartTick}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={85}
                  tick={chartTick}
                  interval={0}
                />

                <Tooltip />

                <Bar
                  dataKey="value"
                  name="Products"
                  fill="#C66A49"
                  radius={[0, 5, 5, 0]}
                  barSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Average price by category */}
        <article className={chartCard}>
          <h2 className="text-sm font-bold text-[#292522] sm:text-base">
            Average price by category
          </h2>

          <p className="mt-1 text-xs text-[#817A75]">
            Average listed price in each category
          </p>

          <div
            className="mt-5 w-full min-w-0"
            style={{
              height: Math.max(280, categoryChartData.length * 44),
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryChartData}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 5, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#EEE8E3"
                />

                <XAxis
                  type="number"
                  tick={chartTick}
                />

                <YAxis
                  type="category"
                  dataKey="category"
                  width={120}
                  tick={chartTick}
                  interval={0}
                  tickFormatter={(value) =>
                    value.replaceAll("-", " ")
                  }
                />

                <Tooltip
                  formatter={(value) => money(value)}
                />

                <Bar
                  dataKey="averagePrice"
                  name="Average price"
                  fill="#A83D1D"
                  radius={[0, 5, 5, 0]}
                  barSize={19}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      {/* Top-rated products */}
      <section className={chartCard}>
        <h2 className="text-sm font-bold text-[#292522] sm:text-base">
          Top-rated products
        </h2>

        <p className="mt-1 text-xs text-[#817A75]">
          Highest-rated products in the sample catalog
        </p>

        <div className="mt-4 divide-y divide-[#F1EFEC]">
          {analytics.topProducts.map((product) => (
            <div
              key={product.id}
              className="flex min-w-0 items-center justify-between gap-3 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  loading="lazy"
                  className="h-10 w-10 shrink-0 rounded-xl bg-[#F5F2EF] object-contain sm:h-12 sm:w-12"
                />

                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#292522] sm:text-sm">
                    {product.title}
                  </p>

                  <p className="mt-1 truncate text-[10px] text-[#817A75] sm:text-xs">
                    {product.category}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-xs font-semibold text-[#A83D1D] sm:text-sm">
                  ★ {Number(product.rating || 0).toFixed(1)}
                </p>

                <p className="mt-1 text-[10px] text-[#817A75] sm:text-xs">
                  {money(product.price)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="text-xs leading-5 text-[#817A75]">
        These statistics describe the DummyJSON sample product catalog.
        They are not actual store sales, revenue, or customer activity.
      </p>
    </div>
  );
}
