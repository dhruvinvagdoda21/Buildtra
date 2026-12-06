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
import { AiAssistantWidget } from "@/components/AiAssistantWidget";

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

  // Interior Design state
  const [intRoom, setIntRoom] = useState("Living Room");
  const [intStyle, setIntStyle] = useState("Modern");
  const [intBudget, setIntBudget] = useState("150000");
  const [intResult, setIntResult] = useState<{ concept: string; layoutNotes: string; lightingNotes: string; materialsNotes: string; colourPalette: { primary: string; secondary: string; accent: string; ceiling: string } } | null>(null);

  // Professionals & Bookings state
  const [proCity, setProCity] = useState("");
  const [pros, setPros] = useState<Array<{ id: string; professionalType: string; specialization: string; experienceYears: number; averageRating: number; user: { id: string; fullName: string; phone: string | null; email: string; city: string | null }; locations: { city: string; area: string }[] }>>([]);
  const [userMessages, setUserMessages] = useState<Array<{ id: string; content: string; createdAt: string; sender: { id: string; fullName: string }; receiver: { id: string; fullName: string } }>>([]);
  const [msgReceiverId, setMsgReceiverId] = useState("");
  const [msgText, setMsgText] = useState("");
  const [directoryUsers, setDirectoryUsers] = useState<Array<{ id: string; fullName: string; role: string; city: string | null }>>([]);
  const [rateProId, setRateProId] = useState("");
  const [rateStars, setRateStars] = useState("5");
  const [rateComment, setRateComment] = useState("");
  const [shareProjectId, setShareProjectId] = useState("");
  const [shareProId, setShareProId] = useState("");
  const [bookingsList, setBookingsList] = useState<Array<{ id: string; service: string; status: string; preferredDate: string; preferredTime: string; professional?: { user: { fullName: string } } }>>([]);
  const [bookingProId, setBookingProId] = useState("");
  const [portfolioPro, setPortfolioPro] = useState<{ name: string; type: string } | null>(null);
  const [bookingService, setBookingService] = useState("Full-home design");
  const [bookingDesc, setBookingDesc] = useState("");
  const [bookingDate, setBookingDate] = useState("2026-12-15");

  useEffect(() => {
    loadProjects();
    loadProfessionals();
    loadBookings();
    loadUserMessages();
    loadDirectory();
  }, []);

  async function loadDirectory() {
    const res = await fetch("/api/users/directory");
    if (res.ok) {
      const d = await res.json();
      setDirectoryUsers(d.users || []);
    }
  }

  async function handleRatePro(e: React.FormEvent) {
    e.preventDefault();
    if (!rateProId) return;
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        professionalId: rateProId,
        rating: Number(rateStars),
        comment: rateComment || "Great architectural & design work!",
      }),
    });
    if (res.ok) {
      setRateProId("");
      setRateComment("");
      setStatusMsg("Thank you! Your rating has been submitted.");
      await loadProfessionals(proCity);
    }
  }

  async function handleDeleteProject(id: string) {
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      setStatusMsg("Project deleted.");
      if (selectedProjectId === id) setSelectedProjectId("");
      await loadProjects();
    }
  }

  async function handleShareProject(e: React.FormEvent) {
    e.preventDefault();
    const proj = projects.find((p) => p.id === shareProjectId);
    if (!proj || !shareProId) return;
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        professionalId: shareProId,
        projectId: proj.id,
        service: "Project Plan & Area Consultation",
        description: `Project: ${proj.name} | Plot: ${proj.plotAreaSqFt} sq ft | Built-up: ${proj.builtUpAreaSqFt} sq ft | Floors: ${proj.floors} | City: ${proj.city}`,
        preferredDate: new Date().toISOString().split("T")[0],
        preferredTime: "11:00 AM",
      }),
    });
    if (res.ok) {
      setShareProjectId("");
      setShareProId("");
      setStatusMsg(`Project "${proj.name}" shared with the selected Architect & Designer!`);
      await loadBookings();
    }
  }

  async function loadUserMessages() {
    const res = await fetch("/api/messages");
    if (res.ok) {
      const d = await res.json();
      setUserMessages(d.messages || []);
    }
  }

  async function handleUserSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!msgReceiverId || !msgText.trim()) return;
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId: msgReceiverId, content: msgText.trim() }),
    });
    if (res.ok) {
      setMsgText("");
      await loadUserMessages();
    }
  }

  async function loadProfessionals(cityFilter = "") {
    const q = cityFilter ? `?city=${encodeURIComponent(cityFilter)}` : "";
    const res = await fetch(`/api/professionals${q}`);
    if (res.ok) {
      const d = await res.json();
      setPros(d.professionals || []);
    }
  }

  async function loadBookings() {
    const res = await fetch("/api/bookings");
    if (res.ok) {
      const d = await res.json();
      setBookingsList(d.bookings || []);
    }
  }

  async function handleGenerateInterior(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/ai/interior", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: selectedProjectId || undefined,
        roomType: intRoom,
        roomLengthFt: Number(roomLen),
        roomWidthFt: Number(roomWid),
        budget: Number(intBudget),
        style: intStyle,
      }),
    });
    const d = await res.json();
    if (res.ok) setIntResult(d.design);
  }

  async function handleCreateBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingProId) return;
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        professionalId: bookingProId,
        projectId: selectedProjectId || undefined,
        service: bookingService,
        description: bookingDesc || "Consultation request",
        preferredDate: bookingDate,
        preferredTime: "11:00 AM",
      }),
    });
    if (res.ok) {
      setBookingProId("");
      setBookingDesc("");
      setStatusMsg("Consultation booking requested successfully.");
      await loadBookings();
      setActiveTab("bookings");
    }
  }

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

            {shareProjectId && (
              <form onSubmit={handleShareProject} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
                <h3 className="font-semibold text-sm">Share Project &amp; Sq Ft Details with Architect / Designer</h3>
                <select
                  value={shareProId}
                  onChange={(e) => setShareProId(e.target.value)}
                  required
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
                >
                  <option value="">Select Architect / Designer...</option>
                  {pros.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.user.fullName} ({p.professionalType.replace("_", " ")})
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <button type="submit" className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900">
                    Send Project Details
                  </button>
                  <button type="button" onClick={() => setShareProjectId("")} className="rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-xs">
                    Cancel
                  </button>
                </div>
              </form>
            )}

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
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold">{p.name}</h3>
                    <span className="text-xs text-[var(--text-secondary)]">{p.city}</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Plot: {p.plotAreaSqFt} sq ft • Built-up: {p.builtUpAreaSqFt} sq ft • Floors: {p.floors}
                  </p>
                  <div className="mt-3 flex gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => setShareProjectId(p.id)}
                      className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900"
                    >
                      Share with Architect / Designer
                    </button>
                    <button
                      onClick={() => handleDeleteProject(p.id)}
                      className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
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

        {activeTab === "interior" && (
          <div className="space-y-6 max-w-3xl">
            <h1 className="text-2xl font-semibold">AI Interior Design</h1>
            <form onSubmit={handleGenerateInterior} className="grid grid-cols-1 gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium mb-1">Room Type</label>
                <input value={intRoom} onChange={(e) => setIntRoom(e.target.value)} className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Style</label>
                <select value={intStyle} onChange={(e) => setIntStyle(e.target.value)} className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm">
                  {["Modern", "Minimalist", "Luxury", "Traditional", "Scandinavian", "Industrial", "Contemporary"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Budget (₹)</label>
                <input type="number" value={intBudget} onChange={(e) => setIntBudget(e.target.value)} className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm" />
              </div>
              <button type="submit" className="sm:col-span-3 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900">
                Generate Interior Concept
              </button>
            </form>
            {intResult && (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3 text-sm">
                <p><strong>Concept:</strong> {intResult.concept}</p>
                <p><strong>Layout:</strong> {intResult.layoutNotes}</p>
                <p><strong>Lighting:</strong> {intResult.lightingNotes}</p>
                <p><strong>Materials:</strong> {intResult.materialsNotes}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "professionals" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="text-2xl font-semibold">Nearby Architects &amp; Interior Designers</h1>
              <div className="flex gap-2">
                <input
                  value={proCity}
                  onChange={(e) => setProCity(e.target.value)}
                  placeholder="Filter by city..."
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-sm"
                />
                <button onClick={() => loadProfessionals(proCity)} className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900">
                  Search
                </button>
              </div>
            </div>

            {bookingProId && (
              <form onSubmit={handleCreateBooking} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3 max-w-xl">
                <h3 className="font-semibold text-sm">Request Consultation</h3>
                <input value={bookingService} onChange={(e) => setBookingService(e.target.value)} placeholder="Service" className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm" />
                <input type="date" value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm" />
                <textarea value={bookingDesc} onChange={(e) => setBookingDesc(e.target.value)} placeholder="Describe your project..." className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm" />
                <div className="flex gap-2">
                  <button type="submit" className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900">Submit Booking</button>
                  <button type="button" onClick={() => setBookingProId("")} className="rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-xs">Cancel</button>
                </div>
              </form>
            )}

            {portfolioPro && (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{portfolioPro.name} — Previous Work (Demo)</h3>
                    <p className="text-xs text-[var(--text-secondary)]">{portfolioPro.type.replace("_", " ")} • Sample completed projects &amp; cost breakdown</p>
                  </div>
                  <button onClick={() => setPortfolioPro(null)} className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs">Close</button>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {[
                    {
                      title: "3 BHK Modern Residence — Jaipur",
                      img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80",
                      total: 1850000,
                      breakdown: [
                        { label: "Civil & Structural", cost: 920000 },
                        { label: "Interior Woodwork & Modular", cost: 480000 },
                        { label: "Flooring, Paint & Lighting", cost: 270000 },
                        { label: "Furniture & Decor", cost: 180000 },
                      ],
                    },
                    {
                      title: "Minimalist Living & Kitchen — Austin",
                      img: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600&q=80",
                      total: 740000,
                      breakdown: [
                        { label: "Modular Kitchen & Cabinetry", cost: 320000 },
                        { label: "Custom Sofa & Dining", cost: 210000 },
                        { label: "Lighting & False Ceiling", cost: 120000 },
                        { label: "Wall Finishes & Colour", cost: 90000 },
                      ],
                    },
                  ].map((work) => (
                    <div key={work.title} className="rounded-xl border border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-primary)]">
                      <img src={work.img} alt={work.title} className="h-44 w-full object-cover" />
                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-sm">{work.title}</h4>
                          <span className="font-mono text-xs font-semibold text-[var(--accent-warm)]">{formatCurrency(work.total)}</span>
                        </div>
                        <div className="space-y-1 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                          {work.breakdown.map((b) => (
                            <div key={b.label} className="flex justify-between">
                              <span>{b.label}</span>
                              <span className="font-mono">{formatCurrency(b.cost)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {rateProId && (
              <form onSubmit={handleRatePro} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3 max-w-xl">
                <h3 className="font-semibold text-sm">Rate Architect / Designer</h3>
                <select value={rateStars} onChange={(e) => setRateStars(e.target.value)} className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm">
                  <option value="5">5 ★ — Excellent</option>
                  <option value="4">4 ★ — Very Good</option>
                  <option value="3">3 ★ — Good</option>
                  <option value="2">2 ★ — Fair</option>
                  <option value="1">1 ★ — Poor</option>
                </select>
                <input value={rateComment} onChange={(e) => setRateComment(e.target.value)} placeholder="Write your review..." required className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm" />
                <div className="flex gap-2">
                  <button type="submit" className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900">Submit Rating</button>
                  <button type="button" onClick={() => setRateProId("")} className="rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-xs">Cancel</button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {pros.map((p) => (
                <div key={p.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="font-semibold">{p.user.fullName}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">{p.professionalType.replace("_", " ")} • {p.experienceYears} yrs exp</p>
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">{p.specialization}</p>
                    <p className="mt-2 text-xs text-[var(--text-secondary)]">{p.locations[0]?.city || p.user.city || "Remote"} • ★ {p.averageRating.toFixed(1)}</p>
                    <p className="mt-1.5 text-xs text-[var(--text-secondary)]">📞 {p.user.phone || "+91 98765 43210"} • ✉️ {p.user.email}</p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => setPortfolioPro({ name: p.user.fullName, type: p.professionalType })}
                      className="flex-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-2 text-xs font-medium hover:bg-[var(--bg-secondary)]"
                    >
                      Past Work
                    </button>
                    <button
                      onClick={() => setRateProId(p.id)}
                      className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-2 text-xs font-medium hover:bg-[var(--bg-secondary)]"
                    >
                      Rate ★
                    </button>
                    <button
                      onClick={() => setBookingProId(p.id)}
                      className="flex-1 rounded-lg bg-stone-900 px-2.5 py-2 text-xs font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900"
                    >
                      Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "bookings" && (
          <div className="space-y-6">
            <h1 className="text-2xl font-semibold">My Bookings</h1>
            {bookingsList.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">No bookings yet. Go to Find Professionals to book a consultation.</p>
            ) : (
              <div className="space-y-3">
                {bookingsList.map((b) => (
                  <div key={b.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{b.service} — {b.professional?.user?.fullName || "Professional"}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{new Date(b.preferredDate).toLocaleDateString()} • {b.preferredTime}</p>
                    </div>
                    <span className="rounded-full bg-[var(--bg-secondary)] px-3 py-1 text-xs font-medium">{b.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "messages" && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4 max-w-3xl">
            <h2 className="text-xl font-semibold">Messages</h2>
            <form onSubmit={handleUserSendMessage} className="flex flex-wrap gap-2">
              <select
                value={msgReceiverId}
                onChange={(e) => setMsgReceiverId(e.target.value)}
                required
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
              >
                <option value="">Select User or Architect / Designer...</option>
                {directoryUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.fullName} ({u.role === "PROFESSIONAL" ? "Architect & Designer" : "Homeowner"})
                  </option>
                ))}
              </select>
              <input
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder="Write a message..."
                required
                className="flex-1 min-w-[200px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
              />
              <button type="submit" className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900">
                Send
              </button>
            </form>

            {userMessages.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">No messages yet. Select a professional above to start a conversation.</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto pt-2">
                {userMessages.map((m) => (
                  <div key={m.id} className="rounded-xl border border-[var(--border-subtle)] p-3 text-sm">
                    <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                      <span className="font-medium text-[var(--text-primary)]">{m.sender.fullName} → {m.receiver.fullName}</span>
                      <span>{new Date(m.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="mt-1">{m.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
      <AiAssistantWidget />
    </div>
  );
}
