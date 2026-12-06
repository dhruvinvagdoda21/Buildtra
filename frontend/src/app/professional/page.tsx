"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  Calendar,
  MessageSquare,
  BadgeCheck,
  LogOut,
} from "lucide-react";

export default function ProfessionalDashboard() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Array<{ id: string; service: string; description: string; status: string; preferredDate: string; user: { fullName: string } }>>([]);

  useEffect(() => {
    fetch("/api/bookings")
      .then((r) => {
        if (r.status === 401) router.push("/login");
        return r.json();
      })
      .then((d) => setBookings(d.bookings || []));
  }, [router]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg-primary)]">
      <aside className="hidden w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 md:flex md:flex-col justify-between">
        <div>
          <div className="px-3 py-2 font-semibold tracking-wider text-lg">BUILDTRA PRO</div>
          <nav className="mt-6 space-y-1 text-sm">
            <div className="flex items-center gap-3 rounded-lg bg-stone-900 px-3 py-2 font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900">
              <LayoutDashboard className="h-4 w-4" />
              <span>Dashboard</span>
            </div>
            <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-[var(--text-secondary)]">
              <Calendar className="h-4 w-4" />
              <span>Client Requests ({bookings.length})</span>
            </div>
            <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-[var(--text-secondary)]">
              <Briefcase className="h-4 w-4" />
              <span>Portfolio &amp; Services</span>
            </div>
            <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-[var(--text-secondary)]">
              <MessageSquare className="h-4 w-4" />
              <span>Messages</span>
            </div>
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </aside>

      <main className="flex-1 p-6 lg:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Architect &amp; Designer Workspace</h1>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1 text-xs font-medium">
            <BadgeCheck className="h-4 w-4 text-emerald-600" />
            Single Combined Role
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
            <p className="text-xs text-[var(--text-secondary)]">New Requests</p>
            <p className="mt-1 text-2xl font-semibold">{bookings.length}</p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
            <p className="text-xs text-[var(--text-secondary)]">Active Projects</p>
            <p className="mt-1 text-2xl font-semibold">0</p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
            <p className="text-xs text-[var(--text-secondary)]">Average Rating</p>
            <p className="mt-1 text-2xl font-semibold">—</p>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
          <h2 className="font-semibold mb-4">Client Consultation Requests</h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">No consultation requests yet.</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div key={b.id} className="rounded-xl border border-[var(--border-subtle)] p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{b.service} — {b.user.fullName}</p>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">{b.description}</p>
                  </div>
                  <span className="rounded-full bg-[var(--bg-secondary)] px-3 py-1 text-xs font-medium">{b.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
