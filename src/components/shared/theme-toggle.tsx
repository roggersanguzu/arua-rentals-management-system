"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/icon";

export function ThemeToggle({ labelled = false }: { labelled?: boolean }) {
  const dark = useSyncExternalStore(
    (onChange) => { window.addEventListener("arua-rental-theme-change", onChange); return () => window.removeEventListener("arua-rental-theme-change", onChange); },
    () => document.documentElement.dataset.theme === "dark",
    () => false,
  );

  function toggleTheme() {
    const next = !dark;
    document.documentElement.dataset.theme = next ? "dark" : "light";
    localStorage.setItem("arua-rental-theme", next ? "dark" : "light");
    window.dispatchEvent(new Event("arua-rental-theme-change"));
  }

  return (
    <button type="button" className={labelled ? "theme-button labelled" : "theme-button"} onClick={toggleTheme} aria-label={`Use ${dark ? "light" : "dark"} theme`}>
      <Icon name={dark ? "sun" : "moon"} />
      {labelled && <span>{dark ? "Light mode" : "Dark mode"}</span>}
    </button>
  );
}
