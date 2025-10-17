"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import useAuthGuard from "@/hooks/useAuthGuard";
import Link from "next/link";

export default function Dashboard() {
  useAuthGuard();
  const [me, setMe] = useState<any>(null);

  useEffect(() => {
    apiRequest("/auth/me", "GET").then(setMe).catch(() => setMe(null));
  }, []);

  if (!me)
    return (
      <div className="flex justify-center items-center h-[60vh] text-gray-500 text-lg">
        Loading dashboard...
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-md p-8 text-center">
        <h1 className="text-3xl font-bold text-blue-700 mb-2">
          Welcome, {me.name} 👋
        </h1>
        <p className="text-gray-600 mb-8">
          You are logged in as{" "}
          <span className="font-semibold text-gray-800">{me.role}</span>.
        </p>

        {me.role === "organizer" ? (
          <div className="flex flex-col gap-4">
            <Link
              href="/dashboard/create-competition"
              className="bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-medium shadow transition-all duration-200"
            >
              🎯 Create New Competition
            </Link>
            <Link
              href="/competitions"
              className="border border-blue-600 text-blue-600 hover:bg-blue-50 py-3 rounded-lg font-medium transition-all duration-200"
            >
              📋 View All Competitions
            </Link>
          </div>
        ) : (
          <div className="flex justify-center">
            <Link
              href="/competitions"
              className="bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-lg font-medium shadow transition-all duration-200"
            >
              🏆 Browse Competitions
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
