"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import Link from "next/link";

export default function CompetitionsPage() {
  const [comps, setComps] = useState<any[]>([]);

  useEffect(() => {
    apiRequest("/competitions", "GET")
      .then(setComps)
      .catch((e) => alert(e.message));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-semibold mb-6 text-center text-blue-700">
        Active Competitions
      </h1>

      {comps.length === 0 ? (
        <p className="text-center text-gray-500">No competitions available.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {comps.map((c) => (
            <div
              key={c.id}
              className="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 p-5 flex flex-col justify-between"
            >
              <div>
                <h2 className="text-xl font-bold text-gray-800 mb-2 line-clamp-1">
                  {c.title}
                </h2>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {c.description}
                </p>

                <div className="text-sm text-gray-500 space-y-1 mb-4">
                  <p>
                    <span className="font-medium text-gray-700">Capacity:</span>{" "}
                    {c.capacity}
                  </p>
                  <p>
                    <span className="font-medium text-gray-700">Deadline:</span>{" "}
                    {new Date(c.regDeadline).toLocaleString()}
                  </p>
                </div>
              </div>

              <Link
                href={`/competitions/${c.id}`}
                className="mt-auto inline-block bg-blue-600 text-white text-center py-2 px-4 rounded-lg hover:bg-blue-700 transition"
              >
                View Details
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
