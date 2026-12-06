"use client";

import React, { useState } from "react";
import { Sparkles, X, Send } from "lucide-react";

export function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: "user" | "ai"; text: string }>>([
    {
      role: "ai",
      text: "Hi! Ask me about construction costs (₹/sq ft), interior design, materials, or market value.",
    },
  ]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userText = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: data.reply || "Unable to answer right now." },
      ]);
    } catch {
      setMessages((prev) => [...prev, { role: "ai", text: "Network error. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-80 sm:w-96 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between bg-stone-900 px-4 py-3 text-stone-50 dark:bg-stone-100 dark:text-stone-900">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="h-4 w-4" />
              <span>BUILDTRA AI Assistant</span>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close AI Assistant">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="h-72 overflow-y-auto p-3 space-y-2.5 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-xl px-3 py-2 whitespace-pre-line ${
                  m.role === "user"
                    ? "ml-8 bg-stone-900 text-stone-50 dark:bg-stone-100 dark:text-stone-900"
                    : "mr-8 bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && <p className="text-[var(--text-secondary)]">Thinking...</p>}
          </div>

          <form onSubmit={handleSend} className="flex gap-2 border-t border-[var(--border-subtle)] p-2.5">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about cost, design, market value..."
              className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-stone-900 px-3 py-1.5 text-stone-50 dark:bg-stone-100 dark:text-stone-900"
              aria-label="Send message"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-stone-900 px-4 py-3 text-sm font-medium text-stone-50 shadow-lg hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900"
        >
          <Sparkles className="h-4 w-4" />
          <span>Ask AI</span>
        </button>
      )}
    </div>
  );
}
