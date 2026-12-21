import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <Link className="brand sidebar-brand" href="/dashboard"><span className="brand-mark">M</span><span>MemoryMiles</span></Link>
        <p className="sidebar-label">WORKSPACE</p>
        <Link className="side-link active" href="/dashboard">Overview</Link>
        <Link className="side-link" href="/dashboard">Collections</Link>
        <div className="sidebar-bottom">
          <span className="admin-email">{session.email}</span>
          <form action="/api/auth/logout" method="post"><button className="logout-button" type="submit">Sign out</button></form>
        </div>
      </aside>
      <main className="dashboard-main">{children}</main>
    </div>
  );
}
