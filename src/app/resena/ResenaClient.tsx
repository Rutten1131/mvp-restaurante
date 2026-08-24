"use client";

import { useState, useTransition } from "react";
import {
  registrarClienteAction,
  guardarResenaAction,
} from "../fidelizacion/actions";

const GOOGLE_REVIEW_URL =
  process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL ??
  "https://search.google.com/local/writereview?placeid=ChIJXXXXXXXXXXXXXXXXXXXX";

type Step = 1 | 2 | "done";

export default function ResenaClient() {
  const [step, setStep] = useState<Step>(1);
  const [clienteId, setClienteId] = useState<number | null>(null);
  const [finalRating, setFinalRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Step 1
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");

  // Step 2
  const [comentario, setComentario] = useState("");

  const inputCls =
    "w-full bg-zinc-50 border-2 border-zinc-200 focus:border-[#e4002b] rounded-2xl px-4 py-3.5 text-zinc-900 placeholder-zinc-400 focus:outline-none transition-all text-sm font-semibold shadow-inner";
  const labelCls =
    "block text-xs font-black uppercase tracking-wider text-[#e4002b] mb-1.5";

  const handleStep1 = () => {
    if (!nombre.trim() || !telefono.trim()) {
      setError("Por favor completa nombre y teléfono.");
      return;
    }
    setError(null);
    const fd = new FormData();
    fd.append("nombre", nombre);
    fd.append("telefono", telefono);

    startTransition(async () => {
      const res = await registrarClienteAction(fd);
      if ("error" in res) {
        setError(res.error);
      } else {
        setClienteId(res.clienteId);
        setStep(2);
      }
    });
  };

  const handleStep2 = () => {
    const stars = finalRating || hoverRating;
    if (!stars) {
      setError("Por favor selecciona una calificación.");
      return;
    }
    setError(null);
    const fd = new FormData();
    fd.append("clienteId", String(clienteId));
    fd.append("calificacion", String(stars));
    fd.append("comentario", comentario);

    startTransition(async () => {
      const res = await guardarResenaAction(fd);
      if ("error" in res) {
        setError(res.error);
      } else {
        setFinalRating(stars);
        setStep("done");
      }
    });
  };

  const stepNum = step === "done" ? 2 : (step as number);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col items-center justify-start px-4 py-8 pb-16">
      {/* Header */}
      <div className="text-center mb-6 mt-2">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 border-2 border-[#e4002b] mb-3 shadow-lg">
          <span className="text-3xl">⭐</span>
        </div>
        <h1 className="font-serif text-3xl font-black text-zinc-950 italic tracking-tight">
          Roma Pizzería
        </h1>
        <p className="text-xs font-bold text-zinc-600 mt-1">Califica tu experiencia</p>
      </div>

      {/* Progress */}
      {step !== "done" && (
        <div className="w-full max-w-md mb-6">
          <div className="flex items-center justify-center gap-6 mb-2">
            {[1, 2].map((s) => (
              <div key={s} className="flex flex-col items-center gap-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border-2 transition-all ${
                    stepNum >= s
                      ? "bg-[#e4002b] border-[#e4002b] text-white shadow-md"
                      : "border-zinc-300 text-zinc-400 bg-white"
                  }`}
                >
                  {stepNum > s ? "✓" : s}
                </div>
                <span
                  className={`text-xs font-bold ${stepNum >= s ? "text-[#e4002b]" : "text-zinc-400"}`}
                >
                  {s === 1 ? "Tus Datos" : "Calificación"}
                </span>
              </div>
            ))}
          </div>
          <div className="relative h-2 bg-zinc-200 rounded-full overflow-hidden">
            <div
              className="absolute h-full bg-gradient-to-r from-[#ffb703] to-[#e4002b] rounded-full transition-all duration-500"
              style={{ width: `${((stepNum - 1) / 1) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Card */}
      <div className="w-full max-w-md bg-white border-2 border-zinc-100 rounded-3xl p-6 sm:p-8 shadow-2xl">
        {error && (
          <div className="mb-4 bg-red-100 border-2 border-red-300 text-red-700 text-xs rounded-2xl px-4 py-3 font-bold">
            {error}
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-serif text-2xl font-black text-zinc-950 italic">
                Antes de calificar...
              </h2>
              <p className="text-xs text-zinc-600 mt-1 font-semibold">
                Solo necesitamos dos datos para registrar tu opinión.
              </p>
            </div>

            <div>
              <label className={labelCls}>Nombre *</label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Tu nombre"
                className={inputCls}
                autoComplete="name"
              />
            </div>

            <div>
              <label className={labelCls}>Teléfono / WhatsApp *</label>
              <input
                type="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="0991234567"
                className={inputCls}
                autoComplete="tel"
              />
            </div>

            <button
              onClick={handleStep1}
              disabled={isPending}
              className="w-full py-4 bg-[#e4002b] hover:bg-[#c70024] text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-[0_8px_25px_rgba(228,0,43,0.4)] hover:scale-[1.02] transition-all disabled:opacity-50"
            >
              {isPending ? "Guardando..." : "Continuar →"}
            </button>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="text-center">
              <h2 className="font-serif text-2xl font-black text-zinc-950 italic">
                ¿Cómo fue tu experiencia?
              </h2>
              <p className="text-xs text-zinc-600 mt-1 font-semibold">
                Tu opinión es muy importante para nosotros.
              </p>
            </div>

            {/* Stars */}
            <div className="flex justify-center gap-3 py-4">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFinalRating(s)}
                  onMouseEnter={() => setHoverRating(s)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="text-4xl transition-all hover:scale-125 active:scale-110 drop-shadow-md"
                >
                  {s <= (hoverRating || finalRating) ? "⭐" : "☆"}
                </button>
              ))}
            </div>

            {(finalRating || hoverRating) > 0 && (
              <p className="text-center text-sm text-[#e4002b] font-black -mt-2">
                {["", "Muy malo 😞", "Malo 😕", "Regular 😐", "Bueno 😊", "¡Excelente! 🤩"][
                  finalRating || hoverRating
                ]}
              </p>
            )}

            {/* Feedback privado solo si < 5 */}
            {finalRating > 0 && finalRating < 5 && (
              <div>
                <label className={labelCls}>
                  ¿Qué podemos mejorar para llegar a 5 estrellas?
                </label>
                <textarea
                  rows={4}
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  placeholder="Cuéntanos qué falló o qué podemos hacer mejor..."
                  className={inputCls + " resize-none"}
                />
              </div>
            )}

            {finalRating === 5 && (
              <div>
                <label className={labelCls}>Añade un comentario (opcional)</label>
                <textarea
                  rows={3}
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  placeholder="¿Qué fue lo que más te gustó?"
                  className={inputCls + " resize-none"}
                />
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => { setStep(1); setError(null); }}
                className="flex-1 py-3.5 border-2 border-zinc-200 text-zinc-700 rounded-2xl hover:bg-zinc-100 transition-all text-xs font-bold uppercase tracking-wider"
              >
                ← Atrás
              </button>
              <button
                onClick={handleStep2}
                disabled={isPending || (!finalRating && !hoverRating)}
                className="flex-[2] py-4 bg-[#e4002b] hover:bg-[#c70024] text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-[0_8px_25px_rgba(228,0,43,0.4)] hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending ? "Enviando..." : "Enviar calificación"}
              </button>
            </div>
          </div>
        )}

        {/* DONE */}
        {step === "done" && (
          <div className="text-center space-y-5 py-4">
            <div className="text-5xl mb-2">{finalRating === 5 ? "🥳" : "🙏"}</div>

            <div>
              <h2 className="font-serif text-2xl font-black text-zinc-950 italic">
                {finalRating === 5
                  ? "¡Gracias, nos alegras el día!"
                  : "¡Gracias por tu honestidad!"}
              </h2>
              <p className="text-xs text-zinc-600 mt-2 font-medium">
                {finalRating === 5
                  ? "¿Podrías compartir esa experiencia en Google? Nos ayuda muchísimo a crecer."
                  : "Tu retroalimentación llega directo a nuestro equipo. Prometemos mejorar para ti."}
              </p>
            </div>

            {/* Google link (5 estrellas) */}
            {finalRating === 5 && (
              <a
                href={GOOGLE_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21.35 11.1H12v2.82h5.35c-.47 2.48-2.68 4.25-5.35 4.25-3.3 0-5.97-2.67-5.97-5.97s2.67-5.97 5.97-5.97c1.47 0 2.8.53 3.83 1.4l2.1-2.1C16.29 4.13 14.26 3.2 12 3.2 7.16 3.2 3.2 7.16 3.2 12s3.96 8.8 8.8 8.8 8.4-3.26 8.4-8.4c0-.56-.06-1.1-.05-1.3z" />
                </svg>
                Dejar reseña en Google Maps
              </a>
            )}

            {/* Feedback < 5 estrellas — agradecimiento */}
            {finalRating < 5 && (
              <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4">
                <p className="text-xs text-zinc-700 font-medium">
                  Tu opinión privada ha sido enviada al equipo de Roma. Trabajaremos para merecer tus 5 estrellas la próxima vez. 🍕
                </p>
              </div>
            )}

            <p className="text-xs text-zinc-500 font-semibold">
              Roma Restaurante Pizzería · Loja, Ecuador · Desde 2001
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
