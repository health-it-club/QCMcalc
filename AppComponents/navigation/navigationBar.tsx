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

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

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
      subtitle: "Saisie libre de grille",
      icon: Calculator,
      isActive: pathname === "/",
    },
    {
      href: "/ConstantineExams",
      label: "Annales Constantine",
      subtitle: "Sujets et corrigés officiels",
      icon: GraduationCap,
      isActive: pathname?.startsWith("/ConstantineExams"),
    },
    {
      href: "/HowDoesItWork",
      label: "Barèmes & Aide",
      subtitle: "Règles de notation",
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
            <div
              onClick={() => setIsMobileMenuOpen(false)}
              style={{ backgroundColor: "rgba(0, 0, 0, 0.72)" }}
              className="fixed inset-0 top-16"
            />

            <div
              style={{ backgroundColor: "#09090b" }}
              className="fixed top-16 left-0 right-0 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-zinc-800 shadow-2xl p-4 space-y-3 safe-area-bottom">
              <div className="space-y-2">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center justify-between p-3 rounded-2xl transition-colors duration-150 touch-manipulation ${
                        link.isActive
                          ? "bg-zinc-800 text-zinc-50 border border-teal-500/40"
                          : "bg-zinc-900 text-zinc-200 active:bg-zinc-800 border border-zinc-800"
                      }`}>
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2 rounded-lg ${
                            link.isActive
                              ? "bg-teal-500 text-zinc-950"
                              : "bg-zinc-800 text-zinc-300"
                          }`}>
                          <Icon
                            className="w-4 h-4 pointer-events-none"
                            strokeWidth={1.75}
                          />
                        </div>
                        <div className="text-left">
                          <div className="text-sm font-semibold">
                            {link.label}
                          </div>
                          <div className="text-xs text-zinc-400">
                            {link.subtitle}
                          </div>
                        </div>
                      </div>
                      <ChevronRight
                        className="w-4 h-4 text-zinc-400 pointer-events-none"
                        strokeWidth={1.75}
                      />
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
                  className="flex items-center justify-between p-3 rounded-2xl bg-zinc-900 text-zinc-300 active:bg-zinc-800 transition-colors duration-150 touch-manipulation">
                  <span className="text-xs font-medium">
                    Club Health IT Constantine
                  </span>
                  <ExternalLink
                    className="w-4 h-4 text-zinc-400 pointer-events-none"
                    strokeWidth={1.75}
                  />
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
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center">
            <div className="w-36 md:w-40 transition-opacity hover:opacity-90">
              <HITlogo />
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-colors duration-150 ${
                    link.isActive
                      ? "bg-zinc-800 text-zinc-50 font-semibold"
                      : "text-zinc-400 hover:text-zinc-50 hover:bg-zinc-900"
                  }`}>
                  <Icon
                    className={`w-4 h-4 ${
                      link.isActive ? "text-teal-400" : "text-zinc-400"
                    }`}
                    strokeWidth={1.75}
                  />
                  <span>{link.label}</span>
                </Link>
              );
            })}

            <Link
              href="https://linktr.ee/Health._it"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-zinc-400 hover:text-zinc-50 hover:bg-zinc-900 transition-colors duration-150 ml-1">
              <span>Health IT</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.75} />
            </Link>
          </nav>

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
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-100 active:bg-zinc-800 transition-colors duration-150 cursor-pointer touch-manipulation select-none">
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 pointer-events-none" strokeWidth={1.75} />
              ) : (
                <Menu className="w-5 h-5 pointer-events-none" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>
      </header>
      {mobileOverlay}
    </>
  );
}
