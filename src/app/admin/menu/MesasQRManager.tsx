"use client";

import { useState, useEffect } from "react";
import { guardarConfiguracionMesasAction } from "./actions";

interface MesasQRManagerProps {
  initialTotalMesas: number;
}

const s = { width: "1em", height: "1em", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };

function IcQrCode({ className }: { className?: string }) {
  return <svg {...s} className={className}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="7" y="7" width="1" height="1"/><rect x="17" y="7" width="1" height="1"/><rect x="7" y="17" width="1" height="1"/></svg>;
}
function IcDownload({ className }: { className?: string }) {
  return <svg {...s} className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>;
}
function IcExternalLink({ className }: { className?: string }) {
  return <svg {...s} className={className}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>;
}
function IcCopy({ className }: { className?: string }) {
  return <svg {...s} className={className}><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>;
}
function IcCheck({ className }: { className?: string }) {
  return <svg {...s} className={className}><polyline points="20 6 9 17 4 12"/></svg>;
}

export default function MesasQRManager({ initialTotalMesas }: MesasQRManagerProps) {
  const [totalMesas, setTotalMesas] = useState(initialTotalMesas || 12);
  const [origin, setOrigin] = useState("https://app-restaurante-rose.vercel.app");
  const [guardando, setGuardando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [copiadoIdx, setCopiadoIdx] = useState<number | null>(null);
  const [mesaSeleccionadaQR, setMesaSeleccionadaQR] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  const handleGuardarTotal = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setMensajeExito(null);

    const formData = new FormData();
    formData.append("totalMesas", String(totalMesas));

    try {
      await guardarConfiguracionMesasAction(formData);
      setMensajeExito(`¡Configuración guardada! ${totalMesas} mesas activas.`);
      setTimeout(() => setMensajeExito(null), 3000);
    } catch (err: any) {
      alert("Error al guardar: " + (err.message || "Error desconocido"));
    } finally {
      setGuardando(false);
    }
  };

  const handleCopiarEnlace = (numMesa: number, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiadoIdx(numMesa);
    setTimeout(() => setCopiadoIdx(null), 2000);
  };

  const arrayMesas = Array.from({ length: totalMesas }, (_, i) => i + 1);

  return (
    <div className="space-y-8">
      {/* 1. Panel de Configuración de Cantidad de Mesas */}
      <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-red-50 text-[#e4002b] rounded-xl">
                <IcQrCode className="w-5 h-5" />
              </span>
              <h2 className="font-serif text-xl font-black text-zinc-950">
                Configuración de Mesas & Códigos QR
              </h2>
            </div>
            <p className="text-xs text-zinc-600 max-w-xl font-medium">
              Configura cuántas mesas tiene el restaurante. Haz clic sobre cualquier mesa para abrir, probar o descargar su código QR oficial en alta definición.
            </p>
          </div>

          {/* Formulario de Cantidad de Mesas */}
          <form onSubmit={handleGuardarTotal} className="flex flex-wrap items-center gap-3 bg-zinc-50 p-3 rounded-2xl border border-zinc-200">
            <div className="flex items-center gap-2">
              <label htmlFor="inputTotalMesas" className="text-xs font-black text-zinc-900 whitespace-nowrap">
                Total de Mesas:
              </label>
              <div className="flex items-center bg-white border-2 border-zinc-200 rounded-xl overflow-hidden shadow-sm">
                <button
                  type="button"
                  onClick={() => setTotalMesas((prev) => Math.max(1, prev - 1))}
                  className="px-3 py-2 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 text-sm font-black transition-colors"
                >
                  -
                </button>
                <input
                  id="inputTotalMesas"
                  type="number"
                  min={1}
                  max={50}
                  value={totalMesas}
                  onChange={(e) => setTotalMesas(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-14 bg-transparent text-center text-sm font-black text-zinc-950 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setTotalMesas((prev) => Math.min(50, prev + 1))}
                  className="px-3 py-2 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 text-sm font-black transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={guardando}
              className="px-4 py-2 bg-[#e4002b] hover:bg-[#c70024] text-white font-black text-xs rounded-xl shadow-md transition-all disabled:opacity-50"
            >
              {guardando ? "Guardando..." : "Guardar Mesas"}
            </button>
          </form>
        </div>

        {mensajeExito && (
          <div className="p-3 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-fadeIn">
            <IcCheck className="w-4 h-4" />
            <span>{mensajeExito}</span>
          </div>
        )}
      </div>

      {/* 2. Cuadrícula Limpia de Mesas */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {arrayMesas.map((numMesa) => {
          return (
            <div
              key={numMesa}
              onClick={() => setMesaSeleccionadaQR(numMesa)}
              className="bg-white border-2 border-zinc-100 hover:border-[#e4002b] rounded-3xl p-5 space-y-4 shadow-md flex flex-col justify-between transition-all duration-200 cursor-pointer group hover:-translate-y-1"
            >
              <div className="space-y-3 text-center">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                  <span className="font-serif text-sm font-black text-zinc-950 group-hover:text-[#e4002b] transition-colors">
                    Mesa {numMesa}
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                </div>

                {/* Ícono de QR minimalista */}
                <div className="w-14 h-14 mx-auto rounded-2xl bg-zinc-50 border border-zinc-200 group-hover:border-red-200 flex items-center justify-center text-[#e4002b] transition-colors shadow-inner">
                  <IcQrCode className="w-7 h-7" />
                </div>

                <div className="text-[10px] font-mono text-zinc-500 truncate font-semibold">
                  /app/menu?mesa={numMesa}
                </div>
              </div>

              {/* Botón de acción */}
              <button
                type="button"
                className="w-full py-2 bg-zinc-50 group-hover:bg-[#e4002b] text-zinc-800 group-hover:text-white font-bold text-xs rounded-xl border border-zinc-200 group-hover:border-[#e4002b] transition-all flex items-center justify-center gap-1.5 shadow-sm"
              >
                <IcQrCode className="w-3.5 h-3.5" />
                <span>Ver Código QR</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* 3. MODAL / POPUP PARA VER Y DESCARGAR EL QR DE LA MESA SELECCIONADA */}
      {mesaSeleccionadaQR !== null && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 sm:p-8 max-w-sm w-full space-y-6 shadow-2xl animate-fadeIn relative text-zinc-900">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h3 className="font-serif text-lg font-black text-zinc-950">
                  Código QR · Mesa {mesaSeleccionadaQR}
                </h3>
                <p className="text-xs text-zinc-500 font-medium">
                  Roma Pizzería · Menú Digital
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMesaSeleccionadaQR(null)}
                className="text-zinc-400 hover:text-zinc-800 p-1 text-lg"
              >
                ✕
              </button>
            </div>

            {/* Código QR en grande */}
            <div className="bg-white p-4 rounded-2xl flex items-center justify-center shadow-lg border-2 border-zinc-200 aspect-square max-w-[240px] mx-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(`${origin}/app/menu?mesa=${mesaSeleccionadaQR}`)}`}
                alt={`Código QR Mesa ${mesaSeleccionadaQR}`}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="text-[11px] font-mono font-bold text-[#e4002b] bg-zinc-50 px-3 py-1.5 rounded-xl border border-zinc-200 truncate text-center">
              {origin}/app/menu?mesa={mesaSeleccionadaQR}
            </div>

            {/* Acciones */}
            <div className="space-y-2.5 pt-2 border-t border-zinc-100">
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`https://api.qrserver.com/v1/create-qr-code/?size=1200x1200&data=${encodeURIComponent(`${origin}/app/menu?mesa=${mesaSeleccionadaQR}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={`QR_Mesa_${mesaSeleccionadaQR}_Roma.png`}
                  className="py-2.5 bg-[#e4002b] hover:bg-[#c70024] text-white font-black text-xs rounded-xl transition-all text-center flex items-center justify-center gap-1.5 shadow-md"
                >
                  <IcDownload className="w-3.5 h-3.5" />
                  <span>Descargar PNG</span>
                </a>

                <a
                  href={`${origin}/app/menu?mesa=${mesaSeleccionadaQR}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-bold text-xs rounded-xl border border-zinc-300 transition-all text-center flex items-center justify-center gap-1.5"
                >
                  <IcExternalLink className="w-3.5 h-3.5" />
                  <span>Probar Menú</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => handleCopiarEnlace(mesaSeleccionadaQR, `${origin}/app/menu?mesa=${mesaSeleccionadaQR}`)}
                className="w-full py-2 bg-zinc-50 hover:bg-zinc-100 text-zinc-700 hover:text-zinc-950 rounded-xl text-xs font-bold border border-zinc-200 transition-all flex items-center justify-center gap-1.5"
              >
                {copiadoIdx === mesaSeleccionadaQR ? (
                  <>
                    <IcCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600 font-bold">¡Enlace Copiado!</span>
                  </>
                ) : (
                  <>
                    <IcCopy className="w-3.5 h-3.5" />
                    <span>Copiar Enlace Directo</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
