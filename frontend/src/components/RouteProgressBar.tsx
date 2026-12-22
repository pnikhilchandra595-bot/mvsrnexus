"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function RouteProgressBar() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(true);
    const t = window.setTimeout(() => setActive(false), 450);
    return () => window.clearTimeout(t);
  }, [pathname]);

  if (!active) return null;

  return (
    <div
      className="fixed left-0 top-0 z-[100] h-0.5 w-full overflow-hidden"
      aria-hidden="true"
    >
      <div
        className="route-progress-sweep h-full w-1/2"
        style={{
          background:
            "linear-gradient(90deg, transparent, var(--accent-helium), var(--accent-copper), transparent)",
        }}
      />
    </div>
  );
}
