"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FolderPlus,
  Upload,
  Calculator,
  Sparkles,
  Sofa,
  Palette,
  Users,
  MessageSquare,
  Calendar,
  LogOut,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

type Tab =
  | "overview"
  | "projects"
  | "estimate"
  | "interior"
  | "furniture"
  | "colours"
  | "professionals"
  | "bookings"
  | "messages";

interface Project {
  id: string;
  name: string;
  propertyType: string;
  plotAreaSqFt: number;
  builtUpAreaSqFt: number;
  floors: number;
  bedrooms: number;
  bathrooms: number;
  city: string;
  preferredStyle: string;
  materialEstimates?: { totalCost: number; items: EstimateItem[]; assumptions: string; notice: string }[];
}

interface EstimateItem {
  material: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  estimatedCost: number;
  wastagePct: number;
}

export default function UserDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");

  // Create Project state
  const [projName, setProjName] = useState("");
  const [plotArea, setPlotArea] = useState("2400");
  const [builtUpArea, setBuiltUpArea] = useState("1800");
  const [floors, setFloors] = useState("2");
  const [city, setCity] = useState("Austin");

  // Material Estimate state
  const [estimate, setEstimate] = useState<{ items: EstimateItem[]; totalCost: number; assumptions: string; notice: string } | null>(null);
  const [estimating, setEstimating] = useState(false);

  // Furniture Engine state
  const [roomLen, setRoomLen] = useState("16");
  const [roomWid, setRoomWid] = useState("12");
  const [furnitureList, setFurnitureList] = useState<Array<{ id: string; name: string; category: string; lengthFt: number; widthFt: number; style: string; colour: string; estimatedPrice: number; fitReason: string }>>([]);

  // Colour Engine state
  const [primaryHex, setPrimaryHex] = useState("#F5F5F4");
  const [secondaryHex, setSecondaryHex] = useState("#44403C");
  const [accentHex, setAccentHex] = useState("#B45309");

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    setLoading(true);
    try {
      const res = await fetch("/api/projects");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      const list = data.projects || [];
      setProjects(list);
      if (list.length > 0 && !selectedProjectId) {
        setSelectedProjectId(list[0].id);
        if (list[0].materialEstimates?.[0]) {
          setEstimate(list[0].materialEstimates[0]);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: projName,
        propertyType: "Residential",
        plotAreaSqFt: Number(plotArea),
        builtUpAreaSqFt: Number(builtUpArea),
        floors: Number(floors),
        city,
      }),
    });
    if (res.ok) {
      setProjName("");
      setStatusMsg("Project created successfully.");
      await loadProjects();
    }
  }

  async function handleRunEstimate() {
    if (!selectedProjectId) return;
    setEstimating(true);
    try {
      const res = await fetch(`/api/projects/${selectedProjectId}/material-estimate`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok) {
        setEstimate(data.estimate);
        setStatusMsg("Preliminary material estimate generated.");
      }
    } finally {
      setEstimating(false);
    }
  }

  async function handleFindFurniture(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/ai/furniture", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomType: "Living Room",
        roomLengthFt: Number(roomLen),
        roomWidthFt: Number(roomWid),
      }),
    });
    const data = await res.json();
    setFurnitureList(data.recommendations || []);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  const navItems: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Dashboard", icon: LayoutDashboard },
    { id: "projects", label: "My Projects", icon: FolderPlus },
    { id: "estimate", label: "Material Estimate", icon: Calculator },
    { id: "interior", label: "Interior Design", icon: Sparkles },
    { id: "furniture", label: "Furniture", icon: Sofa },
    { id: "colours", label: "Colour Engine", icon: Palette },
    { id: "professionals", label: "Find Professionals", icon: Users },
    { id: "bookings", label: "Bookings", icon: Calendar },
    { id: "messages", label: "Messages", icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen flex bg-[var(--bg-primary)]">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 md:flex md:flex-col justify-between">
        <div>
          <div className="px-3 py-2 font-semibold tracking-wider text-lg">BUILDTRA</div>
          <nav className="mt-6 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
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
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
        {statusMsg && (
          <div className="mb-6 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>{statusMsg}</span>
          </div>
        )}

        {activeTab === "overview" && (
          <div className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">Homeowner Workspace</h1>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                <p className="text-xs text-[var(--text-secondary)]">Active Projects</p>
                <p className="mt-1 text-2xl font-semibold">{loading ? "..." : projects.length}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                <p className="text-xs text-[var(--text-secondary)]">Latest Material Estimate</p>
                <p className="mt-1 text-2xl font-semibold">
                  {estimate ? formatCurrency(estimate.totalCost) : "—"}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                <p className="text-xs text-[var(--text-secondary)]">Saved Designs</p>
                <p className="mt-1 text-2xl font-semibold">0</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                <p className="text-xs text-[var(--text-secondary)]">Upcoming Bookings</p>
                <p className="mt-1 text-2xl font-semibold">0</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "projects" && (
          <div className="space-y-6 max-w-3xl">
            <h1 className="text-2xl font-semibold">Create &amp; Manage Projects</h1>
            <form onSubmit={handleCreateProject} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium mb-1">Project Name *</label>
                  <input
                    required
                    value={projName}
                    onChange={(e) => setProjName(e.target.value)}
                    placeholder="e.g. Oakridge Villa"
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">City *</label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Plot Area (sq ft)</label>
                  <input
                    type="number"
                    required
                    value={plotArea}
                    onChange={(e) => setPlotArea(e.target.value)}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Built-up Area (sq ft)</label>
                  <input
                    type="number"
                    required
                    value={builtUpArea}
                    onChange={(e) => setBuiltUpArea(e.target.value)}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900"
              >
                Create Project
              </button>
            </form>

            <div className="space-y-3">
              {projects.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedProjectId(p.id)}
                  className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                    selectedProjectId === p.id
                      ? "border-stone-900 bg-[var(--bg-card)] dark:border-stone-100"
                      : "border-[var(--border-subtle)] bg-[var(--bg-card)]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{p.name}</h3>
                    <span className="text-xs text-[var(--text-secondary)]">{p.city}</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Built-up: {p.builtUpAreaSqFt} sq ft • Floors: {p.floors}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "estimate" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold">Preliminary Material Estimate</h1>
                <p className="text-sm text-[var(--text-secondary)]">
                  Calculated from admin-maintained database prices.
                </p>
              </div>
              <button
                onClick={handleRunEstimate}
                disabled={estimating || !selectedProjectId}
                className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900"
              >
                {estimating ? "Calculating..." : "Generate Estimate"}
              </button>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                AI-generated preliminary estimate — verify with a qualified architect/engineer before
                purchasing materials or beginning construction.
              </span>
            </div>

            {estimate && (
              <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3">Material</th>
                      <th className="px-4 py-3 text-right">Quantity</th>
                      <th className="px-4 py-3">Unit</th>
                      <th className="px-4 py-3 text-right">Estimated Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {estimate.items.map((item) => (
                      <tr key={item.material}>
                        <td className="px-4 py-3 font-medium">{item.material}</td>
                        <td className="px-4 py-3 text-right font-mono">{item.quantity.toLocaleString()}</td>
                        <td className="px-4 py-3 text-[var(--text-secondary)]">{item.unit}</td>
                        <td className="px-4 py-3 text-right font-mono">{formatCurrency(item.estimatedCost)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] font-semibold">
                    <tr>
                      <td colSpan={3} className="px-4 py-3">Total Estimated Material Cost</td>
                      <td className="px-4 py-3 text-right font-mono">{formatCurrency(estimate.totalCost)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "furniture" && (
          <div className="space-y-6">
            <h1 className="text-2xl font-semibold">Space-Fit Furniture Engine</h1>
            <form onSubmit={handleFindFurniture} className="flex flex-wrap items-end gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <div>
                <label className="block text-xs font-medium mb-1">Room Length (ft)</label>
                <input
                  type="number"
                  value={roomLen}
                  onChange={(e) => setRoomLen(e.target.value)}
                  className="w-32 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Room Width (ft)</label>
                <input
                  type="number"
                  value={roomWid}
                  onChange={(e) => setRoomWid(e.target.value)}
                  className="w-32 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900"
              >
                Find Fitting Furniture
              </button>
            </form>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {furnitureList.map((f) => (
                <div key={f.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                  <span className="text-xs font-medium text-[var(--accent-warm)]">{f.category}</span>
                  <h3 className="mt-1 font-semibold">{f.name}</h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {f.lengthFt}ft × {f.widthFt}ft • {f.style} • {f.colour}
                  </p>
                  <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">{f.fitReason}</p>
                  <p className="mt-3 font-mono text-sm font-semibold">{formatCurrency(f.estimatedPrice)}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "colours" && (
          <div className="space-y-6 max-w-3xl">
            <h1 className="text-2xl font-semibold">Interactive Colour Engine</h1>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Primary Wall</label>
                <input type="color" value={primaryHex} onChange={(e) => setPrimaryHex(e.target.value)} className="h-12 w-full rounded-lg cursor-pointer" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Secondary</label>
                <input type="color" value={secondaryHex} onChange={(e) => setSecondaryHex(e.target.value)} className="h-12 w-full rounded-lg cursor-pointer" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Accent</label>
                <input type="color" value={accentHex} onChange={(e) => setAccentHex(e.target.value)} className="h-12 w-full rounded-lg cursor-pointer" />
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] p-8" style={{ backgroundColor: primaryHex }}>
              <div className="rounded-xl p-6 text-white" style={{ backgroundColor: secondaryHex }}>
                <p className="text-sm font-semibold">Live Palette Preview</p>
                <div className="mt-4 inline-block rounded-lg px-4 py-2 text-xs font-medium text-white" style={{ backgroundColor: accentHex }}>
                  Accent Element
                </div>
              </div>
            </div>
          </div>
        )}

        {(activeTab === "interior" || activeTab === "professionals" || activeTab === "bookings" || activeTab === "messages") && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8">
            <h2 className="text-xl font-semibold capitalize">{activeTab}</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Connected to backend APIs (`/api/ai/interior`, `/api/professionals`, `/api/bookings`, `/api/messages`).
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
