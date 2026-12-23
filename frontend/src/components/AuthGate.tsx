"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { CommandSearch } from "./CommandSearch";
import { QuantumCursorEffects } from "./QuantumCursorEffects";
import { RouteProgressBar } from "./RouteProgressBar";
import { ToastHost } from "./ToastHost";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  const isPublicPreLogin =
    pathname === "/login" || pathname === "/advisory" || pathname === "/organising-committee";

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem("nexus_token");
      const hasAuth = Boolean(token);
      setAuthenticated(hasAuth);
      setChecked(true);

      if (!hasAuth && !isPublicPreLogin) {
        router.replace("/login");
      }
    };

    checkAuth();
    window.addEventListener("nexus:auth-changed", checkAuth);
    window.addEventListener("storage", checkAuth);
    return () => {
      window.removeEventListener("nexus:auth-changed", checkAuth);
      window.removeEventListener("storage", checkAuth);
    };
  }, [isPublicPreLogin, router, pathname]);

  if (!checked) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm" style={{ color: "var(--text-muted)" }}>
        Checking session...
      </div>
    );
  }

  if (!authenticated && !isPublicPreLogin) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm" style={{ color: "var(--text-muted)" }}>
        Redirecting to sign in...
      </div>
    );
  }

  if (isPublicPreLogin && !authenticated) {
    return (
      <>
        <QuantumCursorEffects />
        <Navbar minimal />
        <main id="main-content" className="relative z-10 flex-1 w-full">
          <div key={pathname} className="page-fade-enter">
            {children}
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <RouteProgressBar />
      <QuantumCursorEffects />
      <ToastHost />
      <Navbar />
      <CommandSearch />
      <main id="main-content" className="relative z-10 flex-1 w-full">
        <div key={pathname} className="page-fade-enter">
          {children}
        </div>
      </main>
      <Footer />
    </>
  );
}
