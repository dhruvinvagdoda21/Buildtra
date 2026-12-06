"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Users, DollarSign, LogOut, Check, X } from "lucide-react";

interface AdminPro {
  id: string;
  professionalType: string;
  qualification: string;
  experienceYears: number;
  verificationStatus: string;
  user: { fullName: string; email: string; city: string | null };
}

interface AdminMaterial {
  id: string;
  name: string;
  unit: string;
  prices: { unitPrice: number }[];
}

export default function AdminDashboard() {
  const router = useRouter();
  const [pros, setPros] = useState<AdminPro[]>([]);
  const [materials, setMaterials] = useState<AdminMaterial[]>([]);

  async function loadData() {
    const [pRes, mRes] = await Promise.all([
      fetch("/api/admin/professionals"),
      fetch("/api/admin/materials"),
    ]);
    if (pRes.status === 401 || pRes.status === 403) {
      router.push("/login");
      return;
    }
    const pData = await pRes.json();
    const mData = await mRes.json();
    setPros(pData.professionals || []);
    setMaterials(mData.materials || []);
  }

  useEffect(() => {
    void Promise.all([
      fetch("/api/admin/professionals"),
      fetch("/api/admin/materials"),
    ]).then(async ([pRes, mRes]) => {
      if (pRes.status === 401 || pRes.status === 403) {
        router.push("/login");
        return;
      }
      const pData = await pRes.json();
      const mData = await mRes.json();
      setPros(pData.professionals || []);
      setMaterials(mData.materials || []);
    });
  }, [router]);

  async function updateProStatus(professionalId: string, status: "VERIFIED" | "REJECTED" | "SUSPENDED") {
    await fetch("/api/admin/professionals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ professionalId, status }),
    });
    await loadData();
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg-primary)]">
      <aside className="hidden w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 md:flex md:flex-col justify-between">
        <div>
          <div className="px-3 py-2 font-semibold tracking-wider text-lg flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" />
            <span>ADMIN</span>
          </div>
          <nav className="mt-6 space-y-1 text-sm">
            <div className="flex items-center gap-3 rounded-lg bg-stone-900 px-3 py-2 font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900">
              <Users className="h-4 w-4" />
              <span>Verification Queue</span>
            </div>
            <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-[var(--text-secondary)]">
              <DollarSign className="h-4 w-4" />
              <span>Material Prices</span>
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

      <main className="flex-1 p-6 lg:p-8 space-y-8">
        <h1 className="text-2xl font-semibold">Platform Administration</h1>

        {/* Professional Verification */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
          <h2 className="font-semibold mb-4">Professional Verification Queue</h2>
          <div className="space-y-3">
            {pros.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] p-4">
                <div>
                  <p className="font-medium text-sm">{p.user.fullName} ({p.user.email})</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {p.professionalType} • {p.qualification} • {p.experienceYears} yrs • Status: <strong>{p.verificationStatus}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateProStatus(p.id, "VERIFIED")}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    onClick={() => updateProStatus(p.id, "REJECTED")}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Material Database */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
          <h2 className="font-semibold mb-4">Material Price Database</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {materials.map((m) => (
              <div key={m.id} className="rounded-xl border border-[var(--border-subtle)] p-4">
                <p className="font-medium text-sm">{m.name}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  ${m.prices[0]?.unitPrice?.toFixed(2) ?? "—"} / {m.unit}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
