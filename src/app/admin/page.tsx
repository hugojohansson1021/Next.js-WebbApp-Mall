// app/admin/page.tsx
"use client";

import { useEffect, useState } from "react";
import { MessageSquare, FileText, Shield, Clock } from "lucide-react";
import Link from "next/link";

export default function AdminPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    unreadMessages: 0,
  });

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        const res = await fetch("/api/admin/messages");
        const data = await res.json();
        if (data) {
          const unread = Array.isArray(data)
            ? data.filter((m: { read?: boolean }) => !m.read).length
            : 0;
          setStats({ unreadMessages: unread });
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const quickLinks = [
    {
      name: "Meddelanden",
      href: "/admin/messages",
      icon: <MessageSquare size={24} />,
      description: "Hantera kontaktmeddelanden",
      stat: isLoading ? "..." : `${stats.unreadMessages} olästa`,
    },
    {
      name: "Artiklar",
      href: "/admin/articles",
      icon: <FileText size={24} />,
      description: "Skapa och hantera artiklar",
    },
    {
      name: "AI-Artiklar",
      href: "/admin/cron-jobs",
      icon: <Clock size={24} />,
      description: "Schemalagda artikelgenereringar",
    },
    {
      name: "Säkerhet",
      href: "/admin/security",
      icon: <Shield size={24} />,
      description: "Blockerade IP-adresser",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 mt-1">Översikt</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickLinks.map((link) => (
          <Link
            key={link.name}
            href={link.href}
            className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="text-emerald-500">{link.icon}</div>
              <h3 className="font-semibold text-gray-800">{link.name}</h3>
            </div>
            <p className="text-sm text-gray-500">{link.description}</p>
            {link.stat && (
              <p className="text-sm font-medium text-emerald-600 mt-2">{link.stat}</p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
