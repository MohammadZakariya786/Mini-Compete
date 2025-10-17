"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiRequest } from "@/lib/api";

export default function CompetitionDetails() {
  const { id } = useParams();
  const [comp, setComp] = useState<any>(null);

  useEffect(() => {
    if (!id) return;
    apiRequest(`/competitions/${id}`, "GET")
      .then(setComp)
      .catch((e) => alert(e.message));
  }, [id]);

  const handleRegister = async () => {
    try {
      const idempotencyKey = `web-${Date.now()}`; // example unique key
      await apiRequest(
        `/competitions/${id}/register`,
        "POST",
        undefined,
        undefined,
        { "Idempotency-Key": idempotencyKey }
      );
      alert("Registered successfully!");
    } catch (err: any) {
      alert(err.message || "Registration failed");
    }
  };

  if (!comp)
    return (
      <div className="flex justify-center items-center h-[60vh] text-gray-500 text-lg">
        Loading competition details...
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-blue-700 mb-4 text-center">
          {comp.title}
        </h1>

        <p className="text-gray-700 text-center leading-relaxed mb-6">
          {comp.description}
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-6 mb-8 text-gray-700">
          <div className="bg-gray-100 px-5 py-3 rounded-lg shadow-sm text-center">
            <p className="text-sm font-medium text-gray-500">Capacity</p>
            <p className="text-lg font-semibold text-gray-800">
              {comp.capacity}
            </p>
          </div>
          <div className="bg-gray-100 px-5 py-3 rounded-lg shadow-sm text-center">
            <p className="text-sm font-medium text-gray-500">Deadline</p>
            <p className="text-lg font-semibold text-gray-800">
              {new Date(comp.regDeadline).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="text-center">
          <button
            onClick={handleRegister}
            className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-2.5 rounded-lg shadow transition-all duration-200"
          >
            Register Now
          </button>
        </div>
      </div>
    </div>
  );
}
