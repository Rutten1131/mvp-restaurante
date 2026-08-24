"use client";

import { useState } from "react";
import Link from "next/link";
import { crearInsumoAction, actualizarStockAction } from "./actions";

interface Insumo {
  id: number;
  nombre: string;
  unidad: string;
  stockActual: string;
  stockMinimo: string;
}

interface RecetaPlato {
  platoId: number;
  platoNombre: string;
  platoPrecio: string;
  categoriaNombre: string | null;
  insumos: {
    recetaId: number;
    insumoId: number;
    insumoNombre: string;
    unidad: string;
    cantidadUsada: string;
  }[];
}

interface Movimiento {
  id: number;
  tipo: string;
  cantidad: string;
  pedidoId: number | null;
  creadoEn: Date | string;
  insumoNombre: string;
  unidad: string;
}

// Iconos SVG limpios y profesionales
const s = { width: "1em", height: "1em", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };

function IcPackage({ className }: { className?: string }) {
  return <svg {...s} className={className}><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>;
}
function IcBookOpen({ className }: { className?: string }) {
  return <svg {...s} className={className}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>;
}
function IcActivity({ className }: { className?: string }) {
  return <svg {...s} className={className}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>;
}
function IcPlus({ className }: { className?: string }) {
  return <svg {...s} className={className} strokeWidth={2.5}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
}
function IcAlertTriangle({ className }: { className?: string }) {
  return <svg {...s} className={className}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;
}
function IcSearch({ className }: { className?: string }) {
  return <svg {...s} className={className}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
}
function IcExternalLink({ className }: { className?: string }) {
  return <svg {...s} className={className}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>;
}

