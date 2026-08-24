import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Nuestra Historia & Tradición",
  description:
    "Más de 20 años de historia llevando la auténtica cocina italiana a Loja, Ecuador. Masa madurada, horno de leña tradicional y tradición familiar.",
  openGraph: {
    title: "Nuestra Historia & Tradición | Roma Pizzería Loja",
    description:
      "Más de 20 años de historia llevando la auténtica cocina italiana a Loja, Ecuador. Masa madurada, horno de leña tradicional y tradición familiar.",
    images: [
      {
        url: "/images/chef-oven.jpg",
        width: 1200,
        height: 630,
        alt: "Horno de Leña y Chef - Roma Restaurante Pizzería",
      },
    ],
  },
};

const pilares = [
  {
    titulo: "Horno de Leña",
    desc: "Nuestra masa madurada 48 horas alcanza el dorado perfecto y ese sabor ahumado de las verdaderas pizzerías napolitanas.",
    icono: "🔥",
  },
  {
    titulo: "Pasta Fresca Diaria",
    desc: "Elaboramos fettuccine, lasaña y ravioli cada mañana con sémola de trigo durum y huevos de granja.",
    icono: "🍝",
  },
  {
    titulo: "Ingredientes de la Tierra",
    desc: "Combinamos mozzarella di bufala y aceite de oliva con el sabor inigualable de los productos de Loja.",
    icono: "🌿",
  },
  {
    titulo: "25 Años de Familia",
    desc: "Desde 2001 hemos sido parte de celebraciones, reencuentros y cenas que se convierten en recuerdos.",
    icono: "👑",
  },
];

export default function NosotrosPage() {
  return (
    <div className="min-h-screen pb-28 bg-white text-zinc-900">
      {/* Banner */}
      <section className="relative h-[48vh] min-h-[350px] flex items-end pb-12 overflow-hidden">
        <div className="absolute inset-0">
          <Image src="/images/chef-oven.jpg" alt="Nosotros Roma" fill className="object-cover animate-slowZoom" priority />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/40 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-5 lg:px-8 w-full animate-fadeInUp">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-300 mb-3">
            <Link href="/" className="hover:text-[#ffb703] transition-colors">Inicio</Link>
            <span className="mx-2 text-white/40">/</span>
            <span className="text-white">Nosotros</span>
          </div>
          <h1 className="font-serif text-[clamp(2.5rem,5vw,4rem)] font-black text-white">
            Nuestra <span className="text-[#ffb703] italic">Historia</span>
          </h1>
        </div>
      </section>

      {/* Story */}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-20 grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="ornament-divider justify-start">
            <span className="text-xs font-black uppercase tracking-[0.2em] text-[#e4002b]">Desde 2001</span>
          </div>
          <h2 className="font-serif text-[clamp(2rem,4vw,3.2rem)] font-black text-zinc-950 leading-[1.15]">
            25 años siendo la mesa a la que <span className="text-[#e4002b]">siempre vuelves</span>
          </h2>
          <p className="text-base text-zinc-600 leading-[1.8] max-w-lg font-medium">
            Roma Restaurante Pizzería nació con un propósito simple: llevar a Loja la autenticidad de la cocina italiana con el cariño de una casa lojana. Desde la primera pizza que salió de nuestro horno de leña, supimos que estábamos creando algo especial.
          </p>
          <p className="text-base text-zinc-600 leading-[1.8] max-w-lg font-medium">
            Más de dos décadas después, seguimos manteniendo viva esa llama. Cada masa se fermenta con paciencia, cada salsa se prepara al amanecer y cada plato que llega a la mesa lleva consigo el orgullo de hacer las cosas bien.
          </p>

          <div className="p-6 bg-red-50/70 rounded-3xl border-l-4 border-[#e4002b] shadow-sm space-y-2 max-w-lg">
            <p className="font-serif italic text-zinc-900 text-base leading-relaxed font-semibold">
              "Para nosotros la pizza no es comida rápida. Es un arte centenario de paciencia, ingredientes nobles y el cariño de llevarlo a la mesa de nuestros vecinos."
            </p>
            <span className="block text-xs font-black text-[#e4002b] uppercase tracking-wider">
              — Familia Roma
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 relative h-[480px] rounded-3xl overflow-hidden border-2 border-zinc-100 shadow-2xl">
          <Image src="/images/chef-oven.jpg" alt="Horno Roma" fill className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-zinc-100 shadow-xl">
            <span className="block text-xs font-black uppercase tracking-wider text-[#e4002b]">Horno de Leña Tradicional</span>
            <p className="text-xs text-zinc-700 mt-1 font-bold">Av. Eugenio Espejo y Shuaras, Loja</p>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="bg-zinc-50 py-20 border-y border-zinc-200">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="text-center space-y-3 mb-14">
            <div className="ornament-divider">
              <span className="text-xs font-black uppercase tracking-[0.2em] text-[#e4002b]">Nuestra Esencia</span>
            </div>
            <h2 className="font-serif text-[clamp(2rem,4vw,3.2rem)] font-black text-zinc-950">
              Pilares de Calidad
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {pilares.map((p) => (
              <div key={p.titulo} className="card-lift bg-white border-2 border-zinc-100 hover:border-[#e4002b] p-8 rounded-3xl space-y-4 shadow-lg">
                <div className="text-4xl">{p.icono}</div>
                <h3 className="font-serif text-xl font-black text-zinc-950">{p.titulo}</h3>
                <p className="text-sm text-zinc-600 leading-relaxed font-medium">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-20">
        <div className="text-center space-y-3 mb-12">
          <div className="ornament-divider">
            <span className="text-xs font-black uppercase tracking-[0.2em] text-[#e4002b]">Galería</span>
          </div>
          <h2 className="font-serif text-[clamp(2rem,4vw,3.2rem)] font-black text-zinc-950">
            Sabor que entra por los ojos
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[
            { src: "/images/hero-pizza.jpg", alt: "Pizza al horno" },
            { src: "/images/lasagna.jpg", alt: "Lasaña artesanal" },
            { src: "/images/pasta.jpg", alt: "Fettuccine" },
          ].map((img) => (
            <div key={img.alt} className="relative h-64 rounded-3xl overflow-hidden border-2 border-zinc-100 group shadow-xl">
              <Image src={img.src} alt={img.alt} fill className="object-cover group-hover:scale-105 transition-transform duration-700" />
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Link
            href="/reserva"
            className="inline-flex items-center gap-3 px-9 py-4 bg-[#e4002b] text-white text-sm font-black uppercase tracking-wider rounded-full hover:bg-[#c70024] transition-all duration-300 shadow-[0_8px_25px_rgba(228,0,43,0.4)] hover:scale-105"
          >
            Ven a vivir la experiencia Roma
          </Link>
        </div>
      </section>
    </div>
  );
}
