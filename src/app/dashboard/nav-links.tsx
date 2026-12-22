"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderOpen, Images, LayoutDashboard, Upload } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/dashboard/collections", label: "Collections", Icon: FolderOpen },
  { href: "/dashboard/albums", label: "Albums", Icon: Images },
  { href: "/dashboard/uploads", label: "Upload files", Icon: Upload },
];

export default function NavLinks() {
  const path = usePathname();
  return links.map(({ href, label, Icon }) => (
    <Link key={href} href={href} className={`side-link${path === href ? " active" : ""}`} aria-current={path === href ? "page" : undefined}>
      <Icon size={16} /> {label}
    </Link>
  ));
}
