"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Search, MapPin, Star, BadgeCheck, Briefcase } from "lucide-react";

interface ProItem {
  id: string;
  professionalType: string;
  qualification: string;
  experienceYears: number;
  specialization: string;
  pricingInfo: string | null;
  averageRating: number;
  totalReviews: number;
  user: { id: string; fullName: string; city: string | null; area: string | null };
  locations: { city: string; area: string; serviceRadius: number }[];
  services: { category: string; serviceName: string; basePrice: number | null }[];
}

export default function ProfessionalsPage() {
  const [city, setCity] = useState("");
  const [type, setType] = useState("");
  const [professionals, setProfessionals] = useState<ProItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchPros() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (city.trim()) params.set("city", city.trim());
      if (type) params.set("type", type);
      const res = await fetch(`/api/professionals?${params.toString()}`);
      const data = await res.json();
      setProfessionals(data.professionals || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const params = new URLSearchParams();
    if (city.trim()) params.set("city", city.trim());
    if (type) params.set("type", type);
    void fetch(`/api/professionals?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setProfessionals(data.professionals || []);
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)]">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Verified Architects &amp; Designers</h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Discover admin-verified professionals near your project location.
            </p>
          </div>
          <Link
            href="/signup?role=PROFESSIONAL"
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2 text-sm font-medium hover:bg-[var(--bg-secondary)]"
          >
            <Briefcase className="h-4 w-4" />
            Join as a Professional
          </Link>
        </div>

        {/* Search & Filters */}
        <div className="mt-8 grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:grid-cols-4">
          <div className="sm:col-span-2 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchPros()}
              placeholder="Search by city (e.g. Austin)..."
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] pl-9 pr-3 py-2 text-sm outline-none"
            />
          </div>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm outline-none"
          >
            <option value="">All Disciplines</option>
            <option value="ARCHITECT">Architect</option>
            <option value="INTERIOR_DESIGNER">Interior Designer</option>
            <option value="BOTH">Both</option>
          </select>
          <button
            onClick={fetchPros}
            className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900"
          >
            Search
          </button>
        </div>

        {/* Results */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]" />
            ))}
          </div>
        ) : professionals.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-12 text-center">
            <p className="font-medium">No verified professionals found matching your filters.</p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Try clearing the city filter or selecting &quot;All Disciplines&quot;.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {professionals.map((pro) => (
              <div
                key={pro.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 transition-all hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-semibold text-lg">{pro.user.fullName}</h2>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {pro.professionalType.replace("_", " ")} • {pro.experienceYears} yrs exp
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      Verified
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-[var(--text-secondary)]">{pro.specialization}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {pro.services.slice(0, 3).map((s) => (
                      <span
                        key={s.serviceName}
                        className="rounded-md bg-[var(--bg-secondary)] px-2 py-1 text-xs text-[var(--text-secondary)]"
                      >
                        {s.serviceName}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3 text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {pro.locations[0]?.city || pro.user.city || "Remote"}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)]">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      {pro.averageRating.toFixed(1)} ({pro.totalReviews})
                    </span>
                  </div>
                  <Link
                    href="/dashboard"
                    className="rounded-lg bg-stone-900 px-3 py-1.5 font-medium text-stone-50 dark:bg-stone-100 dark:text-stone-900"
                  >
                    Request Consultation
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
