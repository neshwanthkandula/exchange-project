"use client";
import { signIn, signOut, useSession } from "next-auth/react";
import { LogIn, LogOut } from "lucide-react";

export default function AuthBar() {
  const { data: session, status } = useSession();

  return (
    <header className="w-full bg-black border-b border-gray-800 px-6 py-3 flex items-center justify-between">
      {/* Left side: Logo / Exchange Name */}
      <div className="flex items-center gap-2">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6 text-blue-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 3v18h18M9 17l3-3 4 4 5-6"
          />
        </svg>
        <h1 className="text-lg font-semibold text-white">Asset Exchange</h1>
      </div>

      {/* Right side: Auth controls */}
      {status === "loading" ? (
        <p className="text-sm text-gray-400">Loading...</p>
      ) : !session ? (
        <button
          onClick={() => signIn()}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition"
        >
          <LogIn className="w-4 h-4" /> Sign In
        </button>
      ) : (
        <div className="flex items-center gap-4">
          <p className="text-sm text-gray-300">
            Hi, <span className="font-medium text-white">{session.user?.name ?? "Trader"}</span>
          </p>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex items-center gap-2 px-4 py-2 border border-gray-600 text-gray-200 rounded-md hover:bg-gray-800 transition"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      )}
    </header>
  );
}
