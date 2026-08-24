import Link from "next/link";
import { getClientesConAlertas } from "@/db/queries/clientes";
import { getConfiguracion } from "@/db/queries/fidelizacion";
import { crearClienteAction, guardarGoogleReviewUrlAction } from "./actions";
import AdminReviewsClient from "./AdminReviewsClient";
import QRCodeCard from "./QRCodeCard";
import WhatsAppEvolutionCard from "./WhatsAppEvolutionCard";
import AdminClientesListClient from "./AdminClientesListClient";

export const dynamic = "force-dynamic";

// Clean inline SVGs
const s = { width: "1em", height: "1em", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };

function IcStar({ className }: { className?: string }) {
  return <svg {...s} className={className}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor" stroke="none"/></svg>;
}
function IcLink({ className }: { className?: string }) {
  return <svg {...s} className={className}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>;
}
function IcQrCode({ className }: { className?: string }) {
  return <svg {...s} className={className}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>;
}
function IcGift({ className }: { className?: string }) {
  return <svg {...s} className={className}><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>;
}
function IcMessageSquare({ className }: { className?: string }) {
  return <svg {...s} className={className}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
}
function IcUserPlus({ className }: { className?: string }) {
  return <svg {...s} className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>;
}
function IcUsers({ className }: { className?: string }) {
  return <svg {...s} className={className}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
}

