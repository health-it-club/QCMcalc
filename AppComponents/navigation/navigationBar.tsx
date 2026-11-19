"use client";

import React, { useState, useEffect } from "react";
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

  return (
    <header className="sticky top-0 z-50 w-full bg-zinc-950/85 border-b border-zinc-800/80 backdrop-blur-xl">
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
                    ? "bg-zinc-800/90 text-white font-semibold"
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

        {/* Mobile Hamburger Button */}
        <div className="md:hidden">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu de navigation"}
            className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 active:scale-90 transition cursor-pointer">
            {isMobileMenuOpen ? (
              <X className="w-5 h-5 text-zinc-100 animate-in fade-in zoom-in-75 duration-150" />
            ) : (
              <Menu className="w-5 h-5 text-zinc-100 animate-in fade-in zoom-in-75 duration-150" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Dropdown Overlay */}
      {isMobileMenuOpen && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 top-16 bg-black/60 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-200"
          />

          {/* Menu Drawer */}
          <div className="absolute top-16 left-0 right-0 z-50 bg-zinc-950/95 border-b border-zinc-800/90 backdrop-blur-2xl shadow-2xl p-4 md:hidden animate-in slide-in-from-top-3 duration-200 space-y-2">
            <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider px-2 pt-1 pb-2">
              Menu de Navigation
            </div>

            <div className="space-y-1.5">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center justify-between p-3 rounded-2xl transition active:scale-[0.98] ${
                      link.isActive
                        ? "bg-zinc-800/90 text-white font-bold border border-zinc-700/80 shadow-sm"
                        : "bg-zinc-900/60 text-zinc-300 hover:bg-zinc-800 hover:text-white border border-zinc-900"
                    }`}>
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-xl ${
                          link.isActive
                            ? "bg-blue-600 text-white shadow-md shadow-blue-500/30"
                            : "bg-zinc-800 text-zinc-400"
                        }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <div className="text-sm font-bold flex items-center gap-2">
                          <span>{link.label}</span>
                          {link.badge && (
                            <span
                              className={`text-[10px] px-2 py-0.2 rounded-full font-semibold ${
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
                    <ChevronRight className="w-4 h-4 text-zinc-500" />
                  </Link>
                );
              })}
            </div>

            <div className="pt-2 border-t border-zinc-800/80">
              <Link
                href="https://linktr.ee/Health._it"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between p-3 rounded-2xl bg-zinc-900/40 text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition active:scale-[0.98]">
                <span className="text-xs font-semibold">Club Health IT Constantine</span>
                <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
              </Link>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
