import Link from "next/link";
import { Compass } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-semibold tracking-wider">
              <Compass className="h-5 w-5" />
              <span>BUILDTRA</span>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              AI-powered construction planning, material estimation, interior design, and verified
              architectural &amp; interior professionals.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Platform</h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
              <li><Link href="/#features" className="hover:text-[var(--text-primary)]">Material Estimation</Link></li>
              <li><Link href="/#interior" className="hover:text-[var(--text-primary)]">AI Interior Design</Link></li>
              <li><Link href="/#furniture" className="hover:text-[var(--text-primary)]">Furniture Engine</Link></li>
              <li><Link href="/professionals" className="hover:text-[var(--text-primary)]">Find Professionals</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold">For Professionals</h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
              <li><Link href="/signup?role=PROFESSIONAL" className="hover:text-[var(--text-primary)]">Join as Architect / Designer</Link></li>
              <li><Link href="/login" className="hover:text-[var(--text-primary)]">Professional Login</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Legal &amp; Privacy</h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
              <li><Link href="/privacy" className="hover:text-[var(--text-primary)]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[var(--text-primary)]">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-[var(--border-subtle)] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
          <p>&copy; 2026 BUILDTRA. All rights reserved.</p>
          <p>
            AI-generated estimates are preliminary. Always verify with a qualified architect or
            structural engineer before construction.
          </p>
        </div>
      </div>
    </footer>
  );
}
