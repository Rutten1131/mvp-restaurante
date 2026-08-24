"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

interface PlatoDb {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: string;
  imagenUrl: string | null;
  categoria?: { id: number; nombre: string } | null;
}

interface HomeClientProps {
  initialPlatos?: PlatoDb[];
}

const fallbackHeroDishes = [
  {
    id: "margherita",
    nombre: "Margherita Romana",
    categoria: "Pizza al Horno de Leña",
    tagline: "Salsa casera de tomate madurado al sol, mozzarella fresca di bufala, hojas de albahaca fresca y aceite de oliva virgen extra.",
    precio: "$8.50",
    tiempo: "12 min",
    calificacion: "4.9 ★ (Más Pedida)",
    badge: "🔥 100% Horno a Leña",
    imagen: "/images/hero-pizza.jpg",
    ingredientes: ["Mozzarella fresca", "Albahaca", "Tomate madurado", "Masa 48h"],
    colorAccent: "#e4002b",
  },
  {
    id: "lasagna",
    nombre: "Lasaña Roma al Forno",
    categoria: "Pasta Artesanal al Forno",
    tagline: "Capas de pasta fresca artesanal, ragú de carne de res braseada durante 6 horas y cremosa bechamel gratinada.",
    precio: "$9.90",
    tiempo: "15 min",
    calificacion: "5.0 ★ (Especialidad)",
    badge: "⭐ Plato Estrella",
    imagen: "/images/lasagna.jpg",
    ingredientes: ["Carne braseada", "Bechamel", "Parmesano reggiano", "Pasta fresca"],
    colorAccent: "#ffb703",
  },
  {
    id: "fettuccine",
    nombre: "Fettuccine ai Funghi & Trufa",
    categoria: "Pasta Fresca de Autor",
    tagline: "Fettuccine fresco hecho a mano con salteado de champiñones portobello, mantequilla aromatizada y toque de trufa.",
    precio: "$10.50",
    tiempo: "14 min",
    calificacion: "4.8 ★ (Gourmet)",
    badge: "👑 Chef's Special",
    imagen: "/images/pasta.jpg",
    ingredientes: ["Fettuccine al dente", "Portobello", "Aceite de trufa", "Vino blanco"],
    colorAccent: "#10b981",
  },
  {
    id: "italo-lojana",
    nombre: "Pizza Ítalo-Lojana",
    categoria: "Especialidad Fusión",
    tagline: "Chorizo lojano artesanal, cebolla morada marinada, pimientos asados y doble queso mozzarella sobre masa crujiente.",
    precio: "$11.00",
    tiempo: "12 min",
    calificacion: "4.9 ★ (Orgullo Lojano)",
    badge: "🍕 Sabor de Nuestra Tierra",
    imagen: "/images/hero-pizza.jpg",
    ingredientes: ["Chorizo de Loja", "Cebolla morada", "Doble mozzarella", "Horno a leña"],
    colorAccent: "#e4002b",
  },
];

const liveTickerNotifications = [
  "🔥 Horno de leña encendido a 450°C en Loja",
  "🍕 Saliendo del horno: 1x Pizza Margherita Familiar",
  "🛵 Envíos a domicilio activos en toda la ciudad",
  "🍝 Preparando pasta fresca artesanal para hoy",
  "⭐️ Calificación 4.9/5 con más de 2,400 comensales felices",
];

const menuPreview = [
  {
    category: "Pizzas a la Leña",
    items: [
      { name: "Margherita", detail: "Mozzarella · albahaca · tomate", price: "$8.50" },
      { name: "Pepperoni Speciale", detail: "Pepperoni · extra mozzarella", price: "$9.50" },
      { name: "Quattro Formaggi", detail: "Mozzarella · gorgonzola · parmesano · gouda", price: "$11.50" },
    ],
  },
  {
    category: "Pastas Artesanales",
    items: [
      { name: "Lasaña Roma", detail: "Carne braseada · bechamel · gratinada", price: "$9.90" },
      { name: "Fettuccine Alfredo", detail: "Crema de leche · pollo grillado", price: "$8.90" },
      { name: "Spaghetti Bolognese", detail: "Salsa bolognesa artesanal", price: "$8.50" },
    ],
  },
];

