
import { useEffect, useMemo, useState } from "react";
import { fetchUsers } from "../api/users";

const PAGE_SIZE = 10;

export default function CustomersPage({ search = "" }) {
  const [customers, setCustomers] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCustomers() {
      setStatus("loading");
      setError(null);

      try {
        const result = await fetchUsers({
          limit: 0,
          skip: 0,
          signal: controller.signal,
        });

        setCustomers(result.users || []);
        setStatus("success");
      } catch (err) {
        if (err.code === "ERR_CANCELED") return;

        setError(err);
        setStatus("error");
      }
    }

    loadCustomers();

    return () => controller.abort();
  }, []);

  const filteredCustomers = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return customers;

    return customers.filter((customer) => {
      const fullName =
        `${customer.firstName} ${customer.lastName}`.toLowerCase();

      return (
        fullName.includes(term) ||
        customer.email?.toLowerCase().includes(term) ||
        customer.company?.name?.toLowerCase().includes(term)
      );
    });
  }, [customers, search]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / PAGE_SIZE)
  );

  const visibleCustomers = filteredCustomers.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  if (status === "loading") {
    return (
      <div className="rounded-2xl bg-white p-12 text-center text-sm text-slate-500">
        Loading customer directory...
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="rounded-2xl bg-white p-8 text-center">
        <p className="font-semibold text-red-600">
          Could not load customers.
        </p>
        <p className="mt-2 text-sm text-slate-500">
          {error?.message}
        </p>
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
          Customer Directory
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Browse and search the available customer records.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#EEE8E3] bg-white p-5">
          <p className="text-xs text-slate-500">Total customers</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-800">
            {customers.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-[#EEE8E3] bg-white p-5">
          <p className="text-xs text-slate-500">Search results</p>
          <h2 className="mt-2 text-2xl font-bold text-[#A83D1D]">
            {filteredCustomers.length}
          </h2>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#EEE8E3] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0EBE7] p-5">
          <div>
            <h2 className="text-sm font-bold text-slate-800">
              All customers
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Customer contact information
            </p>
          </div>

          <span className="rounded-full bg-[#FCE9E2] px-3 py-1.5 text-xs font-semibold text-[#A83D1D]">
            {filteredCustomers.length} records
          </span>
        </div>

        {visibleCustomers.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No customers match your search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-[#FAF8F6]">
                <tr className="text-[10px] uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-4 font-semibold">Customer</th>
                  <th className="px-5 py-4 font-semibold">Email</th>
                  <th className="px-5 py-4 font-semibold">Company</th>
                  <th className="px-5 py-4 font-semibold">Location</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0EBE7]">
                {visibleCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-[#FDFBF9]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={customer.image}
                          alt=""
                          className="h-9 w-9 rounded-full bg-[#F1EFEC] object-cover"
                        />

                        <div>
                          <p className="text-xs font-semibold text-slate-800">
                            {customer.firstName} {customer.lastName}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-400">
                            Customer #{customer.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-600">
                      {customer.email}
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-600">
                      {customer.company?.name || "—"}
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-600">
                      {[customer.address?.city, customer.address?.country]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EBE7] p-4">
          <p className="text-xs text-slate-400">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-[#E5DDD7] px-3 py-2 text-xs disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-[#E5DDD7] px-3 py-2 text-xs disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
