"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SEARCH_INDEX } from "@/lib/data/curriculum";
import { Search } from "lucide-react";

export function CommandSearch() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("nexus:open-search", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("nexus:open-search", onCustomOpen);
    };
  }, []);

  if (!open) return null;

  const groups = Array.from(new Set(SEARCH_INDEX.map((item) => item.group)));

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Search MVSR Quantum Nexus"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-lg border shadow-xl"
        style={{
          backgroundColor: "var(--bg-elevated)",
          borderColor: "var(--border-strong)",
          color: "var(--text-teal)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <Command label="Command Menu">
          <div
            className="flex items-center gap-2 border-b px-3 py-2.5"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <Search className="h-4 w-4 shrink-0" style={{ color: "var(--text-muted)" }} />
            <Command.Input
              autoFocus
              placeholder="Jump to a lesson, lab, event, or research vertical..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <Command.List className="max-h-80 overflow-y-auto p-2">
            <Command.Empty className="px-3 py-6 text-center text-sm" style={{ color: "var(--text-muted)" }}>
              No matching pages or lessons found.
            </Command.Empty>

            {groups.map((group) => (
              <Command.Group
                key={group}
                heading={group}
                className="px-2 py-1 text-xs font-semibold"
                style={{ color: "var(--text-muted)" }}
              >
                {SEARCH_INDEX.filter((item) => item.group === group).map((item) => (
                  <Command.Item
                    key={item.href + item.label}
                    value={item.label}
                    onSelect={() => {
                      setOpen(false);
                      router.push(item.href);
                    }}
                    className="mt-1 cursor-pointer rounded px-2.5 py-2 text-sm font-normal aria-selected:bg-black/5 dark:aria-selected:bg-white/10"
                    style={{ color: "var(--text-teal)" }}
                  >
                    {item.label}
                  </Command.Item>
                ))}
              </Command.Group>
            ))}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
