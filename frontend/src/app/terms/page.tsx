import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto max-w-3xl px-4 py-16 space-y-6">
        <h1 className="text-3xl font-semibold tracking-tight">Terms of Service</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          By using BUILDTRA, you acknowledge that all AI-generated material estimates, plan
          analyses, and design recommendations are preliminary planning aids and do not replace
          licensed architectural or structural engineering judgment.
        </p>
      </main>
      <Footer />
    </div>
  );
}
