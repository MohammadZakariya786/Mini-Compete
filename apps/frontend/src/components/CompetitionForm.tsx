"use client";

import { useState } from "react";
import { apiRequest } from "@/lib/api";
import { useRouter } from "next/navigation";

type Props = {
  onCreated?: (competition: any) => void;
};

export default function CompetitionForm({ onCreated }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [capacity, setCapacity] = useState<number | "">("");
  const [regDeadline, setRegDeadline] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !description || !capacity || !regDeadline) {
      alert("⚠️ Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Please login first.");
        router.push("/login");
        return;
      }

      const body = {
        title,
        description,
        capacity: Number(capacity),
        regDeadline: new Date(regDeadline).toISOString(),
      };

      const res = await apiRequest("/competitions", "POST", body, token);

      onCreated?.(res);
      alert("✅ Competition created successfully!");

      // Redirect to that specific competition's page
      if (res?.id) {
        router.push(`/competitions/${res.id}`);
      } else {
        router.push("/competitions"); // fallback
      }
    } catch (err: any) {
      alert(err.message || "❌ Failed to create competition");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-lg mx-auto bg-white rounded-2xl shadow-lg p-8 space-y-6"
    >
      <p className="text-sm text-gray-500 text-center">
        Fill in the details below to launch your next challenge.
      </p>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title
        </label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          placeholder="Competition Title"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          placeholder="Enter competition details..."
        />
      </div>

      <div className="grid md:grid-cols-2  gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Capacity
          </label>
          <input
            value={capacity}
            onChange={(e) =>
              setCapacity(e.target.value ? Number(e.target.value) : "")
            }
            type="number"
            min={1}
            className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="e.g. 50"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Registration Deadline
          </label>
          <input
            value={regDeadline}
            onChange={(e) => setRegDeadline(e.target.value)}
            type="datetime-local"
            className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="text-center">
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 rounded-lg font-medium text-white transition ${
            loading
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Creating..." : "🚀 Create Competition"}
        </button>
      </div>
    </form>
  );
}
