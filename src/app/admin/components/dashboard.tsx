"use client";

import { Session } from "next-auth";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Menu,
  Home,
  MessageSquare,
  Users,
  FileText,
  Settings,
  LogOut,
  ChevronRight,
  Shield,
  Clock,
} from "lucide-react";
import { signOut } from "next-auth/react";

export default function AdminDashboardLayout({
  children,
  session,
}: {
  children: React.ReactNode;
  session: Session;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const sidebar = document.getElementById("sidebar");
      const toggleButton = document.getElementById("sidebar-toggle");

      if (
        sidebar &&
        !sidebar.contains(event.target as Node) &&
        toggleButton &&
        !toggleButton.contains(event.target as Node) &&
        isSidebarOpen
      ) {
        setIsSidebarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isSidebarOpen]);

  const navigationItems = [
    { name: "Dashboard", href: "/admin", icon: <Home size={18} /> },
    { name: "Meddelanden", href: "/admin/messages", icon: <MessageSquare size={18} /> },
    { name: "Admin Profiler", href: "/admin/admin-profiles", icon: <Users size={18} /> },
    { name: "Artiklar", href: "/admin/articles", icon: <FileText size={18} /> },
    { name: "AI-Artiklar", href: "/admin/cron-jobs", icon: <Clock size={18} /> },
    { name: "Blockerade IP", href: "/admin/security", icon: <Shield size={18} /> },
    { name: "Inställningar", href: "/admin/settings", icon: <Settings size={18} /> },
  ];

  const isActiveLink = (href: string) => {
    if (href === "/admin" && pathname === "/admin") return true;
    return href !== "/admin" && pathname?.startsWith(href);
  };

  return (
    <div className="flex h-screen bg-[#f4f6f9] text-gray-800">
      {/* Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        id="sidebar"
        className={`fixed z-30 inset-y-0 left-0 w-[260px] bg-black transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 lg:static lg:inset-0`}
      >
        <div className="h-full flex flex-col">
          {/* Logo — matches frontend navbar */}
          <div className="px-5 py-5 border-b border-white/10">
            <Link href="/admin" className="flex items-center gap-3">
              <Image src="/logo_wolf.png" alt="Logo" width={40} height={40} />
              <div>
                <h2 className="text-[15px] font-semibold text-white tracking-tight">Admin</h2>
                <p className="text-[10px] text-gray-500 leading-none mt-0.5">Admin Panel</p>
              </div>
            </Link>
          </div>

          {/* User badge */}
          <div className="px-5 py-3 border-b border-white/5">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <span className="text-xs font-bold text-emerald-400">
                  {session.user?.email?.charAt(0).toUpperCase() || "A"}
                </span>
              </div>
              <span className="text-xs text-gray-400 truncate">{session.user?.email}</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-4 px-3 overflow-y-auto">
            <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-600">
              Meny
            </p>
            <ul className="space-y-0.5">
              {navigationItems.map((item) => {
                const active = isActiveLink(item.href);
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={() => setIsSidebarOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all duration-200 ${
                        active
                          ? "bg-white/10 text-white font-medium"
                          : "text-gray-400 hover:bg-white/5 hover:text-gray-200"
                      }`}
                    >
                      <span className={active ? "text-emerald-400" : "text-gray-500"}>
                        {item.icon}
                      </span>
                      <span>{item.name}</span>
                      {active && (
                        <ChevronRight size={14} className="ml-auto text-emerald-400" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Visit site link */}
          <div className="px-3 pb-1">
            <a
              href="/"
              target="_blank"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] text-gray-500 hover:bg-white/5 hover:text-gray-300 transition-all duration-200"
            >
              <Home size={16} />
              <span>Visa hemsidan</span>
            </a>
          </div>

          {/* Logout */}
          <div className="p-3 border-t border-white/5">
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200 text-[13px]"
            >
              <LogOut size={18} />
              <span className="font-medium">Logga ut</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden w-full">
        {/* Mobile header */}
        <header className="bg-black/95 backdrop-blur-md border-b border-white/10 shadow-sm lg:hidden sticky top-0 z-10">
          <div className="flex items-center justify-between px-4 py-3">
            <button
              id="sidebar-toggle"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 -ml-2 rounded-xl text-gray-300 hover:bg-white/10 transition-colors"
              aria-label="Toggle sidebar"
            >
              <Menu size={22} />
            </button>

            <div className="flex items-center gap-2">
              <Image src="/logo_wolf.png" alt="Logo" width={28} height={28} />
              <h1 className="text-sm font-semibold text-white">Admin</h1>
            </div>

            <div className="w-10" />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-[#f4f6f9]">
          {children}
        </main>
      </div>
    </div>
  );
}