export default function HomeClient({ initialPlatos = [] }: HomeClientProps) {
  const heroDishes =
    initialPlatos && initialPlatos.length > 0
      ? initialPlatos.map((p, index) => ({
          id: String(p.id),
          nombre: p.nombre,
          categoria: p.categoria?.nombre ? `Especialidad ${p.categoria.nombre}` : "Horno de Leña",
          tagline: p.descripcion || "Elaborado con masa madurada 48h e ingredientes frescos seleccionados.",
          precio: `$${Number(p.precio).toFixed(2)}`,
          tiempo: index % 2 === 0 ? "12 min" : "15 min",
          calificacion: "4.9 ★",
          badge: index === 0 ? "🔥 Más Pedido" : index === 1 ? "⭐ Especialidad" : "🍕 Receta de Casa",
          imagen: p.imagenUrl || (index % 2 === 0 ? "/images/hero-pizza.jpg" : "/images/lasagna.jpg"),
          ingredientes: ["Masa 48h", "Queso mozzarella", "Horno a leña"],
          colorAccent: index === 0 ? "#e4002b" : index === 1 ? "#ffb703" : "#10b981",
        }))
      : fallbackHeroDishes;

  const [selectedDishIndex, setSelectedDishIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [tickerIndex, setTickerIndex] = useState(0);

  const currentDish = heroDishes[selectedDishIndex] || heroDishes[0];

  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => {
      setSelectedDishIndex((prev) => (prev + 1) % heroDishes.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, heroDishes.length]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % liveTickerNotifications.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white text-zinc-900">
      {/* ═══════════════════════════════════════════════════
          1 · HERO SPOTLIGHT VIBRANTE ESTILO KFC
          ═══════════════════════════════════════════════════ */}
      <section className="relative min-h-[92vh] pt-24 pb-16 lg:pt-32 lg:pb-20 overflow-hidden flex items-center bg-gradient-to-b from-red-50/50 via-white to-white">
        
        {/* Ambient background glows */}
        <div className="absolute top-10 left-10 w-[500px] h-[500px] bg-[#e4002b]/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-[#ffb703]/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-5 lg:px-8 w-full">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Columna Izquierda */}
            <div className="lg:col-span-6 space-y-6 animate-fadeInUp">
              
              {/* Ticker de Actividad en Vivo */}
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white border-2 border-red-100 shadow-md group">
                <div className="flex h-3.5 w-6 rounded-[3px] overflow-hidden shadow-inner shrink-0">
                  <span className="w-1/3 bg-[#10b981]" />
                  <span className="w-1/3 bg-[#ffffff]" />
                  <span className="w-1/3 bg-[#e4002b]" />
                </div>
                <span className="text-xs font-bold tracking-wide text-[#e4002b] transition-all duration-500">
                  {liveTickerNotifications[tickerIndex]}
                </span>
              </div>

              {/* Titular Principal */}
              <div className="space-y-2">
                <span className="block font-script text-3xl sm:text-4xl lg:text-5xl text-[#e4002b] animate-float" style={{ animationDuration: "6s" }}>
                  Benvenuti a Roma
                </span>
                <h1 className="font-serif text-4xl sm:text-6xl lg:text-6xl font-black text-zinc-950 leading-[1.08] tracking-tight">
                  La mesa a la que <br />
                  <span className="text-[#e4002b] relative inline-block">
                    siempre
                    <span className="absolute -bottom-1 left-0 w-full h-[4px] bg-[#e4002b] rounded-full" />
                  </span>{" "}
                  quieres{" "}
                  <span className="italic text-[#ffb703]">
                    volver.
                  </span>
                </h1>
              </div>

              {/* Párrafo descriptivo */}
              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl font-medium">
                25 años encendiendo la leña cada día en Loja. Masa madurada durante 48 horas, ingredientes italianos selectos y la calidez de nuestra casa para recibir a tu familia.
              </p>

              {/* Botones de Acción */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/app/menu"
                  className="group relative inline-flex items-center gap-3 px-8 py-4 bg-[#e4002b] hover:bg-[#c70024] text-white text-sm font-black uppercase tracking-wider rounded-full shadow-[0_8px_30px_rgba(228,0,43,0.4)] hover:shadow-[0_12px_35px_rgba(228,0,43,0.6)] transition-all duration-300 transform hover:-translate-y-1 overflow-hidden"
                >
                  <span className="absolute inset-0 w-1/2 h-full bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-1000" />
                  <svg className="w-5 h-5 text-white shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  <span>Pedir Online ({currentDish.precio})</span>
                </Link>

                <Link
                  href="/reserva"
                  className="inline-flex items-center gap-2 px-7 py-4 text-sm font-black uppercase tracking-wider text-zinc-900 bg-amber-100/80 hover:bg-[#ffb703] border-2 border-[#ffb703] rounded-full transition-all duration-300 transform hover:-translate-y-0.5 shadow-sm"
                >
                  Reservar Mesa
                </Link>
              </div>

              {/* Métricas y Estado */}
              <div className="pt-4 border-t border-zinc-200 flex flex-wrap items-center gap-6 text-xs text-zinc-600 font-semibold">
                <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] animate-pulse" />
                  <span className="text-zinc-900 font-bold">Abierto hoy:</span> 11:00 AM – 8:30 PM
                </div>
                <div className="flex items-center gap-1.5 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200 text-zinc-900 font-bold">
                  <span className="text-[#ffb703]">★ 4.9 en Loja</span>
                  <span className="text-zinc-500 font-medium">(+2,400 opiniones)</span>
                </div>
              </div>

            </div>

            {/* Columna Derecha: Spotlight Interactivo */}
            <div className="lg:col-span-6 relative">
              
              {/* Sello Circular Giratorio */}
              <div className="absolute -top-8 -right-6 z-20 hidden sm:block">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg className="w-full h-full animate-spin-slow text-[#e4002b]" viewBox="0 0 100 100">
                    <path
                      id="circlePath"
                      d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
                      fill="transparent"
                    />
                    <text className="text-[9.5px] uppercase tracking-[2.8px] font-black fill-current">
                      <textPath href="#circlePath">
                        • ROMA PIZZERÍA • 25 AÑOS LOJA •
                      </textPath>
                    </text>
                  </svg>
                  <div className="absolute w-12 h-12 rounded-full bg-white border-2 border-[#e4002b] flex items-center justify-center shadow-lg">
                    <span className="text-xl">🔥</span>
                  </div>
                </div>
              </div>

              {/* Tarjeta del plato */}
              <div className="relative rounded-3xl overflow-hidden bg-white border-2 border-zinc-100 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] card-lift group">
                
                {/* Barra de progreso */}
                <div className="absolute top-0 inset-x-0 h-2 bg-zinc-100 z-30 overflow-hidden">
                  <div
                    key={selectedDishIndex}
                    className="h-full bg-gradient-to-r from-[#10b981] via-[#ffb703] to-[#e4002b]"
                    style={{
                      width: "100%",
                      animation: isAutoPlaying ? "shimmer 5s linear infinite" : "none",
                    }}
                  />
                </div>

                {/* Imagen del plato */}
                <div className="relative h-[340px] sm:h-[400px] w-full overflow-hidden">
                  <Image
                    key={currentDish.id}
                    src={currentDish.imagen}
                    alt={currentDish.nombre}
                    fill
                    className="object-cover object-center group-hover:scale-105 transition-all duration-1000 animate-fadeIn"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
                  
                  {/* Badge */}
                  <div className="absolute top-5 left-5 bg-[#e4002b] text-white px-4 py-1.5 rounded-full flex items-center gap-2 shadow-lg">
                    <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                    <span className="text-xs font-black uppercase tracking-wider text-white">
                      {currentDish.badge}
                    </span>
                  </div>

                  {/* Micro-badge */}
                  <div className="absolute bottom-6 right-5 bg-white/95 px-3.5 py-1.5 rounded-xl border border-zinc-200 shadow-md hidden sm:flex items-center gap-2">
                    <span className="text-base">♨️</span>
                    <span className="text-xs font-bold text-zinc-900">Horno a 450°C</span>
                  </div>

                  {/* Precio */}
                  <div className="absolute top-5 right-5 bg-[#ffb703] text-zinc-950 px-4 py-1.5 rounded-full shadow-xl border-2 border-white">
                    <span className="font-serif text-2xl font-black">
                      {currentDish.precio}
                    </span>
                  </div>
                </div>

                {/* Detalle */}
                <div className="p-6 sm:p-7 space-y-4 relative z-10 bg-white">
                  <div className="flex justify-between items-baseline flex-wrap gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#e4002b]">
                        {currentDish.categoria}
                      </span>
                      <h3 className="font-serif text-2xl sm:text-3xl font-black text-zinc-950 mt-0.5">
                        {currentDish.nombre}
                      </h3>
                    </div>
                    <span className="text-xs font-bold text-zinc-700 bg-zinc-100 px-3 py-1 rounded-full border border-zinc-200">
                      ⏱️ {currentDish.tiempo}
                    </span>
                  </div>

                  <p className="text-sm text-zinc-600 leading-relaxed font-medium">
                    {currentDish.tagline}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {currentDish.ingredientes.map((ing) => (
                      <span
                        key={ing}
                        className="text-xs font-semibold bg-red-50 text-[#e4002b] px-3 py-1 rounded-full border border-red-100"
                      >
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Selector de Platos */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 p-2 bg-white border-2 border-zinc-100 rounded-2xl shadow-md">
                <div className="flex flex-wrap items-center gap-1.5 flex-1">
                  {heroDishes.map((dish, idx) => (
                    <button
                      key={dish.id}
                      onClick={() => {
                        setSelectedDishIndex(idx);
                        setIsAutoPlaying(false);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-300 flex items-center gap-1.5 ${
                        selectedDishIndex === idx
                          ? "bg-[#e4002b] text-white shadow-md shadow-[#e4002b]/40"
                          : "bg-zinc-100 text-zinc-700 hover:text-zinc-950 hover:bg-zinc-200"
                      }`}
                    >
                      <span>{idx === 0 ? "🍕" : idx === 1 ? "🍝" : idx === 2 ? "🍄" : "🔥"}</span>
                      <span>{dish.nombre.split(" ")[0]}</span>
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                  title={isAutoPlaying ? "Pausar rotación" : "Activar rotación automática"}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-zinc-100 border border-zinc-200 text-zinc-700 hover:text-[#e4002b] transition-colors"
                >
                  {isAutoPlaying ? "⏸ Auto" : "▶ Play"}
                </button>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════
          2 · INTRO & HISTORIA
          ═══════════════════════════════════ */}
      <section className="relative bg-zinc-50 py-24 lg:py-32 overflow-hidden border-y border-zinc-200">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          <div className="lg:col-span-5 relative h-[420px] sm:h-[480px]">
            <div className="absolute inset-y-0 left-0 w-[65%] rounded-3xl overflow-hidden border-2 border-white shadow-2xl animate-slideInLeft">
              <Image
                src="/images/chef-oven.jpg"
                alt="Maestro pizzero en el horno de leña"
                fill
                className="object-cover"
              />
            </div>
            <div className="absolute bottom-0 right-0 w-[50%] h-[55%] rounded-3xl overflow-hidden border-4 border-white shadow-2xl animate-slideInRight delay-200">
              <Image
                src="/images/lasagna.jpg"
                alt="Lasaña artesanal"
                fill
                className="object-cover"
              />
            </div>
            <div className="absolute top-6 right-8 bg-white border-2 border-[#ffb703] rounded-2xl px-5 py-4 text-center animate-float animate-scaleIn delay-400 shadow-xl">
              <span className="block font-serif text-3xl font-black text-[#e4002b] leading-none">25</span>
              <span className="block text-[10px] uppercase font-black tracking-[0.15em] text-zinc-800 mt-1">
                Años en Loja
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 lg:pl-10 space-y-6">
            <div className="ornament-divider justify-start">
              <span className="text-xs font-black uppercase tracking-[0.2em] text-[#e4002b]">
                Nuestra Historia
              </span>
            </div>

            <h2 className="font-serif text-[clamp(2rem,4vw,3.2rem)] font-black text-zinc-950 leading-[1.15]">
              Donde la tradición italiana <br className="hidden sm:block" />
              se encuentra con el <span className="text-[#10b981]">sabor lojano</span>
            </h2>

            <p className="text-base text-zinc-600 leading-[1.8] max-w-lg font-medium">
              En el año 2001, Roma Restaurante Pizzería encendió por primera vez
              las brasas de su horno en la ciudad de Loja. Desde entonces, cada
              pizza, cada pasta y cada lasaña que sale de nuestra cocina lleva
              consigo el respeto por la técnica centenaria italiana y el cariño
              de servir a nuestros vecinos como familia.
            </p>

            <div className="flex gap-10 pt-2">
              <div>
                <span className="block font-serif text-3xl font-black text-[#e4002b]">100%</span>
                <span className="block text-xs font-bold text-zinc-700 mt-1">Horno de leña</span>
              </div>
              <div>
                <span className="block font-serif text-3xl font-black text-[#ffb703]">48h</span>
                <span className="block text-xs font-bold text-zinc-700 mt-1">Fermentación de masa</span>
              </div>
              <div>
                <span className="block font-serif text-3xl font-black text-[#10b981]">Local</span>
                <span className="block text-xs font-bold text-zinc-700 mt-1">Ingredientes lojanos</span>
              </div>
            </div>

            <Link
              href="/nosotros"
              className="group inline-flex items-center gap-2 text-sm font-black text-[#e4002b] hover:text-[#c70024] transition-colors pt-2"
            >
              Leer nuestra historia completa
              <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════
          3 · ESPECIALES DEL DÍA
          ═══════════════════════════════════ */}
      <section className="relative py-24 lg:py-32 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="text-center space-y-3 mb-16">
            <div className="ornament-divider">
              <span className="text-xs font-black uppercase tracking-[0.2em] text-[#e4002b]">
                Especiales del Día
              </span>
            </div>
            <h2 className="font-serif text-[clamp(2rem,4vw,3.2rem)] font-black text-zinc-950">
              Lo que más piden nuestros comensales
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {heroDishes.slice(0, 3).map((dish, i) => (
              <div
                key={dish.id}
                className={`card-lift group relative rounded-3xl overflow-hidden bg-white border-2 border-zinc-100 hover:border-[#e4002b] shadow-xl ${
                  i === 1 ? "md:-mt-4 ring-2 ring-[#ffb703]" : ""
                }`}
              >
                <div className="relative h-64 overflow-hidden">
                  <Image
                    src={dish.imagen}
                    alt={dish.nombre}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
                  <div className="absolute top-4 right-4 bg-[#ffb703] text-zinc-950 rounded-full px-3.5 py-1 text-sm font-black shadow-lg border border-white">
                    {dish.precio}
                  </div>
                  <div className="absolute top-4 left-4 bg-[#e4002b] text-white rounded-full px-3.5 py-1 text-xs font-black uppercase tracking-wider shadow-md">
                    {dish.badge}
                  </div>
                </div>

                <div className="p-6 space-y-2 bg-white">
                  <h3 className="font-serif text-2xl font-black text-zinc-950 group-hover:text-[#e4002b] transition-colors duration-300">
                    {dish.nombre}
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed font-medium">
                    {dish.tagline}
                  </p>
                </div>

                <div className="px-6 pb-6 pt-2 bg-white">
                  <Link
                    href="/app/menu"
                    className="flex items-center justify-between px-5 py-3 rounded-2xl bg-[#e4002b] hover:bg-[#c70024] text-white text-xs font-black uppercase tracking-wider transition-all duration-300 shadow-[0_4px_15px_rgba(228,0,43,0.35)]"
                  >
                    <span>Pedir este plato</span>
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════
          4 · MENU PREVIEW
          ═══════════════════════════════════ */}
      <section className="relative py-24 lg:py-32 bg-zinc-50 overflow-hidden border-t border-zinc-200">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-16 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-32 space-y-6">
              <div className="ornament-divider justify-start">
                <span className="text-xs font-black uppercase tracking-[0.2em] text-[#e4002b]">
                  Nuestra Carta
                </span>
              </div>
              <h2 className="font-serif text-[clamp(2rem,4vw,3.2rem)] font-black text-zinc-950 leading-[1.15]">
                Descubre lo que <br className="hidden sm:block" />
                <span className="text-[#e4002b] italic">preparamos para ti</span>
              </h2>
              <p className="text-base text-zinc-600 leading-[1.8] font-medium">
                Cada plato sale de nuestro horno de leña y de las manos de nuestros maestros.
                Ingredientes frescos, recetas con alma y una presentación que honra la tradición.
              </p>
              <Link
                href="/app/menu"
                className="group inline-flex items-center gap-3 px-8 py-4 bg-[#e4002b] text-white text-sm font-black uppercase tracking-wider rounded-full hover:bg-[#c70024] transition-all duration-300 shadow-[0_8px_25px_rgba(228,0,43,0.35)] hover:scale-[1.02]"
              >
                Ver carta completa
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>

            <div className="lg:col-span-7 space-y-8">
              {menuPreview.map((section) => (
                <div key={section.category} className="bg-white p-7 rounded-3xl border-2 border-zinc-100 shadow-lg">
                  <h3 className="font-serif text-2xl font-black text-zinc-950 mb-6 flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-[#e4002b]" />
                    {section.category}
                  </h3>
                  <div className="space-y-1">
                    {section.items.map((item) => (
                      <div
                        key={item.name}
                        className="group flex items-baseline justify-between py-4 border-b border-zinc-100 hover:border-[#e4002b]/40 transition-colors"
                      >
                        <div className="space-y-1">
                          <span className="font-serif text-lg font-black text-zinc-900 group-hover:text-[#e4002b] transition-colors duration-300">
                            {item.name}
                          </span>
                          <span className="block text-xs font-semibold text-zinc-500">
                            {item.detail}
                          </span>
                        </div>
                        <span className="flex-1 mx-4 border-b border-dotted border-zinc-300 translate-y-[-4px]" />
                        <span className="font-serif text-xl font-black text-[#e4002b] shrink-0">
                          {item.price}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════
          5 · CTA BANNER VIBRANTE
          ═══════════════════════════════════ */}
      <section className="relative py-28 sm:py-36 overflow-hidden bg-[#e4002b] text-white">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

        <div className="relative z-10 max-w-3xl mx-auto px-5 text-center space-y-6">
          <span className="font-script text-[clamp(2.5rem,5vw,4rem)] text-[#ffb703] leading-none">
            Tu mesa te espera
          </span>
          <h2 className="font-serif text-[clamp(2rem,4vw,3.2rem)] font-black text-white leading-tight">
            Reserva tu experiencia en Roma <br className="hidden sm:block" />
            o pide directamente a tu puerta
          </h2>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-white pt-2">
            <span className="flex items-center gap-2 bg-black/20 backdrop-blur-md border border-white/20 px-4 py-2.5 rounded-full shadow-md">
              <svg className="w-4 h-4 text-[#ffb703]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Lun – Sáb · 11 am – 8:30 pm
            </span>
            <span className="flex items-center gap-2 bg-black/20 backdrop-blur-md border border-white/20 px-4 py-2.5 rounded-full shadow-md">
              <svg className="w-4 h-4 text-[#10b981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              098 767 0140
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/reserva"
              className="w-full sm:w-auto px-8 py-4 bg-[#ffb703] text-zinc-950 text-sm font-black uppercase tracking-wider rounded-full hover:bg-[#ffa500] transition-all duration-300 shadow-[0_8px_25px_rgba(0,0,0,0.25)] text-center hover:scale-105"
            >
              Reservar mesa online
            </Link>
            <a
              href="https://wa.me/593987670140?text=Hola%20Roma,%20quisiera%20hacer%20un%20pedido"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-8 py-4 bg-white text-[#e4002b] text-sm font-black uppercase tracking-wider rounded-full hover:bg-zinc-100 transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(0,0,0,0.25)] hover:scale-105"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z" />
              </svg>
              Pedir por WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
