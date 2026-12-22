import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import NavLinks from "./nav-links";
import { getSession } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
 const session=await getSession();
 if(!session) redirect("/login");
 return <div className="dashboard-shell"><aside className="sidebar"><Link className="brand sidebar-brand" href="/dashboard"><span className="brand-mark">M</span><span>MemoryMiles</span></Link><NavLinks/><div className="sidebar-bottom"><span className="admin-email">{session.email}</span><Link className="side-link" href="/" target="_blank"><ArrowUpRight size={15}/> View public website</Link><form action="/api/auth/logout" method="post"><button className="logout-button" type="submit">Sign out</button></form></div></aside><main className="dashboard-main">{children}</main></div>;
}
