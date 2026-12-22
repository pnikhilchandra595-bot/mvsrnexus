"use client";

import { useEffect, useState } from "react";

interface ToastItem {
  id: number;
  message: string;
}

export function showToast(message: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("nexus:toast", { detail: { message } }));
  }
}

export function ToastHost() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<{ message: string }>;
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-3), { id, message: custom.detail.message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2800);
    };
    window.addEventListener("nexus:toast", handler);
    return () => window.removeEventListener("nexus:toast", handler);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[95] flex flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="toast-enter rounded-lg border px-4 py-2.5 text-xs font-semibold shadow-xl backdrop-blur-md"
          style={{
            borderColor: "var(--accent-helium)",
            backgroundColor: "var(--bg-elevated)",
            color: "var(--text-teal)",
          }}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
