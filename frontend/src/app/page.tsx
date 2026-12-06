import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HeroScrollStory } from "@/components/HeroScrollStory";
import {
  Calculator,
  Sofa,
  Palette,
  Building2,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const STEPS = [
  { num: "01", title: "Upload Plan", desc: "Upload your floor plan (PDF, JPG, PNG) or start from property dimensions." },
  { num: "02", title: "Enter Property Details", desc: "Specify plot area, built-up area, floors, bedrooms, and target budget." },
  { num: "03", title: "AI Analyzes", desc: "Extract rooms and dimensions where detectable, with full manual verification." },
  { num: "04", title: "Get Designs & Estimates", desc: "Review preliminary material quantities, interior concepts, furniture & colours." },
  { num: "05", title: "Connect With Professionals", desc: "Discover nearby verified architects & interior designers and book consultations." },
];

const FAQS = [
  {
    q: "Are the material quantities certified engineering figures?",
    a: "No. All material quantities and costs are AI-generated preliminary estimates based on standard architectural ratios and admin-maintained pricing. Always verify with a qualified architect or structural engineer before purchasing materials.",
  },
  {
    q: "How are Architects & Interior Designers verified?",
    a: "BUILDTRA uses a single combined Architect & Designer role. Every professional submits their qualifications, experience, and license/registration details for manual Admin review before receiving the Verified Professional badge.",
  },
  {
    q: "Is browser location permission mandatory?",
    a: "No. You can enter your city, area, and pincode manually. We never continuously track your location or expose your exact residential address.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)]">
      <Navbar />

      <main className="flex-1">
        {/* Scroll-driven Hero */}
        <HeroScrollStory />

        {/* Features Grid */}
        <section id="features" className="border-t border-[var(--border-subtle)] py-20 bg-[var(--bg-secondary)]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent-warm)]">
                Platform Capabilities
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Everything you need from blueprint to move-in.
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
                <Calculator className="h-6 w-6 text-[var(--accent-warm)]" />
                <h3 className="mt-4 text-lg font-semibold">Construction Material Estimation</h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Estimate cement, sand, steel, bricks/blocks, tiles, paint, and flooring with
                  wastage assumptions and database-backed pricing. Always clearly labeled as
                  preliminary estimates.
                </p>
              </div>

              <div id="interior" className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
                <Building2 className="h-6 w-6 text-[var(--accent-warm)]" />
                <h3 className="mt-4 text-lg font-semibold">AI Interior Design</h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Generate structured design concepts, layout recommendations, lighting plans, and
                  material palettes tailored to your room dimensions, style, and budget.
                </p>
              </div>

              <div id="furniture" className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
                <Sofa className="h-6 w-6 text-[var(--accent-warm)]" />
                <h3 className="mt-4 text-lg font-semibold">Space-Fit Furniture Engine</h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Recommends sofas, beds, dining tables, wardrobes, and desks that actually fit
                  your room dimensions with proper movement clearance.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
                <Palette className="h-6 w-6 text-[var(--accent-warm)]" />
                <h3 className="mt-4 text-lg font-semibold">Interior &amp; Exterior Colour Engines</h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Interactive primary, secondary, accent, and ceiling colour palettes plus exterior
                  facade recommendations based on lighting, style, and contrast.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
                <ShieldCheck className="h-6 w-6 text-[var(--accent-warm)]" />
                <h3 className="mt-4 text-lg font-semibold">Verified Professionals</h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Search nearby verified Architects &amp; Interior Designers, review portfolios,
                  request consultations, book meetings, and message securely.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
                <CheckCircle2 className="h-6 w-6 text-[var(--accent-warm)]" />
                <h3 className="mt-4 text-lg font-semibold">Transparent AI Safety</h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  We never fabricate measurements or claim structural safety. Uncertain plan
                  dimensions are flagged for your verification.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-t border-[var(--border-subtle)] py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">How It Works</h2>
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
              {STEPS.map((step) => (
                <div
                  key={step.num}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5"
                >
                  <span className="font-mono text-xs font-semibold text-[var(--accent-warm)]">
                    {step.num}
                  </span>
                  <h3 className="mt-2 font-semibold">{step.title}</h3>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About & FAQ */}
        <section id="about" className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight">About BUILDTRA</h2>
              <p className="mt-4 text-[var(--text-secondary)] leading-relaxed">
                BUILDTRA brings together homeowners, property owners, and verified architectural &amp;
                interior design professionals in one cohesive workspace. From preliminary material
                estimation to space-aware furniture and colour planning, every tool is built for
                clarity, accuracy, and real-world execution.
              </p>
            </div>
            <div id="faq" className="space-y-4">
              <h2 className="text-2xl font-semibold tracking-tight">Frequently Asked Questions</h2>
              {FAQS.map((item) => (
                <div
                  key={item.q}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4"
                >
                  <h3 className="font-medium text-sm">{item.q}</h3>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-[var(--border-subtle)] py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Your Space. Smarter From the Start.
            </h2>
            <p className="mt-3 text-base text-[var(--text-secondary)]">
              Plan your construction, design your interiors, and connect with professionals — all in
              one place.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-6 py-3 text-sm font-medium text-stone-50 hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900"
              >
                Start Your Project
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/professionals"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-6 py-3 text-sm font-medium hover:bg-[var(--bg-secondary)]"
              >
                Explore Professionals
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