export default async function AdminClientesPage() {
  const { clientes, alertas, resenas } = await getClientesConAlertas();
  const googleReviewUrl =
    (await getConfiguracion("google_review_url")) ||
    process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL ||
    "https://search.google.com/local/writereview?placeid=ChIJXXXXXXXXXXXXXXXXXXXX";

  const totalResenas = resenas.length;
  const promedioEstrellas =
    totalResenas > 0
      ? (
          resenas.reduce((acc, r) => acc + r.calificacion, 0) / totalResenas
        ).toFixed(1)
      : "5.0";

  const conteo5 = resenas.filter((r) => r.calificacion === 5).length;
  const conteo4 = resenas.filter((r) => r.calificacion === 4).length;
  const conteo3 = resenas.filter((r) => r.calificacion === 3).length;
  const conteo2o1 = resenas.filter((r) => r.calificacion <= 2).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8 bg-zinc-50 text-zinc-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1 font-semibold">
            <Link href="/admin/resumen" className="hover:text-[#e4002b] transition-colors">
              ← Ver Dashboard & Métricas
            </Link>
          </div>
          <h1 className="font-serif text-3xl font-black text-zinc-950">
            Clientes, Fidelización & Reseñas
          </h1>
          <p className="text-xs text-zinc-600 mt-1 font-medium">
            Gestión del Club Roma, Código QR unificado, opiniones de clientes y configuración de Google Reviews.
          </p>
        </div>

        {/* Resumen rápido de satisfacción */}
        <div className="flex items-center gap-3">
          <div className="bg-white border border-zinc-200 px-4 py-2 rounded-2xl text-center shadow-sm">
            <span className="block text-[10px] text-zinc-500 uppercase font-black">Promedio</span>
            <span className="text-lg font-black text-[#ffb703] flex items-center justify-center gap-1.5">
              <IcStar className="w-4 h-4 text-[#ffb703]" /> {promedioEstrellas}
            </span>
          </div>
          <div className="bg-white border border-zinc-200 px-4 py-2 rounded-2xl text-center shadow-sm">
            <span className="block text-[10px] text-zinc-500 uppercase font-black">Total Opiniones</span>
            <span className="text-lg font-black text-zinc-950">{totalResenas}</span>
          </div>
          <div className="bg-white border border-zinc-200 px-4 py-2 rounded-2xl text-center shadow-sm">
            <span className="block text-[10px] text-zinc-500 uppercase font-black">Clientes Club</span>
            <span className="text-lg font-black text-[#e4002b]">{clientes.length}</span>
          </div>
        </div>
      </div>

      {/* FILA COMPACTA: WHATSAPP EVOLUTION API & GOOGLE REVIEWS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WhatsAppEvolutionCard />

        {/* CONFIGURACIÓN DEL ENLACE DE GOOGLE REVIEWS */}
        <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <h2 className="font-serif text-base sm:text-lg font-black text-zinc-950 flex items-center gap-2">
              <IcLink className="w-4 h-4 text-[#e4002b]" /> Enlace de Reseñas de Google
            </h2>
            <span className="text-[11px] text-[#ffb703] font-black">5 Estrellas</span>
          </div>

          <form action={guardarGoogleReviewUrlAction} className="space-y-3">
            <input
              type="url"
              name="googleReviewUrl"
              defaultValue={googleReviewUrl}
              placeholder="https://g.page/r/... o https://search.google.com/local/writereview?placeid=..."
              required
              className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-2xl px-4 py-3 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none font-medium"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#e4002b] hover:bg-[#c70024] text-white font-black text-xs rounded-2xl transition-all shadow-md uppercase tracking-wider"
              >
                Guardar Enlace
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* CÓDIGO QR UNIFICADO OFICIAL */}
      <div className="bg-white border-2 border-red-100 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="grid md:grid-cols-3 gap-8 items-center relative z-10">
          <div className="md:col-span-2 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-red-50 text-[#e4002b] border border-red-200">
              <IcQrCode className="w-3.5 h-3.5" /> Código QR Oficial Único de Mesas & Barra
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-black text-zinc-950">
              Un solo Código QR para Todo: Fidelización, Promo Pizza & Reseñas
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed font-medium">
              Tus clientes escanean este único código QR en su mesa. Ingresan su <strong className="text-zinc-950 font-bold">Nombre y Teléfono</strong> (identificador del club) y pueden elegir:
            </p>
            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              <div className="bg-zinc-50 border border-zinc-200 p-3.5 rounded-2xl">
                <p className="text-xs font-black text-[#e4002b] flex items-center gap-1.5">
                  <IcGift className="w-3.5 h-3.5" /> Opción A: Encuesta + Promo 1 Pizza
                </p>
                <p className="text-[11px] text-zinc-600 mt-1 font-medium">
                  Responden preguntas sobre gustos, califican y reciben su cupón de pizza gratis.
                </p>
              </div>
              <div className="bg-zinc-50 border border-zinc-200 p-3.5 rounded-2xl">
                <p className="text-xs font-black text-amber-600 flex items-center gap-1.5">
                  <IcStar className="w-3.5 h-3.5 text-amber-500" /> Opción B: Calificación Rápida
                </p>
                <p className="text-[11px] text-zinc-600 mt-1 font-medium">
                  Van directo a estrellas. Si es 5 estrellas va a Google Maps; si es menor queda como opinión privada.
                </p>
              </div>
            </div>
          </div>

          {/* Tarjeta del QR imprimible */}
          <QRCodeCard />
        </div>
      </div>

      {/* FEEDBACK & RESEÑAS RECIBIDAS */}
      <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 sm:p-7 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 pb-4">
          <div>
            <h2 className="font-serif text-xl font-black text-zinc-950 flex items-center gap-2">
              <IcMessageSquare className="w-4.5 h-4.5 text-[#e4002b]" /> Calificaciones & Opiniones de Clientes ({resenas.length})
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5 font-medium">
              Registro de todas las calificaciones ingresadas en el sistema.
            </p>
          </div>

          {/* Desglose de estrellas real */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-xl font-bold flex items-center gap-1">
              <IcStar className="w-3 h-3 text-amber-500" /> 5 Estrellas: <strong>{conteo5}</strong>
            </span>
            <span className="px-2.5 py-1 bg-zinc-100 text-zinc-800 border border-zinc-200 rounded-xl font-bold flex items-center gap-1">
              <IcStar className="w-3 h-3 text-zinc-400" /> 4 Estrellas: <strong>{conteo4}</strong>
            </span>
            <span className="px-2.5 py-1 bg-zinc-100 text-zinc-800 border border-zinc-200 rounded-xl font-bold flex items-center gap-1">
              <IcStar className="w-3 h-3 text-zinc-400" /> 3 Estrellas: <strong>{conteo3}</strong>
            </span>
            <span className="px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded-xl font-bold flex items-center gap-1">
              <IcStar className="w-3 h-3 text-red-500" /> 1-2 Estrellas: <strong>{conteo2o1}</strong>
            </span>
          </div>
        </div>

        {/* Componente Cliente con máximo 10 y botón de Descarga CSV */}
        <AdminReviewsClient resenas={resenas} />
      </div>

      {/* DIRECTORIO DE CLIENTES + REGISTRO MANUAL */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Formulario para registrar cliente manual */}
        <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 space-y-5 shadow-xl h-fit">
          <h2 className="font-serif text-lg font-black text-zinc-950 flex items-center gap-2 border-b border-zinc-100 pb-3">
            <IcUserPlus className="w-4 h-4 text-[#e4002b]" /> Registrar Cliente Manual
          </h2>

          <form action={crearClienteAction} className="space-y-4 text-xs font-semibold">
            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase text-[#e4002b]">
                Nombre Completo *
              </label>
              <input
                type="text"
                name="nombre"
                required
                placeholder="Ej. María Augusta Loaiza"
                className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase text-[#e4002b]">
                Teléfono / WhatsApp * (Identificador)
              </label>
              <input
                type="tel"
                name="telefono"
                required
                placeholder="0991234567"
                className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase text-[#e4002b]">
                Correo Electrónico
              </label>
              <input
                type="email"
                name="email"
                placeholder="cliente@gmail.com"
                className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#e4002b] hover:bg-[#c70024] text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md"
            >
              Guardar en Club Roma
            </button>
          </form>
        </div>

        {/* Listado de Clientes Registrados */}
        <div className="lg:col-span-2 bg-white border-2 border-zinc-100 rounded-3xl p-6 sm:p-7 space-y-5 shadow-xl">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
            <div>
              <h2 className="font-serif text-lg font-black text-zinc-950 flex items-center gap-2">
                <IcUsers className="w-4.5 h-4.5 text-[#e4002b]" /> Directorio de Clientes ({clientes.length})
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5 font-medium">
                Se registran automáticamente al pedir desde la web/mesa o al escanear el QR de fidelización.
              </p>
            </div>
          </div>

          {/* Listado de Clientes Paginado */}
          <AdminClientesListClient clientes={clientes} />
        </div>
      </div>
    </div>
  );
}
