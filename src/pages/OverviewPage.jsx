
import { useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Legend,
} from "recharts";

import { useProducts } from "../hooks/useProducts";

const CHART_COLORS = [
  "#A83D1D",
  "#C66A49",
  "#D99578",
  "#E8B9A5",
  "#B77C62",
  "#8C5947",
];

export default function OverviewPage() {
  const { status, data, error, categories } = useProducts({
    limit: 0,
    skip: 0,
  });

  const products = data?.products || [];

  const statistics = useMemo(() => {
    if (!products.length) {
      return {
        averagePrice: 0,
        averageRating: 0,
        totalStock: 0,
        categoryCounts: [],
        stockLevels: [],
        ratingLevels: [],
        featuredProducts: [],
      };
    }

    const totalPrice = products.reduce(
      (sum, product) => sum + Number(product.price || 0),
      0
    );

    const totalRating = products.reduce(
      (sum, product) => sum + Number(product.rating || 0),
      0
    );

    const totalStock = products.reduce(
      (sum, product) => sum + Number(product.stock || 0),
      0
    );

    const categoryMap = {};

    const stockMap = {
      "High stock": 0,
      "Medium stock": 0,
      "Low stock": 0,
      "Out of stock": 0,
    };

    const ratingMap = {
      "4.0 - 5.0": 0,
      "3.0 - 3.9": 0,
      "2.0 - 2.9": 0,
      "Below 2.0": 0,
    };

    products.forEach((product) => {
      const category = product.category;
      const stock = Number(product.stock || 0);
      const rating = Number(product.rating || 0);

      categoryMap[category] = (categoryMap[category] || 0) + 1;

      if (stock === 0) {
        stockMap["Out of stock"]++;
      } else if (stock < 20) {
        stockMap["Low stock"]++;
      } else if (stock < 100) {
        stockMap["Medium stock"]++;
      } else {
        stockMap["High stock"]++;
      }

      if (rating >= 4) {
        ratingMap["4.0 - 5.0"]++;
      } else if (rating >= 3) {
        ratingMap["3.0 - 3.9"]++;
      } else if (rating >= 2) {
        ratingMap["2.0 - 2.9"]++;
      } else {
        ratingMap["Below 2.0"]++;
      }
    });

    return {
      averagePrice: totalPrice / products.length,
      averageRating: totalRating / products.length,
      totalStock,

      categoryCounts: Object.entries(categoryMap)
        .map(([name, count]) => ({
          name: name.replaceAll("-", " "),
          count,
        }))
        .sort((a, b) => b.count - a.count),

      stockLevels: Object.entries(stockMap).map(([name, count]) => ({
        name,
        count,
      })),

      ratingLevels: Object.entries(ratingMap).map(([name, count]) => ({
        name,
        count,
      })),

      featuredProducts: [...products]
        .sort(
          (a, b) =>
            Number(b.rating || 0) - Number(a.rating || 0)
        )
        .slice(0, 4),
    };
  }, [products]);

  if (status === "loading") {
    return (
      <div className="rounded-2xl bg-white py-20 text-center text-sm text-slate-500">
        Loading your store overview...
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="rounded-2xl bg-white p-8 text-center">
        <h2 className="font-bold text-red-600">
          Dashboard data could not be loaded.
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          {error?.message || "Please check your internet connection."}
        </p>
      </div>
    );
  }

  const stats = [
    {
      label: "Total products",
      value: data?.total ?? products.length,
      symbol: "▣",
      description: "Products in the catalog",
    },
    {
      label: "Categories",
      value: categories.length,
      symbol: "♧",
      description: "Available categories",
    },
    {
      label: "Average price",
      value: `$${statistics.averagePrice.toFixed(2)}`,
      symbol: "$",
      description: "Average catalog price",
    },
    {
      label: "Average rating",
      value: `★ ${statistics.averageRating.toFixed(1)}`,
      symbol: "★",
      description: "Average product rating",
    },
  ];

  const chartCard =
    "min-w-0 overflow-hidden rounded-2xl border border-[#EEE8E3] bg-white p-3 shadow-sm sm:p-5";

  const categoryChartData = statistics.categoryCounts.slice(0, 6);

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

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">

      {/* Header */}
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A83D1D]">
          Mira Market
        </p>

        <h1 className="mt-2 text-2xl font-bold text-slate-800 sm:text-3xl">
          Store Overview
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Monitor your products, categories and inventory statistics.
        </p>
      </section>

      {/* Statistic cards */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => (
          <article
            key={stat.label}
            className="min-w-0 rounded-2xl border border-[#EEE8E3] bg-white p-3 shadow-sm sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-500">
                {stat.label}
              </p>

              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FCE9E2] font-bold text-[#A83D1D]">
                {stat.symbol}
              </span>
            </div>

            <h2 className="mt-4 break-words text-xl font-bold text-slate-800 sm:text-2xl">
              {stat.value}
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              {stat.description}
            </p>
          </article>
        ))}
      </section>

      {/* Popular categories */}
      <section className={chartCard}>
        <div className="mb-5">
          <h2 className="text-sm font-bold text-slate-800 sm:text-base">
            Popular Categories
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Top categories by number of products
          </p>
        </div>

        <div
          className="w-full min-w-0"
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
                dataKey="name"
                width={120}
                tick={chartTick}
                interval={0}
              />

              <Tooltip />

              <Bar
                dataKey="count"
                name="Products"
                fill="#A83D1D"
                radius={[0, 6, 6, 0]}
                barSize={19}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Category distribution and inventory */}
      <section className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">

        {/* Category distribution */}
        <article className={chartCard}>
          <h2 className="text-sm font-bold text-slate-800">
            Category Distribution
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Share of products in each category
          </p>

          <div className="mt-4 h-[300px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="42%"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={3}
                >
                  {categoryChartData.map((item, index) => (
                    <Cell
                      key={item.name}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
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

        {/* Inventory statistics */}
        <article className={chartCard}>
          <h2 className="text-sm font-bold text-slate-800">
            Inventory Statistics
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Products grouped by stock availability
          </p>

          <div className="mt-4 h-[260px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statistics.stockLevels}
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
                  width={105}
                  tick={chartTick}
                  interval={0}
                />

                <Tooltip />

                <Bar
                  dataKey="count"
                  name="Products"
                  fill="#C66A49"
                  radius={[0, 6, 6, 0]}
                  barSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      {/* Rating statistics */}
      <section className={chartCard}>
        <h2 className="text-sm font-bold text-slate-800">
          Product Rating Statistics
        </h2>

        <p className="mt-1 text-xs text-slate-400">
          Number of products in each rating range
        </p>

        <div className="mt-4 h-[260px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={statistics.ratingLevels}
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
                width={105}
                tick={chartTick}
                interval={0}
              />

              <Tooltip />

              <Bar
                dataKey="count"
                name="Products"
                fill="#A83D1D"
                radius={[0, 6, 6, 0]}
                barSize={20}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Featured products */}
      <section>
        <div className="mb-4">
          <h2 className="text-sm font-bold text-slate-800">
            Top-rated Products
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Products with the highest ratings
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.featuredProducts.map((product) => (
            <article
              key={product.id}
              className="min-w-0 rounded-2xl border border-[#EEE8E3] bg-white p-3 shadow-sm"
            >
              <div className="flex h-36 items-center justify-center rounded-xl bg-[#F1EFEC] p-4">
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </div>

              <p className="mt-3 truncate text-[10px] uppercase text-slate-400">
                {product.category}
              </p>

              <h3 className="mt-1 line-clamp-2 text-xs font-bold text-slate-800">
                {product.title}
              </h3>

              <div className="mt-3 flex justify-between gap-2">
                <span className="text-sm font-bold text-[#A83D1D]">
                  ${Number(product.price).toFixed(2)}
                </span>

                <span className="text-xs text-slate-500">
                  ★ {Number(product.rating || 0).toFixed(1)}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <p className="text-xs leading-5 text-slate-400">
        Statistics are calculated from the DummyJSON product catalog.
        They represent catalog and inventory data, not actual sales or revenue.
      </p>
    </div>
  );
}
