"use client";

import useAuthGuard from "@/hooks/useAuthGuard";
import CompetitionForm from "@/components/CompetitionForm";

export default function CreateCompetitionPage() {
  // Blocks unauthenticated users (redirects to /login if no token)
  useAuthGuard();

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-blue-100 rounded-2xl shadow-md p-6 sm:p-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-blue-700 mb-2 sm:mb-4 text-center">
          Create a New Competition
        </h1>
        <p className="text-center text-gray-600 mb-6 sm:mb-8 text-sm sm:text-base">
          Launch your next exciting challenge and invite participants to join!
        </p>

        <CompetitionForm onCreated={(c) => console.log("Created:", c)} />
      </div>
    </div>
  );
}
