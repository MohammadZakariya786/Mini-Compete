"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/auth";

export default function useAuthGuard() {
  const router = useRouter();
  useEffect(() => {
    const t = getToken();
    if (!t) router.push("/login");
  }, [router]);
}
