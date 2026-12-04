"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Package, Heart, MapPin, Settings, LogOut, ChevronRight } from "lucide-react";
import { useAuth } from "@/components/providers/AppProviders";

const NAV_ITEMS = [
  { href: "/profile", label: "My Profile", icon: User },
  { href: "/my-orders", label: "My Orders", icon: Package },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/addresses", label: "Saved Addresses", icon: MapPin },
  { href: "/profile/settings", label: "Account Settings", icon: Settings },
];

export function CustomerDashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex gap-10">
        {/* Sidebar */}
        <aside className="hidden md:block w-56 shrink-0">
          <div className="bg-white border border-stone-200 p-5 mb-4">
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-stone-900 flex items-center justify-center mx-auto text-white text-xl font-semibold mb-3">
                {user?.name?.[0]?.toUpperCase() || "?"}
              </div>
              <p className="text-sm font-semibold text-stone-900 truncate">{user?.name}</p>
              <p className="text-xs text-stone-500 truncate">{user?.email}</p>
            </div>
          </div>

          <nav className="bg-white border border-stone-200 overflow-hidden">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || (item.href !== "/profile" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 text-sm border-b border-stone-100 last:border-0 transition-colors ${active ? "bg-stone-900 text-white" : "text-stone-700 hover:bg-stone-50"}`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {active && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />Sign Out
            </button>
          </nav>
        </aside>

        {/* Content */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}

export function ProfilePageShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <CustomerDashboardLayout>
      <h1 className="font-serif text-2xl sm:text-3xl font-medium mb-8">{title}</h1>
      {children}
    </CustomerDashboardLayout>
  );
}
