"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function ContactoPage() {
  const [enviado, setEnviado] = useState(false);
  const [mensajeData, setMensajeData] = useState({
    nombre: "",
    email: "",
    telefono: "",
    asunto: "Consulta General",
    mensaje: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEnviado(true);
  };

  return (
    <div className="min-h-screen pb-28 bg-white text-zinc-900">
      {/* Banner */}
      <section className="relative h-[45vh] min-h-[340px] flex items-end pb-12 overflow-hidden">
        <div className="absolute inset-0">
          <Image src="/images/hero-pizza.jpg" alt="Contacto Roma" fill className="object-cover animate-slowZoom" priority />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/40 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-5 lg:px-8 w-full animate-fadeInUp">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-300 mb-3">
            <Link href="/" className="hover:text-[#ffb703] transition-colors">Inicio</Link>
            <span className="mx-2 text-white/40">/</span>
            <span className="text-white">Contacto</span>
          </div>
          <h1 className="font-serif text-[clamp(2.5rem,5vw,4rem)] font-black text-white">
            Ubicación & <span className="text-[#ffb703] italic">Contacto</span>
          </h1>
          <p className="text-base text-zinc-200 mt-2 max-w-md font-medium">
            Visítanos en nuestro local o contáctanos para pedidos, reservas y eventos.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-16">
        {/* Contact Info Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {/* Card 1: Ubicación */}
          <div className="card-lift bg-white border-2 border-zinc-100 hover:border-[#e4002b] p-8 rounded-3xl space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center text-[#e4002b] shadow-sm">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="font-serif text-xl font-black text-zinc-950">Nuestra Dirección</h3>
            <p className="text-sm text-zinc-600 leading-relaxed font-medium">
              Av. Eugenio Espejo 200-100 y Shuaras, junto a la Clínica Medilab, Loja – Ecuador.
            </p>
          </div>

          {/* Card 2: Teléfono & WhatsApp */}
          <div className="card-lift bg-white border-2 border-zinc-100 hover:border-[#10b981] p-8 rounded-3xl space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#10b981] shadow-sm">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </div>
            <h3 className="font-serif text-xl font-black text-zinc-950">Pedidos & WhatsApp</h3>
            <p className="text-sm text-zinc-600 leading-relaxed font-medium">
              Línea directa: <strong className="text-zinc-950 font-black">098 767 0140</strong>
            </p>
            <a
              href="https://wa.me/593987670140"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#10b981] hover:text-[#059669] transition-colors"
            >
              <span>Chatear por WhatsApp</span>
              <span>→</span>
            </a>
          </div>

          {/* Card 3: Horarios */}
          <div className="card-lift bg-white border-2 border-zinc-100 hover:border-[#ffb703] p-8 rounded-3xl space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-[#ffb703] shadow-sm">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="font-serif text-xl font-black text-zinc-950">Horario de Atención</h3>
            <p className="text-sm text-zinc-600 leading-relaxed font-medium">
              Lunes a Sábado: <strong className="text-zinc-950">11:00 AM – 8:30 PM</strong> <br />
              Domingos: <span className="text-[#e4002b] font-black">Cerrado</span>
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Form */}
          <div className="lg:col-span-6 bg-white border-2 border-zinc-100 rounded-3xl p-8 sm:p-10 space-y-6 shadow-2xl">
            <div className="border-b border-zinc-100 pb-4">
              <h2 className="font-serif text-2xl font-black text-zinc-950">Escríbenos un Mensaje</h2>
              <p className="text-xs text-zinc-500 mt-1 font-semibold">¿Tienes preguntas sobre eventos o pedidos especiales?</p>
            </div>

            {enviado ? (
              <div className="bg-emerald-50 p-8 rounded-3xl text-center space-y-4 border-2 border-emerald-200 shadow-xl">
                <span className="text-4xl">✨</span>
                <h3 className="font-serif text-2xl font-black text-zinc-950">¡Mensaje Enviado!</h3>
                <p className="text-sm text-zinc-700 font-medium">Gracias por contactar a Roma. Te responderemos muy pronto.</p>
                <button
                  onClick={() => setEnviado(false)}
                  className="mt-2 text-xs font-black uppercase tracking-wider text-[#e4002b] hover:underline"
                >
                  Enviar otro mensaje
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase tracking-[0.15em] text-[#e4002b]">Nombre *</label>
                    <input
                      type="text"
                      required
                      placeholder="Tu nombre"
                      value={mensajeData.nombre}
                      onChange={(e) => setMensajeData({ ...mensajeData, nombre: e.target.value })}
                      className="w-full bg-zinc-50 border-2 border-zinc-200 focus:border-[#e4002b] rounded-2xl px-4 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none transition-colors font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase tracking-[0.15em] text-[#e4002b]">Teléfono</label>
                    <input
                      type="tel"
                      placeholder="098 767 0140"
                      value={mensajeData.telefono}
                      onChange={(e) => setMensajeData({ ...mensajeData, telefono: e.target.value })}
                      className="w-full bg-zinc-50 border-2 border-zinc-200 focus:border-[#e4002b] rounded-2xl px-4 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none transition-colors font-semibold"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase tracking-[0.15em] text-[#e4002b]">Correo Electrónico *</label>
                  <input
                    type="email"
                    required
                    placeholder="correo@ejemplo.com"
                    value={mensajeData.email}
                    onChange={(e) => setMensajeData({ ...mensajeData, email: e.target.value })}
                    className="w-full bg-zinc-50 border-2 border-zinc-200 focus:border-[#e4002b] rounded-2xl px-4 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none transition-colors font-semibold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase tracking-[0.15em] text-[#e4002b]">Mensaje *</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Escribe tu consulta o requerimiento..."
                    value={mensajeData.mensaje}
                    onChange={(e) => setMensajeData({ ...mensajeData, mensaje: e.target.value })}
                    className="w-full bg-zinc-50 border-2 border-zinc-200 focus:border-[#e4002b] rounded-2xl px-4 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none transition-colors font-semibold"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-[#e4002b] hover:bg-[#c70024] text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-[0_8px_25px_rgba(228,0,43,0.4)] hover:scale-[1.02] transition-all"
                >
                  Enviar Mensaje
                </button>
              </form>
            )}
          </div>

          {/* Google Maps Embed */}
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-serif text-2xl font-black text-zinc-950">Encuéntranos en Google Maps</h2>
            <div className="rounded-3xl overflow-hidden border-2 border-zinc-100 h-[440px] shadow-2xl relative">
              <iframe
                title="Ubicación de Roma Restaurante Pizzería en Loja"
                className="w-full h-full border-0 contrast-105"
                loading="lazy"
                src="https://www.google.com/maps?q=Av.+Eugenio+Espejo+y+Shuaras,+Loja,+Ecuador&output=embed"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
