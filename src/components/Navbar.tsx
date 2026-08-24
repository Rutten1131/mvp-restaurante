"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { name: "Inicio", href: "/" },
    { name: "Carta", href: "/app/menu" },
    { name: "Nosotros", href: "/nosotros" },
    { name: "Reservar", href: "/reserva" },
    { name: "Contacto", href: "/contacto" },
  ];

  const active = (p: string) =>
    p === "/" ? pathname === "/" : pathname.startsWith(p);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-white/95 backdrop-blur-xl shadow-lg border-b border-black/[0.06]"
          : "bg-white/80 backdrop-blur-md"
      }`}
    >
      {/* Top vibrant accent stripe */}
      <div className="h-[3px] bg-gradient-to-r from-[#10b981] via-[#ffb703] to-[#e4002b]" />

      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="flex items-center justify-between h-[74px]">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="relative w-11 h-11 rounded-full overflow-hidden ring-2 ring-[#e4002b] group-hover:ring-[#ffb703] shadow-lg transition-all duration-500">
              <Image
                src="/images/logo-roma.jpg"
                alt="Roma"
                fill
                className="object-cover"
                priority
              />
            </div>
            <div className="hidden sm:block">
              <span className="block font-serif text-xl font-extrabold tracking-wide text-[#1a1a1a] group-hover:text-[#e4002b] transition-colors duration-300">
                ROMA
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.25em] text-[#e4002b] -mt-0.5">
                Pizzería · Loja
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 bg-gray-100/80 border border-gray-200 px-3 py-1.5 rounded-full">
            {links.map((l) => (
              <Link
                key={l.name}
                href={l.href}
                className={`relative px-4 py-1.5 text-sm font-semibold tracking-wide transition-all duration-300 rounded-full ${
                  active(l.href)
                    ? "bg-[#e4002b] text-white shadow-lg"
                    : "text-gray-600 hover:text-[#e4002b] hover:bg-white"
                }`}
              >
                {l.name}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Phone pill — desktop only */}
            <a
              href="tel:0987670140"
              className="hidden lg:flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-[#e4002b] transition-colors px-3 py-1.5 rounded-full bg-gray-50 border border-gray-200"
            >
              <span className="w-2 h-2 rounded-full bg-[#10b981] shadow-[0_0_8px_#10b981] animate-pulse" />
              098 767 0140
            </a>

            {/* CTA Pedir Online */}
            <Link
              href="/app/menu"
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-[#e4002b] hover:bg-[#c70024] rounded-full transition-all duration-300 shadow-[0_4px_20px_rgba(228,0,43,0.3)] hover:shadow-[0_6px_25px_rgba(228,0,43,0.5)] hover:scale-[1.03] active:scale-[0.98]"
            >
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <span>Pedir Online</span>
            </Link>

            {/* Mobile toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden w-10 h-10 flex items-center justify-center text-[#1a1a1a] hover:text-[#e4002b] transition-colors p-2 rounded-lg bg-gray-100"
              aria-label="Menú"
            >
              <div className="w-5 flex flex-col gap-[5px]">
                <span
                  className={`block h-[2px] bg-current transition-all duration-300 origin-center ${
                    mobileOpen ? "rotate-45 translate-y-[7px]" : ""
                  }`}
                />
                <span
                  className={`block h-[2px] bg-current transition-all duration-300 ${
                    mobileOpen ? "opacity-0 scale-x-0" : ""
                  }`}
                />
                <span
                  className={`block h-[2px] bg-current transition-all duration-300 origin-center ${
                    mobileOpen ? "-rotate-45 -translate-y-[7px]" : ""
                  }`}
                />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile sheet */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mobileOpen ? "max-h-[420px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="bg-white border-t border-gray-200 px-5 pt-4 pb-8 space-y-2 shadow-xl">
          {links.map((l) => (
            <Link
              key={l.name}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              className={`block px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                active(l.href)
                  ? "bg-[#e4002b] text-white shadow-md"
                  : "text-gray-700 hover:bg-gray-50 hover:text-[#e4002b]"
              }`}
            >
              {l.name}
            </Link>
          ))}
          <div className="pt-3 grid grid-cols-2 gap-2">
            <Link
              href="/app/menu"
              onClick={() => setMobileOpen(false)}
              className="block text-center py-3 text-xs font-bold uppercase tracking-wider text-white bg-[#e4002b] hover:bg-[#c70024] rounded-xl shadow-md"
            >
              Pedir Carta
            </Link>
            <Link
              href="/reserva"
              onClick={() => setMobileOpen(false)}
              className="block text-center py-3 text-xs font-bold uppercase tracking-wider text-[#1a1a1a] bg-[#ffb703] hover:bg-[#ffa500] rounded-xl shadow-md"
            >
              Reservar
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
