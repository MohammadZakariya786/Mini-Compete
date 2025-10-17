"use client";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col items-center justify-between bg-gradient-to-b from-blue-50 to-blue-100 text-gray-800">
      {/* 🌟 Hero Section */}
      <main className="flex flex-col items-center justify-center text-center px-6 py-16 max-w-4xl">
        <h1 className="text-4xl md:text-5xl font-bold text-blue-700 mb-4 leading-tight">
          Organize and Join Competitions Effortlessly
        </h1>
        <p className="text-gray-600 mb-8 text-lg">
          CompeteHub lets you create, manage, and participate in competitions —
          all in one place. Whether you're an organizer or a participant, get
          started today and experience seamless competition management.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => router.push("/register")}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition w-full sm:w-auto"
          >
            Get Started
          </button>
          <button
            onClick={() => router.push("/login")}
            className="px-6 py-3 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition w-full sm:w-auto"
          >
            Login
          </button>
        </div>
      </main>

      {/* ⚡ Features Section */}
      <section className="w-full bg-white py-12 px-6">
        <h2 className="text-3xl font-bold text-center text-blue-700 mb-10">
          Why Choose CompeteHub?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto text-center">
          <div className="p-6 bg-blue-50 rounded-xl shadow-sm hover:shadow-md transition">
            <h3 className="font-semibold text-lg mb-2">
              Easy Competition Creation
            </h3>
            <p className="text-gray-600">
              Organizers can quickly create and manage competitions with
              intuitive tools.
            </p>
          </div>
          <div className="p-6 bg-blue-50 rounded-xl shadow-sm hover:shadow-md transition">
            <h3 className="font-semibold text-lg mb-2">Join with One Click</h3>
            <p className="text-gray-600">
              Participants can browse, register, and join competitions
              effortlessly.
            </p>
          </div>
          <div className="p-6 bg-blue-50 rounded-xl shadow-sm hover:shadow-md transition">
            <h3 className="font-semibold text-lg mb-2">Registration & Reminder Alerts</h3>
            <p className="text-gray-600">
              Receive instant registration confirmations and timely reminders for upcoming competitions
    directly in your mailbox — never miss a deadline!
            </p>
          </div>
        </div>
      </section>

      {/* 🌐 Footer */}
      <footer className="w-full py-6 bg-blue-700 text-white text-center text-sm mt-auto">
        <p>
          © {new Date().getFullYear()}{" "}
          <span className="font-semibold">CompeteHub</span>. All rights
          reserved.
        </p>
      </footer>
    </div>
  );
}
