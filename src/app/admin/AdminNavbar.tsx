"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { logoutAction } from "./actions";

const s = { width: "1em", height: "1em", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };

function IcLayoutDashboard({ className }: { className?: string }) {
  return <svg {...s} className={className}><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>;
}
function IcFlame({ className }: { className?: string }) {
  return <svg {...s} className={className}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>;
}
function IcChefHat({ className }: { className?: string }) {
  return <svg {...s} className={className}><path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/><line x1="6" y1="17" x2="18" y2="17"/></svg>;
}
function IcBook({ className }: { className?: string }) {
  return <svg {...s} className={className}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>;
}
function IcUsers({ className }: { className?: string }) {
  return <svg {...s} className={className}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
}
function IcPackage({ className }: { className?: string }) {
  return <svg {...s} className={className}><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>;
}
function IcFileText({ className }: { className?: string }) {
  return <svg {...s} className={className}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>;
}
function IcChevronDown({ className }: { className?: string }) {
  return <svg {...s} className={className}><polyline points="6 9 12 15 18 9"/></svg>;
}
function IcLogOut({ className }: { className?: string }) {
  return <svg {...s} className={className}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
}

export interface AdminNavMetrics {
  pedidosNuevos: number;
  pedidosEnCocina: number;
  platosActivos: number;
  totalClientes: number;
  totalInsumos: number;
  totalFacturas: number;
}

interface AdminNavbarProps {
  session: {
    nombre: string;
    rol: string;
  };
  metrics: AdminNavMetrics;
}

