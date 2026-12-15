
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Clapperboard, Menu, X } from "lucide-react";

const LINKS = [
  { label: "Features", id: "features" },
  { label: "How It Works", id: "how-it-works" },
  { label: "For Teams", id: "teams" },
  { label: "Pricing", id: "pricing" },
  { label: "FAQ", id: "faq" },
] as const;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const progressRef = useRef<HTMLDivElement>(null);

  // Scroll state + reading progress
  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;

      const y = window.scrollY;
      setScrolled(y > 8);

      const max =
        document.documentElement.scrollHeight - window.innerHeight;

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${
          max > 0 ? Math.min(y / max, 1) : 0
        })`;
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Active section highlighting
  useEffect(() => {
    const sections = LINKS.map((link) =>
      document.getElementById(link.id)
    ).filter((el): el is HTMLElement => !!el);

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => b.intersectionRatio - a.intersectionRatio
          )[0];

        if (visible) {
          setActive(visible.target.id);
        }
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: [0, 0.25, 0.5, 1],
      }
    );

    sections.forEach((section) => observer.observe(section));

    const onTop = () => {
      if (window.scrollY < 120) setActive("");
    };

    window.addEventListener("scroll", onTop, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Close on Escape and desktop resize
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = () => {
      if (mq.matches) setMenuOpen(false);
    };

    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);

    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled || menuOpen
          ? "border-slate-200 bg-white/85 shadow-[0_8px_32px_-12px_rgba(15,23,42,0.12)] backdrop-blur-xl"
          : "border-transparent bg-white/60 backdrop-blur-md"
      }`}
    >
      {/* Skip link */}
      <a
        href="#main"
        className="sr-only rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-3"
      >
        Skip to content
      </a>

      <div
        className={`mx-auto flex max-w-7xl items-center justify-between px-5 transition-[height] duration-300 lg:px-8 ${
          scrolled ? "h-16" : "h-20"
        }`}
      >
        {/* Logo */}
        <Link
          href="/"
          className={`group flex items-center gap-2.5 rounded-xl ${focusRing}`}
          aria-label="ClipsChips home"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 shadow-lg shadow-violet-500/25 transition-all duration-300 group-hover:-rotate-3 group-hover:scale-105 group-hover:shadow-violet-500/45">
            <Clapperboard
              className="h-6 w-6 text-white"
              strokeWidth={2.2}
            />
            <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/20" />
          </div>

          <span className="text-xl font-bold tracking-tight text-slate-900">
            Clips
            <span className="bg-gradient-to-r from-violet-600 to-blue-600 bg-clip-text text-transparent">
              Chips
            </span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden items-center gap-0.5 rounded-full border border-slate-200 bg-slate-50/80 p-1 md:flex"
          aria-label="Primary"
        >
          {LINKS.map(({ label, id }) => {
            const isActive = active === id;

            return (
              <Link
                key={id}
                href={`/#${id}`}
                aria-current={isActive ? "location" : undefined}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${focusRing} ${
                  isActive
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:bg-white hover:text-slate-900"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/login"
            className={`rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:text-slate-900 ${focusRing}`}
          >
            Login
          </Link>

          <Link
            href="/register"
            className={`group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-violet-500/45 active:translate-y-0 ${focusRing}`}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-[300%] motion-reduce:hidden"
            />
            <span className="relative">Get Started</span>
            <ArrowRight className="relative h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-900 transition-colors hover:bg-slate-100 md:hidden ${focusRing}`}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          {menuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        id="mobile-menu"
        className={`grid border-t border-slate-200 bg-white/95 backdrop-blur-xl transition-[grid-template-rows,opacity] duration-300 ease-out md:hidden ${
          menuOpen
            ? "grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] border-transparent opacity-0"
        }`}
        aria-hidden={!menuOpen}
      >
        <div className="overflow-hidden">
          <nav
            className="max-h-[75vh] space-y-1 overflow-y-auto p-5"
            aria-label="Mobile"
          >
            {LINKS.map(({ label, id }) => {
              const isActive = active === id;

              return (
                <Link
                  key={id}
                  href={`/#${id}`}
                  onClick={() => setMenuOpen(false)}
                  tabIndex={menuOpen ? 0 : -1}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-[15px] transition-colors ${
                    isActive
                      ? "bg-violet-50 text-violet-700"
                      : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {label}

                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-violet-500 to-blue-500" />
                  )}
                </Link>
              );
            })}

            <div className="my-3 h-px bg-slate-200" />

            <div className="grid grid-cols-2 gap-3 pt-1">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                tabIndex={menuOpen ? 0 : -1}
                className="flex items-center justify-center rounded-xl border border-slate-200 px-4 py-3 text-[15px] font-medium text-slate-800 transition-colors hover:bg-slate-50"
              >
                Login
              </Link>

              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                tabIndex={menuOpen ? 0 : -1}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-3 text-[15px] font-semibold text-white shadow-lg shadow-violet-600/30 active:scale-[0.98]"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </nav>
        </div>
      </div>

      {/* Scroll Progress */}
      <div
        ref={progressRef}
        aria-hidden
        className="absolute inset-x-0 bottom-[-1px] h-[2px] origin-left scale-x-0 bg-gradient-to-r from-violet-500 via-blue-500 to-violet-400 will-change-transform"
      />
    </header>
  );
}
