"use client";

import { useState } from "react";
import { cambiarEstadoAction } from "../pedidos/actions";
import { formatMesa } from "@/lib/formatMesa";
import {
  IconFlame,
  IconCheck,
  IconMapPin,
  IconShoppingBag,
  IconChefHat,
  IconClipboardList,
} from "../pedidos/Icons";

export interface PedidoItemCocina {
  id: number;
  cantidad: number;
  precioUnitario: string | number;
  platoNombre: string | null;
  notas?: string | null;
}

export interface PedidoCocina {
  id: number;
  mesa: string | null;
  total: string | number;
  estado: string;
  creadoEn: Date | string;
  clienteNombre: string | null;
  clienteTelefono: string | null;
  items: PedidoItemCocina[];
}

interface CocinaClientProps {
  pedidosCocina: PedidoCocina[];
  pedidosDespachados: PedidoCocina[];
}

export default function CocinaClient({
  pedidosCocina,
  pedidosDespachados,
}: CocinaClientProps) {
  const [tabActiva, setTabActiva] = useState<"en_preparacion" | "despachadas">("en_preparacion");

  return (
    <div className="space-y-6">
      {/* Selector de Pestañas Simple */}
      <div className="flex items-center gap-2 p-1.5 bg-white border border-zinc-200 rounded-2xl w-fit shadow-sm">
        <button
          type="button"
          onClick={() => setTabActiva("en_preparacion")}
          className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
            tabActiva === "en_preparacion"
              ? "bg-[#e4002b] text-white shadow-md"
              : "text-zinc-600 hover:text-zinc-950"
          }`}
        >
          <IconFlame className="w-3.5 h-3.5" />
          <span>En Horno / Cocina ({pedidosCocina.length})</span>
          {pedidosCocina.length > 0 && (
            <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setTabActiva("despachadas")}
          className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
            tabActiva === "despachadas"
              ? "bg-[#10b981] text-white shadow-md"
              : "text-zinc-600 hover:text-zinc-950"
          }`}
        >
          <IconCheck className="w-3.5 h-3.5" />
          <span>Despachadas Recientes ({pedidosDespachados.length})</span>
        </button>
      </div>

      {/* PESTAÑA 1: EN PREPARACIÓN */}
      {tabActiva === "en_preparacion" && (
        <div className="space-y-4">
          {pedidosCocina.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center text-zinc-500 bg-white border-2 border-dashed border-zinc-200 rounded-3xl p-8 shadow-sm">
              <IconChefHat className="w-12 h-12 mb-3 text-[#e4002b] opacity-80" />
              <h3 className="font-serif text-lg font-black text-zinc-950 mb-1">Cocina y Horno Libres</h3>
              <p className="text-xs max-w-sm text-zinc-600 font-medium">
                No hay comandas pendientes de elaboración en este momento. Las nuevas comandas enviadas desde Caja aparecerán aquí automáticamente.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pedidosCocina.map((pedido) => (
                <div
                  key={pedido.id}
                  className="bg-white border-2 border-red-100 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl flex flex-col justify-between relative overflow-hidden group hover:border-[#e4002b] transition-all"
                >
                  <div className="space-y-3">
                    {/* Header de la tarjeta */}
                    <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xl font-black text-[#e4002b]">
                          #{pedido.id}
                        </span>
                        <span className="text-xs text-[#e4002b] font-bold px-2 py-0.5 rounded-md bg-red-50 border border-red-200">
                          {new Date(pedido.creadoEn).toLocaleTimeString("es-EC", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>

                      <span className="text-xs font-black text-zinc-900 bg-zinc-100 px-3 py-1 rounded-xl border border-zinc-200 flex items-center gap-1.5 shadow-sm">
                        {pedido.mesa ? (
                          <><IconMapPin className="w-3.5 h-3.5 text-[#e4002b]" /> {formatMesa(pedido.mesa)}</>
                        ) : (
                          <><IconShoppingBag className="w-3.5 h-3.5 text-blue-600" /> Para Llevar</>
                        )}
                      </span>
                    </div>

                    {/* Cliente si existe */}
                    {pedido.clienteNombre && (
                      <div className="text-xs text-zinc-600 font-medium">
                        Cliente: <strong className="text-zinc-950 font-bold">{pedido.clienteNombre}</strong>
                      </div>
                    )}

                    {/* Detalle de Platos a Preparar */}
                    <div className="space-y-2 bg-zinc-50 p-3.5 rounded-2xl border border-zinc-200">
                      <span className="text-[10px] uppercase font-black text-[#e4002b] tracking-wider block">
                        Platos a Elaborar:
                      </span>
                      {pedido.items.map((item) => (
                        <div key={item.id} className="space-y-1 border-b border-zinc-200 last:border-0 pb-1.5 last:pb-0">
                          <div className="flex items-start justify-between text-sm">
                            <span className="text-zinc-900 font-bold flex items-center gap-2">
                              <span className="w-6 h-6 rounded-lg bg-red-100 text-[#e4002b] border border-red-200 font-mono text-xs flex items-center justify-center font-black">
                                {item.cantidad}x
                              </span>
                              <span>{item.platoNombre || "Plato Roma"}</span>
                            </span>
                          </div>
                          {item.notas && (
                            <p className="text-[11px] text-amber-700 italic pl-8 font-medium">
                              Obs: {item.notas}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Botón de Despacho Listo */}
                  <form action={cambiarEstadoAction} className="pt-2">
                    <input type="hidden" name="id" value={pedido.id} />
                    <input type="hidden" name="estado" value="entregado" />
                    <button
                      type="submit"
                      className="w-full py-4 bg-[#10b981] hover:bg-[#059669] text-white text-sm font-black rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 uppercase tracking-wider active:scale-[0.98]"
                    >
                      <IconCheck className="w-5 h-5 stroke-[2.5]" />
                      <span>✓ Listo y Entregar</span>
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PESTAÑA 2: DESPACHADAS RECIENTES */}
      {tabActiva === "despachadas" && (
        <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <h2 className="font-serif text-lg font-black text-zinc-950 flex items-center gap-2">
              <IconClipboardList className="w-4 h-4 text-[#10b981]" /> Historial Reciente de Comandas Entregadas
            </h2>
            <span className="text-xs text-zinc-500 font-semibold">Total: {pedidosDespachados.length}</span>
          </div>

          {pedidosDespachados.length === 0 ? (
            <div className="py-12 text-center text-xs text-zinc-500 font-medium">
              Aún no se han despachado comandas en este turno.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {pedidosDespachados.map((ped) => (
                <div key={ped.id} className="p-4 bg-zinc-50 rounded-2xl border border-zinc-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-base text-[#e4002b]">#{ped.id}</span>
                      <span className="font-bold text-zinc-900">{formatMesa(ped.mesa)}</span>
                    </div>
                    <span className="text-[10px] text-emerald-800 font-bold px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 flex items-center gap-1">
                      <IconCheck className="w-3 h-3" /> Despachado
                    </span>
                  </div>

                  <p className="text-zinc-700 font-medium line-clamp-2">
                    {ped.items.map((it) => `${it.cantidad}x ${it.platoNombre}`).join(", ")}
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-zinc-500 border-t border-zinc-200 pt-1.5 font-medium">
                    <span>{new Date(ped.creadoEn).toLocaleTimeString("es-EC", { hour: "2-digit", minute: "2-digit" })}</span>
                    <span className="font-mono font-bold text-zinc-900">${Number(ped.total).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
