"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings } from "lucide-react";
import { useLanguage } from "@/app/components/LanguageProvider";

export default function AdminFloatingButton() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const { t } = useLanguage();

  if (status !== "authenticated" || session?.user?.role !== "ADMIN" || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <Link
      href="/admin"
      className="fixed bottom-20 md:bottom-6 start-4 md:start-6 z-[90] bg-black text-white px-4 py-2.5 md:px-5 md:py-3 rounded-full shadow-2xl flex items-center gap-2 hover:bg-gray-800 transition-all hover:scale-105 border border-white/30"
    >
      <Settings className="w-4 h-4" />
      <span className="font-semibold text-xs tracking-wide">{t.admin.floatingEdit}</span>
    </Link>
  );
}
