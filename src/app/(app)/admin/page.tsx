import { redirect } from "next/navigation";

/** /admin has no content of its own — land on the resources tab. */
export default function AdminIndexPage() {
  redirect("/admin/resources");
}
