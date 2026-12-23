"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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
      { href: "/advisory", label: "Advisory Body", desc: "International, National & Industry boards" },
      { href: "/organising-committee", label: "Organising Committee", desc: "Patrons, conveners & program chairs" },
      { href: "/committees", label: "9 Committees", desc: "Operational committee structure" },
      { href: "/roadmap", label: "Roadmap", desc: "Development phases & rollout" },
      { href: "/about", label: "About", desc: "Vision, mission & editorial flow" },
      { href: "/privacy", label: "Privacy (DPDP)", desc: "Data notice & account deletion" },
    ],
  },
  {
    label: "Learn & Lab",
    items: [
      { href: "/lab", label: "Circuit Studio", desc: "10-qubit simulator, Pyodide & 4 labs" },
      { href: "/courses", label: "Courses & Learning", desc: "Enrol in 9 courses to unlock Learning Map" },
      { href: "/library", label: "Digital Library", desc: "Textbooks & curated reading" },
      { href: "/verify", label: "Verify Certificate", desc: "Public certificate code lookup" },
    ],
  },
  {
    label: "Research & Events",
    items: [
      { href: "/research", label: "Research Verticals", desc: "Algorithms, QML, Crypto, Hardware" },
      { href: "/publications", label: "Papers & Collabs", desc: "Working papers & collaboration calls" },
      { href: "/events", label: "Events & FDP", desc: "5-day FDP registration & schedule" },
      { href: "/workshops", label: "Workshops", desc: "Seat limits, attendance & certificates" },
      { href: "/hackathons", label: "Hackathons", desc: "Teams, submissions & leaderboard" },
      { href: "/ecosystem", label: "Quantum Ecosystem", desc: "Indian NQM & global centres" },
    ],
  },
  {
    label: "Campus",
    items: [
      { href: "/student-chapter", label: "Student Chapter", desc: "Roles & ambassador applications" },
      { href: "/departments", label: "Departments & Clubs", desc: "College-wide activities & posts" },
      { href: "/my-registrations", label: "My Registrations", desc: "All your signups in one place" },
      { href: "/industry", label: "Industry Connect", desc: "MoUs, projects & expert talks" },
      { href: "/news", label: "News & Digest", desc: "Approved announcements & updates" },
      { href: "/resources", label: "Resources", desc: "Searchable tools & links" },
      { href: "/internships", label: "Internships", desc: "Student research tracks" },
      { href: "/gallery", label: "Media Gallery", desc: "Lab & event archive" },
      { href: "/dashboard", label: "Member Portal", desc: "Role workspace & progress" },
      { href: "/admin", label: "Admin Console", desc: "FDP registrations, posts & reports" },
    ],
  },
];

const QUICK_RIBBON = [
  { href: "/", label: "Overview" },
  { href: "/foundations", label: "Foundations" },
  { href: "/lab", label: "Circuit Studio" },
  { href: "/courses", label: "Courses & Learning" },
  { href: "/advisory", label: "Advisory" },
  { href: "/organising-committee", label: "Organising Committee" },
  { href: "/research", label: "Research" },
  { href: "/events", label: "FDP & Events" },
  { href: "/library", label: "Library" },
  { href: "/ecosystem", label: "Ecosystem" },
  { href: "/dashboard", label: "Portal" },
];

