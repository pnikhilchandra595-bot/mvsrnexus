"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from "lucide-react";

type ThemeMode = "light" | "dark" | "navy";

const NAV_GROUPS = [
  {
    label: "Explore",
    items: [
      { href: "/", label: "Home", desc: "Lab notebook overview & live circuit" },
      { href: "/foundations", label: "Foundations", desc: "Explainers & classical vs quantum" },
      { href: "/advisory", label: "Advisory Body", desc: "Governance & committee tiers" },
      { href: "/about", label: "About", desc: "Vision, mission & editorial flow" },
    ],
  },
  {
    label: "Learn & Lab",
    items: [
      { href: "/lab", label: "Circuit Studio", desc: "10-qubit simulator, Pyodide & 4 labs" },
      { href: "/learn", label: "Learning Map", desc: "6-stage path & Margin Assistant" },
      { href: "/courses", label: "Courses & Certs", desc: "9 proposed courses" },
      { href: "/library", label: "Digital Library", desc: "Textbooks & curated reading" },
    ],
  },
  {
    label: "Research & Events",
    items: [
      { href: "/research", label: "Research Verticals", desc: "Algorithms, QML, Crypto, Hardware" },
      { href: "/publications", label: "Papers & Collabs", desc: "Working papers & collaboration calls" },
      { href: "/events", label: "Events & FDP", desc: "5-day FDP registration & schedule" },
      { href: "/ecosystem", label: "Quantum Ecosystem", desc: "Indian NQM & global centres" },
    ],
  },
  {
    label: "Campus",
    items: [
      { href: "/resources", label: "Resources", desc: "Searchable tools & links" },
      { href: "/internships", label: "Internships", desc: "Student research tracks" },
      { href: "/gallery", label: "Media Gallery", desc: "Lab & event archive" },
      { href: "/dashboard", label: "Member Portal", desc: "Role workspace & progress" },
    ],
  },
];

export function Navbar({ minimal = false }: { minimal?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [theme, setTheme] = useState<ThemeMode>("navy");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);

  const applyTheme = (mode: ThemeMode) => {
    document.documentElement.classList.remove("dark", "navy");
    if (mode === "dark") document.documentElement.classList.add("dark");
    if (mode === "navy") document.documentElement.classList.add("navy");
  };

  useEffect(() => {
    const saved = localStorage.getItem("nexus-theme") as ThemeMode | null;
    const initial: ThemeMode =
      saved === "dark" || saved === "navy" || saved === "light" ? saved : "navy";
    setTheme(initial);
    applyTheme(initial);

    const syncUser = () => {
      try {
        const raw = localStorage.getItem("nexus_user");
        setUserRole(raw ? JSON.parse(raw).role : null);
      } catch {
        setUserRole(null);
      }
    };
    syncUser();
    window.addEventListener("nexus:auth-changed", syncUser);
    return () => window.removeEventListener("nexus:auth-changed", syncUser);
  }, []);

  useEffect(() => {
    setOpenGroup(null);
    setMobileOpen(false);
  }, [pathname]);

  const cycleTheme = () => {
    const order: ThemeMode[] = ["light", "dark", "navy"];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
    applyTheme(next);
    localStorage.setItem("nexus-theme", next);
  };

  const handleLogout = async () => {
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
      await fetch(`${apiBase}/auth/logout`, { method: "POST", credentials: "include" });
    } catch {
      // ignore
    }
    localStorage.removeItem("nexus_token");
    localStorage.removeItem("nexus_user");
    window.dispatchEvent(new CustomEvent("nexus:auth-changed"));
    router.replace("/login");
  };

  const openSearch = () => {
    window.dispatchEvent(new CustomEvent("nexus:open-search"));
  };

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: "var(--bg-frost)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href={minimal ? "/login" : "/"}
            className="font-notebook text-lg font-semibold tracking-tight no-underline whitespace-nowrap"
            style={{ color: "var(--text-teal)" }}
          >
            MVSR Quantum Nexus
          </Link>

          {!minimal && (
            <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
              {NAV_GROUPS.map((group) => {
                const isGroupActive = group.items.some((i) => i.href === pathname);
                const isOpen = openGroup === group.label;
                return (
                  <div
                    key={group.label}
                    className="relative"
                    onMouseLeave={() => setOpenGroup(null)}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenGroup(isOpen ? null : group.label)}
                      onMouseEnter={() => setOpenGroup(group.label)}
                      aria-expanded={isOpen}
                      className="flex items-center gap-1 rounded px-3 py-1.5 text-sm font-medium transition-colors"
                      style={{
                        color: isGroupActive ? "var(--accent-plum)" : "var(--text-teal)",
                        backgroundColor: isOpen ? "var(--bg-surface)" : "transparent",
                      }}
                    >
                      {group.label}
                      <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                    </button>

                    {isOpen && (
                      <div
                        className="absolute left-0 top-full z-50 mt-1 w-64 rounded-lg border p-2 shadow-xl"
                        style={{
                          backgroundColor: "var(--bg-elevated)",
                          borderColor: "var(--border-strong)",
                        }}
                      >
                        {group.items.map((item) => {
                          const active = pathname === item.href;
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              className="block rounded-md px-3 py-2 no-underline transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                              style={{
                                backgroundColor: active ? "var(--bg-surface)" : "transparent",
                              }}
                            >
                              <div
                                className="text-sm font-semibold"
                                style={{
                                  color: active ? "var(--accent-plum)" : "var(--text-teal)",
                                }}
                              >
                                {item.label}
                              </div>
                              <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                                {item.desc}
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              <Link
                href="/lab"
                className="ml-2 rounded px-3 py-1.5 text-xs font-semibold no-underline"
                style={{
                  backgroundColor: "var(--accent-copper)",
                  color: "var(--accent-copper-fg)",
                }}
              >
                Open Lab
              </Link>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!minimal && (
            <button
              type="button"
              onClick={openSearch}
              className="flex items-center gap-2 rounded border px-2.5 py-1.5 text-xs font-medium"
              style={{
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--bg-surface)",
                color: "var(--text-muted)",
              }}
              aria-label="Open command search (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded border px-1 font-code text-[10px] sm:inline">
                Ctrl K
              </kbd>
            </button>
          )}

          <button
            type="button"
            onClick={cycleTheme}
            className="flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-medium"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-surface)",
              color: "var(--text-teal)",
            }}
            aria-label={`Current theme: ${theme}. Click to switch theme.`}
            title="Cycle theme: Lab Light / Lab Dark / Cinematic Navy"
          >
            {theme === "light" ? (
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            ) : theme === "dark" ? (
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline capitalize">{theme}</span>
          </button>

          {!minimal && userRole && (
            <>
              <Link
                href="/dashboard"
                className="hidden rounded border px-2.5 py-1.5 font-code text-xs sm:inline"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-surface)",
                  color: "var(--accent-helium)",
                }}
              >
                {userRole}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-semibold"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--bg-surface)",
                }}
                aria-label="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          )}

          {!minimal && (
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded border p-2 lg:hidden"
              style={{
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--bg-surface)",
              }}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      {!minimal && mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="max-h-[75vh] overflow-y-auto border-t px-4 py-4 lg:hidden"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-surface)",
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="space-y-1">
                <p
                  className="px-2 text-xs font-semibold uppercase tracking-wider"
                  style={{ color: "var(--accent-helium)" }}
                >
                  {group.label}
                </p>
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded px-2 py-1.5 text-sm font-medium no-underline"
                    style={{
                      color: pathname === item.href ? "var(--accent-plum)" : "var(--text-teal)",
                    }}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
