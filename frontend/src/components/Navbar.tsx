"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Moon, Search, Sparkles, Sun, Menu, X } from "lucide-react";

type ThemeMode = "light" | "dark" | "navy";

const NAV_LINKS = [
  { href: "/foundations", label: "Foundations" },
  { href: "/lab", label: "Lab" },
  { href: "/learn", label: "Learn" },
  { href: "/courses", label: "Courses" },
  { href: "/research", label: "Research" },
  { href: "/events", label: "Events" },
  { href: "/resources", label: "Resources" },
  { href: "/advisory", label: "Advisory" },
];

export function Navbar({ minimal = false }: { minimal?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [theme, setTheme] = useState<ThemeMode>("navy");
  const [mobileOpen, setMobileOpen] = useState(false);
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
      className="sticky top-0 z-40 border-b"
      style={{
        backgroundColor: "var(--bg-frost)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-5">
          <Link
            href={minimal ? "/login" : "/"}
            className="font-notebook text-lg font-semibold tracking-tight no-underline whitespace-nowrap"
            style={{ color: "var(--text-teal)" }}
          >
            MVSR Quantum Nexus
          </Link>

          {!minimal && (
            <nav aria-label="Main navigation" className="hidden items-center gap-4 lg:flex">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-sm font-medium transition-colors"
                    style={{
                      color: active ? "var(--accent-plum)" : "var(--text-teal)",
                      textDecoration: active ? "underline" : "none",
                      textUnderlineOffset: "6px",
                    }}
                  >
                    {link.label}
                  </Link>
                );
              })}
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
          className="border-t px-4 py-3 lg:hidden"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-surface)",
          }}
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded px-2 py-1.5 text-sm font-medium"
                style={{ color: "var(--text-teal)" }}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="rounded px-2 py-1.5 text-sm font-medium"
              style={{ color: "var(--accent-plum)" }}
            >
              Member Dashboard
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
