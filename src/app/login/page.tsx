import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin login" };

export default async function LoginPage() {
  if (await getSession()) redirect("/dashboard");
  return (
    <main className="login-wrap">
      <div className="login-card">
        <Link className="brand" href="/"><span className="brand-mark">M</span><span>MemoryMiles</span></Link>
        <p className="eyebrow">Private archive</p>
        <h1>Welcome back.</h1>
        <p className="muted">Sign in to manage your memories.</p>
        <LoginForm />
        <p className="login-foot">Only the administrator can access this space.</p>
      </div>
    </main>
  );
}
