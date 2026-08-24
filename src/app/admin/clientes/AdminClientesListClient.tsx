"use client";

import { useState } from "react";

interface ClienteItem {
  id: number;
  numeroCliente: string;
  nombre: string;
  telefono: string | null;
  email: string | null;
  creadoEn: Date | string;
  platFavorito?: string | null;
  pizzaPromoReclamada?: boolean | null;
}

interface AdminClientesListClientProps {
  clientes: ClienteItem[];
}

export default function AdminClientesListClient({ clientes }: AdminClientesListClientProps) {
  const [limite, setLimite] = useState(10);
  const [busqueda, setBusqueda] = useState("");

  const filtrados = clientes.filter((c) => {
    const q = busqueda.toLowerCase();
    return (
      c.nombre.toLowerCase().includes(q) ||
      (c.telefono && c.telefono.includes(q)) ||
      (c.email && c.email.toLowerCase().includes(q)) ||
      c.numeroCliente.toLowerCase().includes(q)
    );
  });

  const paginados = filtrados.slice(0, limite);

  return (
    <div className="space-y-4">
      {/* Buscador de clientes */}
      <div className="flex items-center justify-between gap-3">
        <input
          type="text"
          placeholder="Buscar por nombre, teléfono o código..."
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value);
            setLimite(10);
          }}
          className="w-full sm:w-72 bg-zinc-50 border-2 border-zinc-200 rounded-xl px-3.5 py-2 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none font-semibold"
        />

        <span className="text-xs text-zinc-500 shrink-0 font-medium">
          Mostrando {Math.min(limite, filtrados.length)} de {clientes.length}
        </span>
      </div>

      {filtrados.length === 0 ? (
        <div className="text-center py-12 text-zinc-500 text-xs font-medium">
          No se encontraron clientes con el criterio de búsqueda.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500 uppercase text-[10px] tracking-wider font-black">
                <th className="pb-3 px-2">Código</th>
                <th className="pb-3 px-2">Nombre</th>
                <th className="pb-3 px-2">Contacto</th>
                <th className="pb-3 px-2">Fecha Registro</th>
                <th className="pb-3 px-2 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 font-medium">
              {paginados.map((c) => (
                <tr key={c.id} className="hover:bg-zinc-50 transition-colors">
                  <td className="py-3 px-2 font-mono text-[#e4002b] font-black">
                    {c.numeroCliente}
                  </td>
                  <td className="py-3 px-2 font-bold text-zinc-900">
                    <div>{c.nombre}</div>
                    {c.platFavorito && (
                      <div className="text-[10px] text-[#e4002b] font-normal mt-0.5 flex items-center gap-1">
                        <span className="px-1.5 py-0.5 bg-red-50 text-[#e4002b] rounded border border-red-200 font-bold">
                          Favorito: {c.platFavorito}
                        </span>
                        {c.pizzaPromoReclamada && (
                          <span className="text-emerald-700 font-bold">• Promo activa</span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-2 text-zinc-600">
                    <div>{c.telefono || "Sin teléfono"}</div>
                    {c.email && <div className="text-[11px] text-zinc-400">{c.email}</div>}
                  </td>
                  <td className="py-3 px-2 text-zinc-500" suppressHydrationWarning>
                    {new Date(c.creadoEn).toLocaleDateString("es-EC")}
                  </td>
                  <td className="py-3 px-2 text-right">
                    {c.telefono ? (
                      <a
                        href={`https://wa.me/593${c.telefono.replace(/^0/, "")}?text=${encodeURIComponent(`¡Hola ${c.nombre}! Te saludamos de Roma Pizzería 🍕`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg border border-emerald-300 transition-colors text-[11px] font-bold inline-block"
                      >
                        WhatsApp
                      </a>
                    ) : (
                      <span className="text-zinc-400 text-[11px]">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Botón Ver más clientes */}
      {filtrados.length > limite && (
        <div className="pt-4 flex items-center justify-between border-t border-zinc-100">
          <span className="text-xs text-zinc-500 font-medium">
            Viendo {limite} de {filtrados.length} clientes
          </span>
          <button
            type="button"
            onClick={() => setLimite((prev) => prev + 10)}
            className="px-5 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-300 rounded-xl text-xs font-black uppercase tracking-wider transition-all"
          >
            Ver más clientes (+10) ↓
          </button>
        </div>
      )}
    </div>
  );
}
