"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/components/auth/LogoutButton";
import type { UserRole } from "@/types/api";

const LINKS = [
  { href: "/resources", label: "Resources" },
  { href: "/bookings", label: "My bookings" },
];

const ADMIN_LINK = { href: "/admin", label: "Admin" };

export function AppNav({ email, role }: { email: string; role: UserRole }) {
  const pathname = usePathname();
  const links = role === "Admin" ? [...LINKS, ADMIN_LINK] : LINKS;

  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-6">
          <Link href="/dashboard" className="shrink-0 font-semibold text-zinc-900 dark:text-zinc-50">
            Scheduling
          </Link>
          {/* Scrolls instead of wrapping/overflowing on narrow screens. */}
          <nav className="flex min-w-0 items-center gap-1 overflow-x-auto">
            {links.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={
                    "shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors sm:px-3 " +
                    (active
                      ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50"
                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100")
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <span className="hidden text-sm text-zinc-500 md:inline dark:text-zinc-400">{email}</span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
