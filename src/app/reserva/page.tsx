"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function ReservaPage() {
  const [form, setForm] = useState({
    nombre: "", telefono: "", fecha: "", hora: "19:30",
    personas: "2 personas", zona: "Salón Principal", comentarios: "",
  });
  const [done, setDone] = useState(false);

  const whatsappUrl = () => {
    const msg = `Hola Roma! Quisiera reservar:
• Nombre: ${form.nombre}
• Tel: ${form.telefono}
• Fecha: ${form.fecha}
• Hora: ${form.hora}
• Personas: ${form.personas}
• Zona: ${form.zona}
• Notas: ${form.comentarios || "—"}`;
    return `https://wa.me/593987670140?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="min-h-screen pb-28 bg-white text-zinc-900">
      {/* Banner */}
      <section className="relative h-[45vh] min-h-[340px] flex items-end pb-12 overflow-hidden">
        <div className="absolute inset-0">
          <Image src="/images/hero-pizza.jpg" alt="Reserva" fill className="object-cover animate-slowZoom" priority />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/40 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-5 lg:px-8 w-full animate-fadeInUp">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-300 mb-3">
            <Link href="/" className="hover:text-[#ffb703] transition-colors">Inicio</Link>
            <span className="mx-2 text-white/40">/</span>
            <span className="text-white">Reservar</span>
          </div>
          <h1 className="font-serif text-[clamp(2.5rem,5vw,4rem)] font-black text-white">
            Reservar <span className="text-[#ffb703] italic">Mesa</span>
          </h1>
          <p className="text-base text-zinc-200 mt-2 max-w-md font-medium">
            Asegura tu lugar para una noche especial con el auténtico sabor italiano en Roma.
          </p>
        </div>
      </section>

      <div className="max-w-2xl mx-auto px-5 lg:px-8 pt-16">
        {done ? (
          <div className="bg-white border-2 border-[#10b981] rounded-3xl p-8 sm:p-12 text-center space-y-6 animate-scaleIn shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-[#10b981] flex items-center justify-center mx-auto text-[#10b981] shadow-lg">
              <svg className="w-8 h-8 text-[#10b981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="font-serif text-3xl font-black text-zinc-950">¡Reserva preparada!</h2>
            <p className="text-sm text-zinc-600 max-w-sm mx-auto font-medium">
              Confirma tu reserva por WhatsApp para que nuestro equipo te guarde la mejor mesa.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-8 py-4 bg-[#10b981] hover:bg-[#059669] text-white text-xs font-black uppercase tracking-wider rounded-full transition-all shadow-[0_8px_25px_rgba(16,185,129,0.35)] hover:scale-105"
              >
                Confirmar por WhatsApp
              </a>
              <button
                onClick={() => setDone(false)}
                className="px-7 py-3.5 text-xs font-bold text-zinc-700 border border-zinc-300 rounded-full hover:bg-zinc-100 transition-colors"
              >
                Modificar Datos
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => { e.preventDefault(); setDone(true); }}
            className="bg-white border-2 border-zinc-100 rounded-3xl p-8 sm:p-10 space-y-7 shadow-2xl"
          >
            <div className="border-b border-zinc-100 pb-4 mb-2">
              <h2 className="font-serif text-2xl font-black text-zinc-950">Datos de Reservación</h2>
              <p className="text-xs text-zinc-500 mt-1 font-semibold">Completa el formulario y te confirmamos al instante</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              {[
                { label: "Nombre Completo", key: "nombre" as const, type: "text", placeholder: "Carlos Loayza", required: true },
                { label: "Teléfono / WhatsApp", key: "telefono" as const, type: "tel", placeholder: "098 767 0140", required: true },
                { label: "Fecha de Visita", key: "fecha" as const, type: "date", placeholder: "", required: true },
              ].map((f) => (
                <div key={f.key} className="space-y-1.5">
                  <label className="text-xs font-black uppercase tracking-[0.15em] text-[#e4002b]">{f.label}</label>
                  <input
                    type={f.type}
                    required={f.required}
                    placeholder={f.placeholder}
                    value={form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    className="w-full bg-zinc-50 border-2 border-zinc-200 focus:border-[#e4002b] rounded-2xl px-4 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none transition-colors font-semibold"
                  />
                </div>
              ))}

              {[
                { label: "Hora", key: "hora" as const, options: ["12:00 PM", "13:30 PM", "18:30 PM", "19:30 PM", "20:00 PM"] },
                { label: "Personas", key: "personas" as const, options: ["1 persona", "2 personas", "4 personas", "6 personas", "8+ personas"] },
                { label: "Zona Preferida", key: "zona" as const, options: ["Salón Principal", "Terraza", "Zona Reservada"] },
              ].map((s) => (
                <div key={s.key} className="space-y-1.5">
                  <label className="text-xs font-black uppercase tracking-[0.15em] text-[#e4002b]">{s.label}</label>
                  <select
                    value={form[s.key]}
                    onChange={(e) => setForm({ ...form, [s.key]: e.target.value })}
                    className="w-full bg-zinc-50 border-2 border-zinc-200 focus:border-[#e4002b] rounded-2xl px-4 py-3.5 text-sm text-zinc-900 focus:outline-none transition-colors font-semibold"
                  >
                    {s.options.map((o) => (
                      <option key={o} value={o} className="bg-white text-zinc-900">{o}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase tracking-[0.15em] text-[#e4002b]">Comentarios u Ocasión Especial</label>
              <textarea
                rows={3}
                placeholder="Cumpleaños, aniversario, silla para bebé, preferencia de mesa..."
                value={form.comentarios}
                onChange={(e) => setForm({ ...form, comentarios: e.target.value })}
                className="w-full bg-zinc-50 border-2 border-zinc-200 focus:border-[#e4002b] rounded-2xl px-4 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none transition-colors font-semibold"
              />
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-[#e4002b] hover:bg-[#c70024] text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-[0_8px_25px_rgba(228,0,43,0.4)] hover:scale-[1.02] transition-all"
            >
              Confirmar Reservación
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