export default function AdminNavbar({ session, metrics }: AdminNavbarProps) {
  const pathname = usePathname();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Cerrar al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMenuAbierto(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Cerrar al cambiar de ruta
  useEffect(() => {
    setMenuAbierto(false);
  }, [pathname]);

  const navItems = [
    {
      href: "/admin/resumen",
      label: "Resumen General",
      sublabel: "Ventas & Métricas",
      subcolor: "text-[#e4002b]",
      icon: IcLayoutDashboard,
      iconBg: "bg-red-50 text-[#e4002b]",
      isActive: pathname === "/admin/resumen",
    },
    {
      href: "/admin/pedidos",
      label: "Comandas (Caja)",
      sublabel: `${metrics.pedidosNuevos} nuevas en caja`,
      subcolor: metrics.pedidosNuevos > 0 ? "text-[#e4002b] font-black" : "text-zinc-500",
      icon: IcFlame,
      iconBg: "bg-red-50 text-[#e4002b]",
      isActive: pathname.startsWith("/admin/pedidos"),
    },
    {
      href: "/admin/cocina",
      label: "Cocina & Horno",
      sublabel: `${metrics.pedidosEnCocina} en preparación`,
      subcolor: metrics.pedidosEnCocina > 0 ? "text-[#e4002b] font-black" : "text-zinc-500",
      icon: IcChefHat,
      iconBg: "bg-amber-50 text-[#ffb703]",
      isActive: pathname.startsWith("/admin/cocina"),
    },
    {
      href: "/admin/menu",
      label: "Menú & Carta",
      sublabel: `${metrics.platosActivos} platos activos`,
      subcolor: "text-[#e4002b]",
      icon: IcBook,
      iconBg: "bg-red-50 text-[#e4002b]",
      isActive: pathname.startsWith("/admin/menu"),
    },
    {
      href: "/admin/clientes",
      label: "Clientes & Opiniones",
      sublabel: `${metrics.totalClientes} en el club`,
      subcolor: "text-[#e4002b]",
      icon: IcUsers,
      iconBg: "bg-emerald-50 text-[#10b981]",
      isActive: pathname.startsWith("/admin/clientes"),
    },
    {
      href: "/admin/inventario",
      label: "Inventario & Recetas",
      sublabel: `${metrics.totalInsumos} insumos`,
      subcolor: "text-zinc-500",
      icon: IcPackage,
      iconBg: "bg-zinc-100 text-zinc-700",
      isActive: pathname.startsWith("/admin/inventario"),
    },
    {
      href: "/admin/facturas",
      label: "Facturación & SRI",
      sublabel: `${metrics.totalFacturas} comprobantes`,
      subcolor: "text-[#e4002b]",
      icon: IcFileText,
      iconBg: "bg-zinc-100 text-zinc-700",
      isActive: pathname.startsWith("/admin/facturas"),
    },
  ];

  // Item actual activo
  const itemActivo = navItems.find((i) => i.isActive) || navItems[1];
  const IconoActivo = itemActivo.icon;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-zinc-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-2.5">
        <div className="flex items-center justify-between gap-4">
          {/* Lado Izquierdo: Logo & Selector Desplegable */}
          <div className="flex items-center gap-3 sm:gap-6" ref={dropdownRef}>
            <Link href="/admin/pedidos" className="flex items-center gap-2.5 group shrink-0">
              <div className="relative w-8 h-8 rounded-lg overflow-hidden border-2 border-[#e4002b] shadow-sm">
                <Image
                  src="/images/logo-roma.jpg"
                  alt="Roma Logo"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="hidden sm:block">
                <span className="font-serif text-sm font-black tracking-tight text-zinc-950 group-hover:text-[#e4002b] transition-colors block leading-tight">
                  ROMA PIZZERÍA
                </span>
                <span className="text-[9px] uppercase tracking-widest text-[#e4002b] font-black block">
                  Panel Administrativo
                </span>
              </div>
            </Link>

            {/* BOTÓN DESPLEGABLE DE MÓDULOS */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuAbierto(!menuAbierto)}
                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-2xl border-2 transition-all ${
                  menuAbierto
                    ? "bg-red-50 border-[#e4002b] text-zinc-950 shadow-md"
                    : "bg-zinc-50 border-zinc-200 hover:border-[#e4002b] text-zinc-900"
                }`}
              >
                <span className={`p-1.5 rounded-xl ${itemActivo.iconBg}`}>
                  <IconoActivo className="w-4 h-4" />
                </span>

                <div className="text-left leading-none">
                  <div className="flex items-center gap-1.5">
                    <span className="font-serif text-xs font-black text-zinc-950">
                      {itemActivo.label}
                    </span>
                    <span className={`text-[10px] hidden md:inline font-bold ${itemActivo.subcolor}`}>
                      · {itemActivo.sublabel}
                    </span>
                  </div>
                </div>

                <IcChevronDown
                  className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-200 ${
                    menuAbierto ? "rotate-180 text-[#e4002b]" : ""
                  }`}
                />
              </button>

              {/* MENÚ DESPLEGABLE (POPOVER) */}
              {menuAbierto && (
                <div className="absolute left-0 mt-2 w-72 sm:w-80 bg-white border-2 border-zinc-100 rounded-3xl p-2 shadow-2xl z-50 animate-fadeIn space-y-1 backdrop-blur-xl">
                  <div className="px-3 py-1.5 text-[10px] uppercase font-black text-zinc-400 tracking-wider border-b border-zinc-100 mb-1">
                    Módulos del Sistema
                  </div>

                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMenuAbierto(false)}
                        className={`flex items-center gap-3 p-2.5 rounded-2xl transition-all ${
                          item.isActive
                            ? "bg-red-50 border-2 border-[#e4002b] text-[#e4002b] shadow-sm"
                            : "hover:bg-zinc-50 text-zinc-900 border-2 border-transparent"
                        }`}
                      >
                        <span className={`p-2 rounded-xl shrink-0 ${item.iconBg}`}>
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <span
                            className={`font-serif text-xs font-black block truncate ${
                              item.isActive ? "text-[#e4002b]" : "text-zinc-950"
                            }`}
                          >
                            {item.label}
                          </span>
                          <span className={`text-[10px] block truncate font-medium ${item.subcolor}`}>
                            {item.sublabel}
                          </span>
                        </div>
                        {item.isActive && (
                          <span className="w-2 h-2 rounded-full bg-[#e4002b] shrink-0" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Lado Derecho: Usuario & Cerrar Sesión */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-zinc-50 border border-zinc-200 px-3 py-1.5 rounded-xl text-xs text-zinc-600 font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
              <span className="text-zinc-900 font-bold">{session.nombre}</span>
              <span className="text-[10px] text-[#e4002b] uppercase font-black">({session.rol})</span>
            </div>

            <form action={logoutAction}>
              <button
                type="submit"
                className="px-3 py-1.5 bg-red-50 hover:bg-[#e4002b] text-[#e4002b] hover:text-white border border-red-200 hover:border-transparent text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5"
                title="Cerrar Sesión"
              >
                <IcLogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cerrar Sesión</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </header>
  );
}
