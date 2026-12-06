import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto max-w-3xl px-4 py-16 space-y-6">
        <h1 className="text-3xl font-semibold tracking-tight">Privacy Policy</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          BUILDTRA respects your privacy. We collect only the information needed to provide
          construction planning, material estimation, interior design, and professional discovery.
        </p>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Location Data</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Location (city, area, pincode, or optional browser location) is used solely to find
            nearby verified Architects &amp; Interior Designers and estimate approximate distance.
            We never continuously track users or publicly expose exact residential addresses.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Account &amp; Data Deletion</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            You may export or permanently delete your account and associated project files at any
            time from your dashboard settings.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
