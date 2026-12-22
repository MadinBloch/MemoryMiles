import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, FolderOpen, LayoutDashboard } from "lucide-react";
import { getSession } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  return <div className="dashboard-shell"><aside className="sidebar"><Link className="brand sidebar-brand" href="/dashboard"><span className="brand-mark">M</span><span>MemoryMiles</span></Link><p className="sidebar-label">YOUR WORKSPACE</p><Link className="side-link active" href="/dashboard"><LayoutDashboard size={16}/> Overview</Link><Link className="side-link" href="/dashboard#collections"><FolderOpen size={16}/> Collections</Link><div className="sidebar-bottom"><span className="admin-email">{session.email}</span><Link className="side-link" href="/" target="_blank"><ArrowUpRight size={15}/> View public library</Link><form action="/api/auth/logout" method="post"><button className="logout-button" type="submit">Sign out</button></form></div></aside><main className="dashboard-main">{children}</main></div>;
}