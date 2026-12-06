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
  Plus,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { AiAssistantWidget } from "@/components/AiAssistantWidget";

type ProTab = "dashboard" | "requests" | "portfolio" | "messages";

interface ProBooking {
  id: string;
  service: string;
  description: string;
  status: string;
  preferredDate: string;
  preferredTime: string;
  user: { id: string; fullName: string; city?: string | null };
  project?: { id: string; name: string; plotAreaSqFt: number; builtUpAreaSqFt: number } | null;
}

export default function ProfessionalDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ProTab>("dashboard");
  const [bookings, setBookings] = useState<ProBooking[]>([]);
  const [services, setServices] = useState([
    { name: "Floor planning", category: "Architecture", price: 25000 },
    { name: "Building planning", category: "Architecture", price: 55000 },
    { name: "Full-home interior design", category: "Interior", price: 120000 },
    { name: "Living room design", category: "Interior", price: 35000 },
    { name: "Colour consultation", category: "Interior", price: 8000 },
    { name: "3D visualization", category: "Interior", price: 18000 },
  ]);
  const [newServiceName, setNewServiceName] = useState("");
  const [newServicePrice, setNewServicePrice] = useState("15000");
  const [messages, setMessages] = useState<Array<{ id: string; content: string; createdAt: string; sender: { id: string; fullName: string }; receiver: { id: string; fullName: string } }>>([]);
  const [replyText, setReplyText] = useState("");
  const [replyToId, setReplyToId] = useState("");

  useEffect(() => {
    fetch("/api/bookings")
      .then((r) => {
        if (r.status === 401) router.push("/login");
        return r.json();
      })
      .then((d) => setBookings(d.bookings || []));

    fetch("/api/messages")
      .then((r) => (r.ok ? r.json() : { messages: [] }))
      .then((d) => setMessages(d.messages || []));
  }, [router]);

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!replyText.trim() || !replyToId) return;
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId: replyToId, content: replyText.trim() }),
    });
    if (res.ok) {
      setReplyText("");
      const mRes = await fetch("/api/messages");
      const mData = await mRes.json();
      setMessages(mData.messages || []);
    }
  }

  async function updateBookingStatus(id: string, status: string, notes?: string) {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, notes }),
    });
    if (res.ok) {
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status } : b))
      );
    }
  }

  function handleAddService(e: React.FormEvent) {
    e.preventDefault();
    if (!newServiceName.trim()) return;
    setServices((prev) => [
      ...prev,
      { name: newServiceName.trim(), category: "Architecture & Interior", price: Number(newServicePrice) || 10000 },
    ]);
    setNewServiceName("");
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  const navItems: { id: ProTab; label: string; icon: React.ElementType }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "requests", label: `Client Requests (${bookings.length})`, icon: Calendar },
    { id: "portfolio", label: "Portfolio & Services", icon: Briefcase },
    { id: "messages", label: "Messages", icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen flex bg-[var(--bg-primary)]">
      <aside className="hidden w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 md:flex md:flex-col justify-between">
        <div>
          <div className="px-3 py-2 font-semibold tracking-wider text-lg">BUILDTRA PRO</div>
          <nav className="mt-6 space-y-1 text-sm">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 font-medium transition-colors ${
                    activeTab === item.id
                      ? "bg-stone-900 text-stone-50 dark:bg-stone-100 dark:text-stone-900"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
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

        {activeTab === "dashboard" && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                <p className="text-xs text-[var(--text-secondary)]">New Requests</p>
                <p className="mt-1 text-2xl font-semibold">{bookings.length}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                <p className="text-xs text-[var(--text-secondary)]">Active Services</p>
                <p className="mt-1 text-2xl font-semibold">{services.length}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                <p className="text-xs text-[var(--text-secondary)]">Average Rating</p>
                <p className="mt-1 text-2xl font-semibold">4.9 ★</p>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
              <h2 className="font-semibold mb-4">Recent Client Consultation Requests</h2>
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
          </>
        )}

        {activeTab === "requests" && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
            <h2 className="font-semibold text-lg">Client Consultation Requests</h2>
            {bookings.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">No client requests yet. Homeowners can book you from Find Professionals.</p>
            ) : (
              <div className="space-y-3">
                {bookings.map((b) => (
                  <div key={b.id} className="rounded-xl border border-[var(--border-subtle)] p-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-sm">{b.service} — {b.user.fullName}</p>
                      {b.project && (
                        <p className="text-xs font-medium text-[var(--accent-warm)] mt-0.5">
                          Project: {b.project.name} (ID: {b.project.id})
                        </p>
                      )}
                      <p className="text-xs text-[var(--text-secondary)]">{b.description}</p>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">
                        Preferred: {new Date(b.preferredDate).toLocaleDateString()} at {b.preferredTime}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[var(--bg-secondary)] px-3 py-1 text-xs font-medium">{b.status}</span>
                      <button
                        onClick={() => updateBookingStatus(b.id, "ACCEPTED", "Accepted for review")}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => updateBookingStatus(b.id, "COMPLETED", "Problem resolved & consultation completed")}
                        className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900"
                      >
                        Mark Solved
                      </button>
                      <button
                        onClick={() => {
                          setReplyToId(b.user.id);
                          setActiveTab("messages");
                        }}
                        className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-secondary)]"
                      >
                        Message Client
                      </button>
                      <button
                        onClick={() => updateBookingStatus(b.id, "REJECTED")}
                        className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "portfolio" && (
          <div className="space-y-6">
            <form onSubmit={handleAddService} className="flex flex-wrap items-end gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-medium mb-1">Service Name</label>
                <input
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                  placeholder="e.g. Modular Kitchen Design"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                />
              </div>
              <div className="w-40">
                <label className="block text-xs font-medium mb-1">Base Price (₹)</label>
                <input
                  type="number"
                  value={newServicePrice}
                  onChange={(e) => setNewServicePrice(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900">
                <Plus className="h-4 w-4" />
                Add Service
              </button>
            </form>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s, idx) => (
                <div key={idx} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                  <span className="text-xs font-medium text-[var(--accent-warm)]">{s.category}</span>
                  <h3 className="mt-1 font-semibold">{s.name}</h3>
                  <p className="mt-2 font-mono text-sm">{formatCurrency(s.price)}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
              <h2 className="font-semibold text-lg">Portfolio Work &amp; Client Reviews</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[
                  { title: "3 BHK Modern Residence — Jaipur", status: "Completed", rating: "4.9 ★", review: "Excellent space planning and timely delivery.", cost: 1850000 },
                  { title: "Minimalist Living & Kitchen — Austin", status: "Completed", rating: "4.8 ★", review: "Clean finishes and accurate material estimate.", cost: 740000 },
                  { title: "2 BHK Contemporary Flat — Pune", status: "In Progress", rating: "Pending", review: "Woodwork & lighting installation underway.", cost: 620000 },
                ].map((item) => (
                  <div key={item.title} className="rounded-xl border border-[var(--border-subtle)] p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-sm">{item.title}</h3>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${item.status === "Completed" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"}`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">{item.review}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs">
                      <span className="font-mono font-semibold">{formatCurrency(item.cost)}</span>
                      <span className="font-medium text-amber-600">{item.rating}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "messages" && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
            <h2 className="font-semibold text-lg">Client Messages</h2>
            {messages.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">No messages yet.</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {messages.map((m) => (
                  <div key={m.id} className="rounded-xl border border-[var(--border-subtle)] p-3 text-sm">
                    <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                      <span className="font-medium text-[var(--text-primary)]">{m.sender.fullName} → {m.receiver.fullName}</span>
                      <span>{new Date(m.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="mt-1">{m.content}</p>
                    <button
                      onClick={() => setReplyToId(m.sender.id)}
                      className="mt-2 text-xs text-[var(--accent-warm)] hover:underline"
                    >
                      Reply to {m.sender.fullName}
                    </button>
                  </div>
                ))}
              </div>
            )}
            {replyToId && (
              <form onSubmit={handleSendMessage} className="flex gap-2 pt-2 border-t border-[var(--border-subtle)]">
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply..."
                  className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                />
                <button type="submit" className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900">
                  Send
                </button>
              </form>
            )}
          </div>
        )}
      </main>
      <AiAssistantWidget />
    </div>
  );
}
