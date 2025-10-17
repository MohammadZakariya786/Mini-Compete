"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getToken, removeToken } from "@/lib/auth";

export default function Navbar() {
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const decodeRole = (t: string) => {
    try {
      const payload = JSON.parse(atob(t.split(".")[1]));
      return payload.role || null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    const t = getToken();
    setToken(t);
    setRole(t ? decodeRole(t) : null);

    const handleTokenChange = () => {
      const newToken = getToken();
      setToken(newToken);
      setRole(newToken ? decodeRole(newToken) : null);
    };

    window.addEventListener("token-changed", handleTokenChange);
    window.addEventListener("storage", handleTokenChange);

    return () => {
      window.removeEventListener("token-changed", handleTokenChange);
      window.removeEventListener("storage", handleTokenChange);
    };
  }, []);

  const handleLogout = () => {
    removeToken();
    setToken(null);
    setRole(null);
    window.dispatchEvent(new Event("token-changed"));
    window.location.href = "/";
  };

  return (
    <nav className="bg-blue-600 fixed top-0 left-0 right-0 text-white px-4 py-3 flex flex-wrap justify-between items-center">
      {/* Logo */}
      <Link href="/" className="font-bold text-lg">
        MiniCompete
      </Link>

      {/* Hamburger Button */}
      <div className="flex items-center gap-4">
        <button
          className="md:hidden ml-2 p-2 bg-blue-700 rounded"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>
      </div>

      {/* Links */}
      <div
        className={`flex flex-col md:flex-row  gap-y-3 text-center md:items-center md:gap-4 w-full md:w-auto mt-2 md:mt-0 ${
          menuOpen ? "flex" : "hidden md:flex"
        }`}
      >
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <Link href="/competitions" className="hover:underline">
          Competitions
        </Link>

        {role === "organizer" && (
          <Link
            href="/dashboard/create-competition"
            className="hover:underline"
          >
            Create Competition
          </Link>
        )}

        {token && (
          <Link href="/dashboard" className="hover:underline">
            Dashboard
          </Link>
        )}

        {/* ✅ Mailbox only visible to logged-in participants */}
        {token && role === "participant" && (
          <Link href="/mailbox" className="hover:underline">
            Mailbox
          </Link>
        )}

        {!token ? (
          <>
            <Link href="/login" className="hover:underline mt-1 md:mt-0">
              Login
            </Link>
            <Link href="/register" className="hover:underline mt-1 md:mt-0">
              Signup
            </Link>
          </>
        ) : (
          <button
            onClick={handleLogout}
            className="bg-white text-blue-600 px-3 py-1 rounded mt-1 md:mt-0 hover:bg-gray-100 transition"
          >
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}
