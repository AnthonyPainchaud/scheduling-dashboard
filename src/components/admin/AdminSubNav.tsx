"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin/resources", label: "Resources" },
  { href: "/admin/bookings", label: "All bookings" },
];

export function AdminSubNav() {
  const pathname = usePathname();

  return (
    <div className="mb-6 flex items-center gap-1 border-b border-zinc-200 dark:border-zinc-800">
      {TABS.map((tab) => {
        const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={
              "border-b-2 px-3 py-2 text-sm font-medium transition-colors " +
              (active
                ? "border-zinc-900 text-zinc-900 dark:border-zinc-50 dark:text-zinc-50"
                : "border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100")
            }
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
