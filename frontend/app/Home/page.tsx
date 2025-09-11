// app/page.tsx
import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-black text-gray-200">
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center py-24 px-6">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
          The Simple INR Exchange
        </h1>
        <p className="text-lg md:text-xl text-gray-400 mb-8 max-w-2xl">
          Trade Indian markets with speed, clarity, and reliability.
          No complex tools — just INR-based trading that works.
        </p>
        <Link
          href="/markets"
          className="px-6 py-3 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-500 transition"
        >
          View Markets
        </Link>
      </section>

      {/* Market Preview */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold mb-6 text-gray-100">Top INR Markets</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div className="bg-gray-900 rounded-xl p-6 hover:bg-gray-800 transition">
            <p className="text-gray-400">TATA/INR</p>
            <p className="text-green-400 text-lg font-bold">₹100</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-6 hover:bg-gray-800 transition">
            <p className="text-gray-400">INFY/INR</p>
            <p className="text-red-400 text-lg font-bold">₹1,550</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-6 hover:bg-gray-800 transition">
            <p className="text-gray-400">RELIANCE/INR</p>
            <p className="text-green-400 text-lg font-bold">₹2,450</p>
          </div>
        </div>
        <p className="text-sm text-gray-500 mt-4">
          *Live INR prices available inside the exchange
        </p>
      </section>

      {/* Features Section */}
      <section className="bg-gray-950 py-20">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-8 text-center">
          <div className="p-6 rounded-xl bg-gray-900">
            <h3 className="text-xl font-semibold mb-2">🇮🇳 INR Only</h3>
            <p className="text-gray-400">
              100% focused on Indian markets, with INR as the base currency.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-gray-900">
            <h3 className="text-xl font-semibold mb-2">⚡ Fast Trading</h3>
            <p className="text-gray-400">
              Optimized for instant order placement and real-time updates.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-gray-900">
            <h3 className="text-xl font-semibold mb-2">🛠 Simple Design</h3>
            <p className="text-gray-400">
              Inspired by leading exchanges, but stripped down for clarity.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-gray-500 text-sm border-t border-gray-800">
        © {new Date().getFullYear()} INR Exchange · All rights reserved
      </footer>
    </main>
  );
}
