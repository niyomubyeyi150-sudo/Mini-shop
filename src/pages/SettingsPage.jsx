
import { useState } from "react";

const STORAGE_KEY = "mivora-store-settings";

const defaultSettings = {
  storeName: "Mivora Market",
  email: "admin@mivoramarket.com",
  description: "A curated destination for everyday shopping.",
  currency: "USD",
};

function getSavedSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    return saved
      ? { ...defaultSettings, ...JSON.parse(saved) }
      : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

export default function SettingsPage() {
  const [settings, setSettings] = useState(getSavedSettings);
  const [message, setMessage] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setSettings((current) => ({
      ...current,
      [name]: value,
    }));

    setMessage("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setMessage("Your store settings have been saved.");
    } catch {
      setMessage("Settings could not be saved in this browser.");
    }
  }

  function handleReset() {
    setSettings(defaultSettings);
    localStorage.removeItem(STORAGE_KEY);
    setMessage("Default store settings restored.");
  }

  return (
    <div className="space-y-6">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A83D1D]">
          Mivora Market
        </p>

        <h1 className="mt-2 text-2xl font-bold text-slate-800 sm:text-3xl">
          Store Settings
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your store's basic information and preferences.
        </p>
      </section>

      <section className="max-w-3xl rounded-2xl border border-[#EEE8E3] bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 border-b border-[#F0EBE7] pb-5">
          <h2 className="text-sm font-bold text-slate-800">
            Store profile
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Update the information displayed for your store.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="storeName"
              className="mb-2 block text-xs font-semibold text-slate-600"
            >
              Store name
            </label>

            <input
              id="storeName"
              name="storeName"
              value={settings.storeName}
              onChange={handleChange}
              required
              maxLength={60}
              className="w-full rounded-xl border border-[#E5DDD7] px-4 py-3 text-sm outline-none focus:border-[#A83D1D]"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-xs font-semibold text-slate-600"
            >
              Contact email
            </label>

            <input
              id="email"
              name="email"
              type="email"
              value={settings.email}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-[#E5DDD7] px-4 py-3 text-sm outline-none focus:border-[#A83D1D]"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-xs font-semibold text-slate-600"
            >
              Store description
            </label>

            <textarea
              id="description"
              name="description"
              value={settings.description}
              onChange={handleChange}
              rows={4}
              maxLength={300}
              className="w-full resize-y rounded-xl border border-[#E5DDD7] px-4 py-3 text-sm outline-none focus:border-[#A83D1D]"
            />
          </div>

          <div>
            <label
              htmlFor="currency"
              className="mb-2 block text-xs font-semibold text-slate-600"
            >
              Display currency
            </label>

            <select
              id="currency"
              name="currency"
              value={settings.currency}
              onChange={handleChange}
              className="w-full rounded-xl border border-[#E5DDD7] bg-white px-4 py-3 text-sm outline-none focus:border-[#A83D1D]"
            >
              <option value="USD">USD — US Dollar</option>
              <option value="RWF">RWF — Rwandan Franc</option>
              <option value="EUR">EUR — Euro</option>
              <option value="GBP">GBP — British Pound</option>
            </select>
          </div>

          {message && (
            <p
              role="status"
              className="rounded-xl bg-[#FCE9E2] px-4 py-3 text-xs text-[#A83D1D]"
            >
              {message}
            </p>
          )}

          <div className="flex flex-wrap justify-between gap-3 border-t border-[#F0EBE7] pt-5">
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl border border-[#E5DDD7] px-5 py-3 text-xs font-semibold text-slate-600 transition hover:bg-[#F8F6F4]"
            >
              Reset defaults
            </button>

            <button
              type="submit"
              className="rounded-xl bg-[#A83D1D] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#873016]"
            >
              Save settings
            </button>
          </div>
        </form>
      </section>

      <p className="text-xs text-slate-400">
        Settings are stored locally in this browser. They are not synchronized
        with a backend account.
      </p>
    </div>
  );
}
