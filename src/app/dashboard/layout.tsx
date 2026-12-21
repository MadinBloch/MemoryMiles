import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <a className="brand sidebar-brand" href="/dashboard"><span className="brand-mark">M</span><span>MemoryMiles</span></a>
        <p className="sidebar-label">WORKSPACE</p>
        <a className="side-link active" href="/dashboard">Overview</a>
        <a className="side-link" href="/dashboard">Collections</a>
        <div className="sidebar-bottom">
          <span className="admin-email">{session.email}</span>
          <form action="/api/auth/logout" method="post"><button className="logout-button" type="submit">Sign out</button></form>
        </div>
      </aside>
      <main className="dashboard-main">{children}</main>
    </div>
  );
}
