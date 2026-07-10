import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppNav } from "@/components/app/AppNav";
import { getCurrentUser } from "@/lib/auth/session";

/**
 * Shared shell for the authenticated app. `proxy.ts` already gates these routes;
 * this additionally validates the token against the API (defense in depth) and
 * provides the nav + current user to every page in the group.
 */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <AppNav email={user.email} role={user.role} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
