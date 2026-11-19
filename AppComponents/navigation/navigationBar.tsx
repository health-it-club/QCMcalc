"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import HITlogo from "./logo";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calculator,
  GraduationCap,
  HelpCircle,
  ExternalLink,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

export default function NavigationBar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMobileMenuOpen]);

  const navLinks = [
    {
      href: "/",
      label: "Calculateur",
      subtitle: "Mode personnalisé manuel",
      icon: Calculator,
      isActive: pathname === "/",
      badge: "Rapide",
    },
    {
      href: "/ConstantineExams",
      label: "Examens de Constantine",
      subtitle: "Annales et sujets officiels",
      icon: GraduationCap,
      isActive: pathname?.startsWith("/ConstantineExams"),
      badge: "Faculté",
    },
    {
      href: "/HowDoesItWork",
      label: "Comment ça marche ?",
      subtitle: "Barèmes et guide d'utilisation",
      icon: HelpCircle,
      isActive: pathname?.startsWith("/HowDoesItWork"),
    },
  ];

  const mobileOverlay =
    mounted && isMobileMenuOpen
      ? createPortal(
          <div
            className="md:hidden fixed inset-0 top-16 z-[9999]"
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navigation">
            {/* Full-screen Backdrop below header (outside header stacking context) */}
            <div
              onClick={() => setIsMobileMenuOpen(false)}
              style={{ backgroundColor: "rgba(0, 0, 0, 0.72)" }}
              className="fixed inset-0 top-16"
            />

            {/* Solid Drawer Panel below header */}
            <div
              style={{ backgroundColor: "#09090b" }}
              className="fixed top-16 left-0 right-0 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-zinc-800 shadow-2xl p-4 space-y-2 safe-area-bottom">
              <div className="flex items-center justify-between px-2 pt-1 pb-2">
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                  Menu de Navigation
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-xs font-semibold text-zinc-400 hover:text-white px-2 py-1 rounded-lg touch-manipulation">
                  Fermer
                </button>
              </div>

              <div className="space-y-1.5">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center justify-between p-3.5 rounded-2xl transition touch-manipulation ${
                        link.isActive
                          ? "bg-zinc-800 text-white font-bold border border-zinc-700 shadow-sm"
                          : "bg-zinc-900 text-zinc-200 active:bg-zinc-800 border border-zinc-800"
                      }`}>
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2 rounded-xl ${
                            link.isActive
                              ? "bg-blue-600 text-white shadow-md"
                              : "bg-zinc-800 text-zinc-300"
                          }`}>
                          <Icon className="w-4 h-4 pointer-events-none" />
                        </div>
                        <div className="text-left">
                          <div className="text-sm font-bold flex items-center gap-2">
                            <span>{link.label}</span>
                            {link.badge && (
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                                  link.isActive
                                    ? "bg-blue-500/20 text-blue-300"
                                    : "bg-zinc-800 text-zinc-400"
                                }`}>
                                {link.badge}
                              </span>
                            )}
                          </div>
                          {link.subtitle && (
                            <div className="text-[11px] text-zinc-400 font-normal">
                              {link.subtitle}
                            </div>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-500 pointer-events-none" />
                    </Link>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-zinc-800">
                <Link
                  href="https://linktr.ee/Health._it"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900 text-zinc-300 active:bg-zinc-800 transition touch-manipulation">
                  <span className="text-xs font-semibold">
                    Club Health IT Constantine
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
                </Link>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <header
        style={{ backgroundColor: "rgba(9, 9, 11, 0.92)" }}
        className="sticky top-0 z-50 w-full border-b border-zinc-800 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-3 group">
            <div className="w-36 md:w-44 transition group-hover:opacity-90">
              <HITlogo />
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition ${
                    link.isActive
                      ? "bg-zinc-800 text-white font-semibold"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                  }`}>
                  <Icon
                    className={`w-4 h-4 ${
                      link.isActive ? "text-blue-400" : "text-zinc-500"
                    }`}
                  />
                  <span>{link.label}</span>
                </Link>
              );
            })}

            <Link
              href="https://linktr.ee/Health._it"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-900 transition ml-2">
              <span>Health IT Club</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
            </Link>
          </nav>

          {/* Mobile Hamburger Button (44x44px touch target) */}
          <div className="md:hidden">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-label={
                isMobileMenuOpen
                  ? "Fermer le menu"
                  : "Ouvrir le menu de navigation"
              }
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-100 active:bg-zinc-800 transition cursor-pointer touch-manipulation select-none">
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 pointer-events-none" />
              ) : (
                <Menu className="w-5 h-5 pointer-events-none" />
              )}
            </button>
          </div>
        </div>
      </header>
      {mobileOverlay}
    </>
  );
}
