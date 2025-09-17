"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import axios from "axios";

export default function Page() {
  const [amount, setAmount] = useState("");
  const [market, setMarket] = useState("");
  const [qty, setQty] = useState("");

  // Quote Asset button state
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteDone, setQuoteDone] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  // Base Asset button state
  const [baseLoading, setBaseLoading] = useState(false);
  const [baseDone, setBaseDone] = useState(false);
  const [baseError, setBaseError] = useState<string | null>(null);

  const { data: session } = useSession();
  if (!session) return <div>Signing in....</div>;

  //@ts-ignore
  const userId = session.user.id;

  // Helper for each button
  const handleRequest = async (
    type: boolean,
    market: string,
    qty: string,
    amount: string,
    setLoading: (v: boolean) => void,
    setDone: (v: boolean) => void,
    setError: (v: string | null) => void
  ) => {
    try {
      setLoading(true);
      setDone(false);
      setError(null);

      const { data } = await axios.post(`http://${process.env.NEXT_PUBLIC_VM_IP}:3000/api/v1/onramp`, {
        userId,
        type,
        market,
        qty,
        amount,
      });

      console.log("API response:", data);
      setDone(true);
    } catch (err: any) {
      console.error("API error:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
      setTimeout(() => setDone(false), 2000);
    }
  };

  const getButtonText = (loading: boolean, done: boolean, error: string | null) => {
    if (loading) return "Processing...";
    if (done) return "Done ✅";
    if (error) return "Error ❌";
    return "Add";
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-black text-white">
      <div className="w-full max-w-md bg-neutral-900 rounded-xl p-6 space-y-6 shadow-lg">
        <h1 className="text-xl font-semibold text-center text-gray-100">
          Deposit
        </h1>

        {/* Quote Asset */}
        <div className="space-y-3">
          <h2 className="font-medium text-gray-200">Quote Asset (INR)</h2>
          <label className="block text-sm text-gray-400">Quantity</label>
          <input
            type="text"
            placeholder="Enter the quantity"
            className="w-full px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700"
            onChange={(e) => setAmount(e.target.value)}
          />
          <button
            className={`w-full py-2 rounded-lg transition ${
              quoteLoading
                ? "bg-gray-600 cursor-not-allowed"
                : quoteError
                ? "bg-red-600 hover:bg-red-700"
                : "bg-green-600 hover:bg-green-700"
            }`}
            onClick={() =>
              handleRequest(false, market, qty, amount, setQuoteLoading, setQuoteDone, setQuoteError)
            }
            disabled={quoteLoading}
          >
            {getButtonText(quoteLoading, quoteDone, quoteError)}
          </button>
          {quoteError && <p className="text-red-400 text-sm mt-2 text-center">{quoteError}</p>}
        </div>

        {/* Base Asset */}
        <div className="space-y-3">
          <h2 className="font-medium text-gray-200">Base Asset</h2>
          <label className="block text-sm text-gray-400">Market</label>
          <input
            type="text"
            placeholder="TATA_INR"
            className="w-full px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700"
            onChange={(e) => setMarket(e.target.value)}
          />
          <label className="block text-sm text-gray-400">Quantity</label>
          <input
            type="text"
            placeholder="Enter the quantity"
            className="w-full px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700"
            onChange={(e) => setQty(e.target.value)}
          />
          <button
            className={`w-full py-2 rounded-lg transition ${
              baseLoading
                ? "bg-gray-600 cursor-not-allowed"
                : baseError
                ? "bg-red-600 hover:bg-red-700"
                : "bg-green-600 hover:bg-green-700"
            }`}
            onClick={() =>
              handleRequest(true, market, qty, amount, setBaseLoading, setBaseDone, setBaseError)
            }
            disabled={baseLoading}
          >
            {getButtonText(baseLoading, baseDone, baseError)}
          </button>
          {baseError && <p className="text-red-400 text-sm mt-2 text-center">{baseError}</p>}
        </div>
      </div>
    </div>
  );
}
