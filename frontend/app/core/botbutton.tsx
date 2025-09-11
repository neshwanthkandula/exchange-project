"use client";
import React, { useState } from "react";
import { useSession } from "next-auth/react";
import { runBot } from "@/app/bot/logic";

export function BotButton({ market }: { market: string }) {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  if (!session) return <div className="text-white">Sign in to run bot</div>;

  //@ts-ignore
  const userId = session.user.id;

  const handleBot = async () => {
    setLoading(true);
    setMessage("Bot placing orders...");
    try {
      await runBot({ market, userId, bidsToAdd: 15, asksToAdd: 15 });
      setMessage("Bot finished placing orders!");
    } catch (err) {
      console.error(err);
      setMessage("Bot error. Check console.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4">
      <button
        onClick={handleBot}
        disabled={loading}
        className="w-full h-12 rounded-xl bg-blue-600 text-black font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Processing..." : "Run Bot"}
      </button>
      {message && (
        <p className={`mt-2 text-sm ${message.includes("error") ? "text-red-500" : "text-green-400"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