export default function InventarioClient({
  insumos,
  recetas,
  movimientos,
}: {
  insumos: Insumo[];
  recetas: RecetaPlato[];
  movimientos: Movimiento[];
}) {
  const [tabActiva, setTabActiva] = useState<"insumos" | "recetas" | "movimientos">("insumos");
  const [busquedaReceta, setBusquedaReceta] = useState("");

  const insumosBajoStock = insumos.filter((i) => Number(i.stockActual) <= Number(i.stockMinimo));

  const recetasFiltradas = recetas.filter((r) =>
    r.platoNombre.toLowerCase().includes(busquedaReceta.toLowerCase()) ||
    (r.categoriaNombre && r.categoriaNombre.toLowerCase().includes(busquedaReceta.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Navegación por Tabs principales */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTabActiva("insumos")}
            className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              tabActiva === "insumos"
                ? "bg-[#e4002b] text-white shadow-md"
                : "bg-white text-zinc-600 hover:text-zinc-950 border border-zinc-200"
            }`}
          >
            <IcPackage className="w-4 h-4" />
            <span>Stock de Insumos ({insumos.length})</span>
            {insumosBajoStock.length > 0 && (
              <span className={`px-2 py-0.5 text-[10px] rounded-full font-black ${tabActiva === "insumos" ? "bg-white text-[#e4002b]" : "bg-red-100 text-[#e4002b]"}`}>
                {insumosBajoStock.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTabActiva("recetas")}
            className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              tabActiva === "recetas"
                ? "bg-[#e4002b] text-white shadow-md"
                : "bg-white text-zinc-600 hover:text-zinc-950 border border-zinc-200"
            }`}
          >
            <IcBookOpen className="w-4 h-4" />
            <span>Recetas & Escandallos ({recetas.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTabActiva("movimientos")}
            className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              tabActiva === "movimientos"
                ? "bg-[#e4002b] text-white shadow-md"
                : "bg-white text-zinc-600 hover:text-zinc-950 border border-zinc-200"
            }`}
          >
            <IcActivity className="w-4 h-4" />
            <span>Auditoría de Consumo & Pedidos</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-500 font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Conectado con Comandas en Vivo</span>
        </div>
      </div>

      {/* ── TAB 1: STOCK DE INSUMOS ────────────────────────────────────────── */}
      {tabActiva === "insumos" && (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Formulario Registrar Insumo */}
          <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 space-y-5 shadow-xl h-fit">
            <h2 className="font-serif text-lg font-black text-zinc-950 flex items-center gap-2 border-b border-zinc-100 pb-3">
              <IcPlus className="w-4 h-4 text-[#e4002b]" /> Registrar Insumo
            </h2>

            <form action={crearInsumoAction} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1.5">
                <label className="text-[11px] font-black uppercase text-[#e4002b]">
                  Nombre del Insumo *
                </label>
                <input
                  type="text"
                  name="nombre"
                  required
                  placeholder="Ej. Mozzarella Fior di Latte"
                  className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-black uppercase text-[#e4002b]">
                  Unidad de Medida *
                </label>
                <input
                  type="text"
                  name="unidad"
                  required
                  placeholder="Kg, Litros, Unidades..."
                  className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase text-[#e4002b]">
                    Stock Actual
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="stockActual"
                    required
                    placeholder="10.0"
                    className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase text-[#e4002b]">
                    Stock Mínimo
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="stockMinimo"
                    required
                    placeholder="3.0"
                    className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#e4002b] hover:bg-[#c70024] text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md"
              >
                Guardar Insumo
              </button>
            </form>
          </div>

          {/* Tabla de Insumos */}
          <div className="lg:col-span-2 bg-white border-2 border-zinc-100 rounded-3xl p-6 sm:p-7 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <div>
                <h2 className="font-serif text-lg font-black text-zinc-950 flex items-center gap-2">
                  <IcPackage className="w-4.5 h-4.5 text-[#e4002b]" /> Inventario de Insumos ({insumos.length})
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5 font-medium">
                  Actualiza el stock manualmente o revisa los niveles deducidos por comandas.
                </p>
              </div>
            </div>

            {insumos.length === 0 ? (
              <div className="text-center py-12 text-zinc-500 text-xs font-medium">
                No hay insumos registrados en inventario.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 text-zinc-500 uppercase text-[10px] tracking-wider font-black">
                      <th className="pb-3 px-2">Insumo</th>
                      <th className="pb-3 px-2">Stock Actual</th>
                      <th className="pb-3 px-2">Mínimo</th>
                      <th className="pb-3 px-2">Estado</th>
                      <th className="pb-3 px-2 text-right">Ajuste de Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 font-medium">
                    {insumos.map((ins) => {
                      const esBajo = Number(ins.stockActual) <= Number(ins.stockMinimo);

                      return (
                        <tr key={ins.id} className="hover:bg-zinc-50 transition-colors">
                          <td className="py-3.5 px-2 font-bold text-zinc-900">
                            {ins.nombre}
                          </td>
                          <td className="py-3.5 px-2 font-mono font-black text-zinc-950">
                            {ins.stockActual} {ins.unidad}
                          </td>
                          <td className="py-3.5 px-2 text-zinc-500 font-mono font-semibold">
                            {ins.stockMinimo} {ins.unidad}
                          </td>
                          <td className="py-3.5 px-2">
                            <span
                              className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${
                                esBajo
                                  ? "bg-red-100 text-red-700 border border-red-200"
                                  : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                              }`}
                            >
                              {esBajo ? <><IcAlertTriangle className="w-3 h-3" /> Bajo Stock</> : "Normal"}
                            </span>
                          </td>
                          <td className="py-3.5 px-2 text-right">
                            <form action={actualizarStockAction} className="inline-flex items-center gap-1.5 justify-end">
                              <input type="hidden" name="insumoId" value={ins.id} />
                              <input
                                type="number"
                                step="0.1"
                                name="nuevaCantidad"
                                defaultValue={ins.stockActual}
                                className="w-20 bg-zinc-50 border-2 border-zinc-200 rounded-lg px-2.5 py-1 text-xs text-zinc-900 text-right font-mono font-bold focus:border-[#e4002b] focus:outline-none"
                              />
                              <button
                                type="submit"
                                className="px-2.5 py-1 bg-zinc-100 hover:bg-[#e4002b] hover:text-white text-zinc-800 rounded-lg border border-zinc-300 text-[11px] font-bold transition-colors shadow-sm"
                              >
                                Guardar
                              </button>
                            </form>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 2: RECETAS & GASTO DE INSUMOS POR PLATO ──────────────────── */}
      {tabActiva === "recetas" && (
        <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 sm:p-7 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 pb-4">
            <div>
              <h2 className="font-serif text-lg font-black text-zinc-950 flex items-center gap-2">
                <IcBookOpen className="w-4.5 h-4.5 text-[#e4002b]" /> Fichas Técnicas & Recetas de Insumos por Plato
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5 font-medium">
                Aquí se detalla la cantidad exacta de ingredientes que consume cada plato al entrar a cocina.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <input
                type="text"
                placeholder="Buscar plato o categoría..."
                value={busquedaReceta}
                onChange={(e) => setBusquedaReceta(e.target.value)}
                className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl pl-9 pr-3.5 py-2 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none font-semibold"
              />
              <IcSearch className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5 pointer-events-none" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recetasFiltradas.map((r) => (
              <div
                key={r.platoId}
                className="bg-zinc-50 border-2 border-zinc-200 hover:border-[#e4002b] rounded-2xl p-4 space-y-3 transition-colors shadow-sm"
              >
                <div className="flex items-start justify-between gap-2 border-b border-zinc-200 pb-2.5">
                  <div>
                    <span className="text-[10px] uppercase font-black text-[#e4002b] tracking-wider block">
                      {r.categoriaNombre || "Plato Principal"}
                    </span>
                    <h3 className="font-serif font-black text-sm text-zinc-950">
                      {r.platoNombre}
                    </h3>
                  </div>
                  <span className="font-mono font-black text-xs text-[#e4002b] bg-red-50 px-2 py-0.5 rounded-lg border border-red-200">
                    ${Number(r.platoPrecio).toFixed(2)}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs font-medium">
                  <span className="text-[10px] text-zinc-500 uppercase font-black tracking-wider block">
                    Insumos Consumidos por Unidad:
                  </span>
                  {r.insumos.map((ins) => (
                    <div
                      key={ins.recetaId}
                      className="flex items-center justify-between py-1 px-2 rounded-lg bg-white border border-zinc-200"
                    >
                      <span className="text-zinc-800">{ins.insumoNombre}</span>
                      <span className="font-mono font-bold text-[#e4002b]">
                        {ins.cantidadUsada} {ins.unidad}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-zinc-200 flex justify-between items-center text-[11px] font-semibold">
                  <span className="text-zinc-500">
                    {r.insumos.length} ingrediente(s) en receta
                  </span>
                  <Link
                    href="/admin/menu"
                    className="text-[#e4002b] hover:underline flex items-center gap-1 font-bold"
                  >
                    <span>Editar en Menú</span>
                    <IcExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 3: AUDITORÍA DE MOVIMIENTOS & DEDUCCIÓN EN VIVO ────────────── */}
      {tabActiva === "movimientos" && (
        <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 sm:p-7 space-y-5 shadow-xl">
          <div className="border-b border-zinc-100 pb-4">
            <h2 className="font-serif text-lg font-black text-zinc-950 flex items-center gap-2">
              <IcActivity className="w-4.5 h-4.5 text-[#e4002b]" /> Historial de Movimientos & Consumo Automático
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5 font-medium">
              Auditoría en tiempo real de cada deducción de stock generada al pasar pedidos a cocina.
            </p>
          </div>

          {movimientos.length === 0 ? (
            <div className="text-center py-12 text-zinc-500 text-xs font-medium">
              No hay movimientos de consumo registrados todavía.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-500 uppercase text-[10px] tracking-wider font-black">
                    <th className="pb-3 px-2">Fecha y Hora</th>
                    <th className="pb-3 px-2">Tipo de Movimiento</th>
                    <th className="pb-3 px-2">Insumo Afectado</th>
                    <th className="pb-3 px-2">Cantidad Deducida</th>
                    <th className="pb-3 px-2 text-right">Referencia Comanda</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 font-medium">
                  {movimientos.map((m) => (
                    <tr key={m.id} className="hover:bg-zinc-50 transition-colors">
                      <td className="py-3 px-2 text-zinc-600">
                        {new Date(m.creadoEn).toLocaleString("es-EC", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </td>
                      <td className="py-3 px-2">
                        <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase ${
                          m.tipo === "salida_venta"
                            ? "bg-red-100 text-red-700 border border-red-200"
                            : m.tipo === "entrada"
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                            : "bg-zinc-100 text-zinc-700"
                        }`}>
                          {m.tipo === "salida_venta" ? "Salida Venta Cocina" : m.tipo}
                        </span>
                      </td>
                      <td className="py-3 px-2 font-bold text-zinc-900">
                        {m.insumoNombre}
                      </td>
                      <td className="py-3 px-2 font-mono font-black text-red-600">
                        -{m.cantidad} {m.unidad}
                      </td>
                      <td className="py-3 px-2 text-right">
                        {m.pedidoId ? (
                          <Link
                            href="/admin/pedidos"
                            className="font-mono text-xs text-[#e4002b] hover:underline font-black"
                          >
                            Comanda #{m.pedidoId} →
                          </Link>
                        ) : (
                          <span className="text-zinc-500">Ajuste Manual</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
