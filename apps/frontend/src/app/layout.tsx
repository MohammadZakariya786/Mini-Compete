import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "Mini Compete",
  description: "Mini Compete",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="mt-[10vh]">
          {children}
        </main>
      </body>
    </html>
  );
}
