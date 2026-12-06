"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import { ArrowRight, Layers, Ruler, Sparkles, Home } from "lucide-react";

const STAGES = [
  { label: "START WITH YOUR PLAN", sub: "Upload floor plans or enter plot & built-up dimensions", icon: Layers },
  { label: "UNDERSTAND YOUR SPACE", sub: "Extract rooms, openings, and preliminary material quantities", icon: Ruler },
  { label: "DESIGN YOUR HOME", sub: "AI interior concepts, space-fit furniture, and colour palettes", icon: Sparkles },
  { label: "BUILD WITH CONFIDENCE", sub: "Connect with verified architects & interior designers nearby", icon: Home },
];

export function HeroScrollStory() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const [activeStage, setActiveStage] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest < 0.25) setActiveStage(0);
    else if (latest < 0.5) setActiveStage(1);
    else if (latest < 0.75) setActiveStage(2);
    else setActiveStage(3);
  });

  const wallOpacity = useTransform(scrollYProgress, [0.15, 0.4], [0, 1]);
  const interiorOpacity = useTransform(scrollYProgress, [0.4, 0.65], [0, 1]);
  const finishOpacity = useTransform(scrollYProgress, [0.65, 0.9], [0, 1]);

  const StageIcon = STAGES[activeStage].icon;

  return (
    <section ref={containerRef} className="relative min-h-[220vh] bg-[var(--bg-primary)] bg-blueprint-grid">
      <div className="sticky top-16 flex min-h-[calc(100vh-4rem)] items-center py-12">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-medium tracking-wider uppercase text-[var(--text-secondary)]">
              <StageIcon className="h-3.5 w-3.5" />
              <span>{STAGES[activeStage].label}</span>
            </div>

            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl leading-[1.08]">
              Design. Estimate. Build. Furnish. — All in One Place.
            </h1>

            <p className="max-w-xl text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              AI-powered construction planning and interior design for smarter homes, better decisions,
              and connected professionals.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-6 py-3 text-sm font-medium text-stone-50 transition-all hover:bg-stone-800 hover:-translate-y-0.5 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-200"
              >
                Start Your Project
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/#features"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-6 py-3 text-sm font-medium transition-colors hover:bg-[var(--bg-secondary)]"
              >
                Explore Features
              </Link>
            </div>

            <div className="pt-4 grid grid-cols-4 gap-2 border-t border-[var(--border-subtle)]">
              {STAGES.map((s, idx) => (
                <div
                  key={s.label}
                  className={`pt-2 text-xs transition-colors ${
                    idx === activeStage
                      ? "font-semibold text-[var(--text-primary)] border-t-2 border-stone-900 dark:border-stone-100 -mt-[1px]"
                      : "text-[var(--text-secondary)]"
                  }`}
                >
                  0{idx + 1}. {s.label.split(" ")[0]}
                </div>
              ))}
            </div>
          </div>

          {/* Right Architectural Progression Visual */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm">
              <div className="flex items-center justify-between text-xs font-mono text-[var(--text-secondary)] mb-4">
                <span>BLUEPRINT → STRUCTURE → INTERIOR → HOME</span>
                <span>{Math.round(((activeStage + 1) / 4) * 100)}%</span>
              </div>

              <svg viewBox="0 0 400 280" className="h-full w-full" role="img" aria-label="Architectural progression from floor plan to finished home">
                {/* Base Blueprint Grid & Outer Plan */}
                <rect x="30" y="30" width="340" height="210" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1="200" y1="30" x2="200" y2="240" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="3 3" />
                <line x1="30" y1="140" x2="370" y2="140" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="3 3" />
                <text x="40" y="48" fontSize="9" fill="currentColor" opacity="0.5" fontFamily="monospace">LIVING 18&apos; × 14&apos;</text>
                <text x="210" y="48" fontSize="9" fill="currentColor" opacity="0.5" fontFamily="monospace">KITCHEN 14&apos; × 12&apos;</text>
                <text x="40" y="158" fontSize="9" fill="currentColor" opacity="0.5" fontFamily="monospace">MASTER 16&apos; × 13&apos;</text>

                {/* Stage 2: Structural Walls */}
                <motion.g style={{ opacity: wallOpacity }}>
                  <rect x="30" y="30" width="340" height="210" fill="none" stroke="currentColor" strokeWidth="4" />
                  <line x1="200" y1="30" x2="200" y2="180" stroke="currentColor" strokeWidth="3.5" />
                  <line x1="30" y1="140" x2="260" y2="140" stroke="currentColor" strokeWidth="3.5" />
                </motion.g>

                {/* Stage 3: Interior & Furniture */}
                <motion.g style={{ opacity: interiorOpacity }}>
                  {/* Sofa */}
                  <rect x="55" y="65" width="90" height="32" rx="4" fill="#d6d3d1" stroke="currentColor" strokeWidth="1.5" />
                  {/* Coffee Table */}
                  <rect x="75" y="105" width="50" height="20" rx="2" fill="#a8a29e" />
                  {/* Dining */}
                  <rect x="240" y="65" width="80" height="40" rx="3" fill="#d6d3d1" stroke="currentColor" strokeWidth="1.5" />
                  {/* Bed */}
                  <rect x="60" y="165" width="85" height="55" rx="4" fill="#e7e5e4" stroke="currentColor" strokeWidth="1.5" />
                </motion.g>

                {/* Stage 4: Warm Lighting & Colour Finish */}
                <motion.g style={{ opacity: finishOpacity }}>
                  <circle cx="100" cy="85" r="45" fill="#f59e0b" fillOpacity="0.14" />
                  <circle cx="280" cy="85" r="40" fill="#f59e0b" fillOpacity="0.14" />
                  <circle cx="102" cy="192" r="42" fill="#f59e0b" fillOpacity="0.14" />
                </motion.g>
              </svg>

              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                {STAGES[activeStage].sub}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
