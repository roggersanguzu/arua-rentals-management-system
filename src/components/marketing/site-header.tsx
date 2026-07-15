"use client";

import Link from "next/link";
import { useState } from "react";
import { Brand } from "@/components/shared/brand";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Icon } from "@/components/ui/icon";

const links = [{ href: "/rentals", label: "Find a rental" }, { href: "/#platform", label: "Platform" }, { href: "/#security", label: "Security" }];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Brand />
        <nav className={open ? "site-nav open" : "site-nav"} aria-label="Main navigation">
          {links.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>)}
          <Link href="/login" className="mobile-login" onClick={() => setOpen(false)}>Sign in</Link>
        </nav>
        <div className="header-actions"><ThemeToggle /><Link href="/login" className="button button-small button-ghost">Sign in</Link><Link href="/rentals" className="button button-small">Find a home <Icon name="arrow" /></Link></div>
        <button type="button" className="menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu"><Icon name={open ? "close" : "menu"} /></button>
      </div>
    </header>
  );
}
