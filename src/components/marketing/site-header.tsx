"use client";

import Link from "next/link";
import { useState } from "react";
import { Brand } from "@/components/shared/brand";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Icon } from "@/components/ui/icon";

const groups = [
  {
    label: "Platform",
    href: "/#platform",
    items: [
      { label: "Portfolio management", href: "/#portfolio-management" },
      { label: "Rent and accounting", href: "/#rent-and-accounting" },
      { label: "Leasing", href: "/#leasing" },
      { label: "Maintenance", href: "/#maintenance" },
    ],
  },
  {
    label: "Solutions",
    href: "/#solutions",
    items: [
      { label: "For property managers", href: "/#property-managers" },
      { label: "For landlords", href: "/#landlords" },
      { label: "For residents", href: "/#residents" },
    ],
  },
  {
    label: "Resources",
    href: "/#security",
    items: [
      { label: "Security and controls", href: "/#security" },
      { label: "Operational reporting", href: "/#reporting" },
      { label: "Support", href: "/#support" },
    ],
  },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);

  function closeNavigation() {
    setMenuOpen(false);
    setExpandedGroup(null);
  }

  return (
    <>
      <div className="utility-nav">
        <div className="container">
          <span>Property intelligence for modern rental operations</span>
          <nav aria-label="Utility navigation">
            <Link href="/rentals">Available rentals</Link>
            <Link href="https://wa.me/256786553418" target="_blank">Support</Link>
          </nav>
        </div>
      </div>
      <header className="site-header lp-header">
        <div className="container header-inner">
          <Brand />
          <nav className={menuOpen ? "site-nav open" : "site-nav"} aria-label="Main navigation">
            {groups.map((group) => {
              const expanded = expandedGroup === group.label;
              return (
                <div className={expanded ? "nav-group expanded" : "nav-group"} key={group.label}>
                  <div className="nav-group-heading">
                    <Link href={group.href} onClick={closeNavigation}>{group.label}</Link>
                    <button
                      type="button"
                      aria-label={`Toggle ${group.label} submenu`}
                      aria-expanded={expanded}
                      aria-controls={`submenu-${group.label.toLowerCase()}`}
                      onClick={() => setExpandedGroup(expanded ? null : group.label)}
                    >
                      <Icon name="chevron" />
                    </button>
                  </div>
                  <div className="nav-flyout" id={`submenu-${group.label.toLowerCase()}`}>
                    {group.items.map((item) => (
                      <Link href={item.href} key={item.label} onClick={closeNavigation}>
                        {item.label}<Icon name="arrow" />
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
            <Link href="/rentals" onClick={closeNavigation}>Marketplace</Link>
            <Link href="/login" className="mobile-workspace" onClick={closeNavigation}>Open workspace <Icon name="arrow" /></Link>
          </nav>
          <div className="header-actions">
            <ThemeToggle />
            <Link href="/login" className="button button-small">Open workspace <Icon name="arrow" /></Link>
          </div>
          <button type="button" className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label="Toggle menu">
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </header>
    </>
  );
}