export function Navbar({ minimal = false }: { minimal?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const navRef = useRef<HTMLDivElement>(null);
  const ribbonRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<ThemeMode>("navy");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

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

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenGroup(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenGroup(null);
    };
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const updatePill = () => {
      const container = ribbonRef.current;
      if (!container) return;
      const activeEl = container.querySelector<HTMLAnchorElement>('[data-active="true"]');
      if (activeEl) {
        setPillStyle({
          left: activeEl.offsetLeft,
          width: activeEl.offsetWidth,
          opacity: 1,
        });
      } else {
        setPillStyle((p) => ({ ...p, opacity: 0 }));
      }
    };
    updatePill();
    window.addEventListener("resize", updatePill);
    return () => window.removeEventListener("resize", updatePill);
  }, [pathname]);

  const selectTheme = (next: ThemeMode) => {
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
      ref={navRef}
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled ? "backdrop-blur-2xl" : "backdrop-blur-xl"
      }`}
      style={{
        backgroundColor: "var(--bg-frost)",
        borderColor: scrolled ? "var(--border-strong)" : "var(--border-subtle)",
        boxShadow: scrolled ? "0 10px 30px -14px rgba(34, 211, 238, 0.25)" : "none",
      }}
    >
      {/* Primary Bar */}
      <div className="flex w-full items-center justify-between gap-2 px-3 py-3 sm:px-8 sm:py-4 lg:px-10">
        <div className="flex min-w-0 items-center gap-4 sm:gap-8">
          <Link
            href={minimal ? "/login" : "/"}
            className="comic-heading flex min-w-0 items-center gap-2 text-base tracking-tight no-underline whitespace-nowrap sm:gap-3 sm:text-2xl lg:text-3xl"
            style={{ color: "var(--text-teal)" }}
          >
            <span
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-2 border-black font-code text-xs font-bold not-italic shadow-[3px_3px_0_#7c3aed] sm:h-9 sm:w-9 sm:text-sm"
              style={{
                color: "#0a1128",
                backgroundColor: "#facc15",
              }}
            >
              |ψ⟩
            </span>
            <span className="truncate">MVSR Quantum Nexus</span>
          </Link>

          {minimal ? (
            <nav aria-label="Pre-login navigation" className="hidden items-center gap-2 md:flex">
              {[
                { href: "/login", label: "Overview" },
                { href: "/advisory", label: "Advisory" },
                { href: "/organising-committee", label: "Organising Committee" },
              ].map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-full px-3.5 py-1.5 text-xs font-semibold no-underline transition-colors sm:text-sm"
                    style={{
                      backgroundColor: active ? "var(--accent-copper)" : "var(--bg-surface)",
                      color: active ? "var(--accent-copper-fg)" : "var(--text-teal)",
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          ) : (
            <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
              {NAV_GROUPS.map((group) => {
                const isGroupActive = group.items.some((i) => i.href === pathname);
                const isOpen = openGroup === group.label;
                return (
                  <div
                    key={group.label}
                    className="relative"
                    onMouseEnter={() => setOpenGroup(group.label)}
                    onMouseLeave={() => setOpenGroup(null)}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenGroup(isOpen ? null : group.label)}
                      aria-expanded={isOpen}
                      className="flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
                      style={{
                        color: isGroupActive ? "var(--accent-plum)" : "var(--text-teal)",
                        backgroundColor: isOpen ? "var(--bg-surface)" : "transparent",
                      }}
                    >
                      {group.label}
                      <ChevronDown
                        className={`h-3.5 w-3.5 opacity-70 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen && (
                      /* pt-2 bridges the gap so mouse never leaves the hover area */
                      <div className="absolute left-0 top-full z-50 w-72 pt-2">
                        <div
                          className="rounded-lg border p-2 shadow-2xl"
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
                                onClick={() => setOpenGroup(null)}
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
                      </div>
                    )}
                  </div>
                );
              })}

              <Link
                href="/lab"
                className="comic-btn ml-2 rounded-md px-4 py-2 text-sm no-underline"
                style={{
                  backgroundColor: "#facc15",
                  color: "#0a0a0c",
                }}
              >
                Open Studio →
              </Link>
            </nav>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {minimal ? (
            <nav aria-label="Pre-login navigation" className="hidden items-center gap-2 md:flex">
              {[
                { href: "/login", label: "Overview" },
                { href: "/advisory", label: "Advisory" },
                { href: "/organising-committee", label: "Organising Committee" },
              ].map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-full px-3.5 py-1.5 text-xs font-semibold no-underline transition-colors sm:text-sm"
                    style={{
                      backgroundColor: active ? "var(--accent-copper)" : "var(--bg-surface)",
                      color: active ? "var(--accent-copper-fg)" : "var(--text-teal)",
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          ) : (
            <button
              type="button"
              onClick={openSearch}
              className="flex items-center gap-2 rounded-md border px-2 py-1.5 text-xs font-medium sm:px-3 sm:py-2 sm:text-sm"
              style={{
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--bg-surface)",
                color: "var(--text-muted)",
              }}
              aria-label="Open command search (Ctrl+K)"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded border px-1.5 py-0.5 font-code text-[10px] sm:inline">
                Ctrl K
              </kbd>
            </button>
          )}

          <div
            className="flex items-center rounded-md border p-0.5"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-surface)",
            }}
            role="group"
            aria-label="Theme switcher"
          >
            {(
              [
                { mode: "light" as const, icon: Sun, title: "Lab Light" },
                { mode: "dark" as const, icon: Moon, title: "Lab Dark" },
                { mode: "navy" as const, icon: Sparkles, title: "Cinematic Navy" },
              ] as const
            ).map(({ mode, icon: Icon, title }) => {
              const active = theme === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => selectTheme(mode)}
                  aria-pressed={active}
                  title={title}
                  aria-label={`Switch to ${title} theme`}
                  className="flex items-center gap-1 rounded px-2 py-1.5 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active ? "var(--accent-copper)" : "transparent",
                    color: active ? "var(--accent-copper-fg)" : "var(--text-muted)",
                  }}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden xl:inline capitalize">{mode}</span>
                </button>
              );
            })}
          </div>

          {!minimal && userRole && (
            <>
              <Link
                href="/dashboard"
                className="hidden rounded-md border px-3 py-2 font-code text-xs sm:inline no-underline"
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
                className="flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold sm:text-sm"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--bg-surface)",
                }}
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          )}

          {minimal ? (
            <nav aria-label="Pre-login navigation" className="hidden items-center gap-2 md:flex">
              {[
                { href: "/login", label: "Overview" },
                { href: "/advisory", label: "Advisory" },
                { href: "/organising-committee", label: "Organising Committee" },
              ].map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-full px-3.5 py-1.5 text-xs font-semibold no-underline transition-colors sm:text-sm"
                    style={{
                      backgroundColor: active ? "var(--accent-copper)" : "var(--bg-surface)",
                      color: active ? "var(--accent-copper-fg)" : "var(--text-teal)",
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          ) : (
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-md border p-2 lg:hidden"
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

      {/* Minimal pre-login mobile ribbon for Overview, Advisory, Organising Committee */}
      {minimal && (
        <div
          className="border-t md:hidden"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-surface)",
          }}
        >
          <div className="flex w-full items-center justify-between gap-2 overflow-x-auto px-3 py-2">
            {[
              { href: "/login", label: "Overview" },
              { href: "/advisory", label: "Advisory" },
              { href: "/organising-committee", label: "Organising Committee" },
            ].map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="shrink-0 flex-1 rounded-full px-3 py-1.5 text-center text-xs font-semibold no-underline"
                  style={{
                    backgroundColor: active ? "var(--accent-copper)" : "transparent",
                    color: active ? "var(--accent-copper-fg)" : "var(--text-muted)",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Full-Width Secondary Quick-Access Route Ribbon */}
      {!minimal && (
        <div
          className="border-t"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-surface)",
          }}
        >
          <div
            ref={ribbonRef}
            className="relative flex w-full items-center justify-between gap-2 overflow-x-auto px-4 py-2 sm:px-8 lg:px-10"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 bottom-2 rounded-full transition-all duration-300 ease-out"
              style={{
                left: pillStyle.left,
                width: pillStyle.width,
                opacity: pillStyle.opacity,
                backgroundColor: "var(--accent-copper)",
                boxShadow: "0 4px 14px -4px var(--accent-copper)",
              }}
            />
            {QUICK_RIBBON.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-active={active}
                  className="relative z-10 shrink-0 flex-1 rounded-full px-3 py-1.5 text-center text-xs font-semibold no-underline transition-colors sm:text-sm"
                  style={{
                    color: active ? "var(--accent-copper-fg)" : "var(--text-muted)",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}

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
