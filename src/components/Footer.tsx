import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="relative bg-zinc-900 text-white overflow-hidden">
      {/* Top ornamental tricolor border */}
      <div className="h-[4px] bg-gradient-to-r from-[#10b981] via-[#ffb703] to-[#e4002b]" />

      <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-16 pb-12">
        {/* Upper section: Brand + Columns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 mb-14">
          {/* Brand column */}
          <div className="md:col-span-4 space-y-5">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="relative w-12 h-12 rounded-full overflow-hidden ring-2 ring-[#e4002b] shadow-md">
                <Image
                  src="/images/logo-roma.jpg"
                  alt="Roma"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <span className="block font-serif text-2xl font-black tracking-wide text-white group-hover:text-[#ffb703] transition-colors">
                  ROMA
                </span>
                <span className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#ffb703] -mt-0.5">
                  Restaurante – Pizzería
                </span>
              </div>
            </Link>

            <p className="text-sm leading-relaxed max-w-sm text-zinc-300 font-medium">
              Veinticinco años llevando la auténtica pasión italiana a Loja, con el fuego vivo de nuestro horno de leña y recetas artesanales de calidad superior.
            </p>

            {/* Social */}
            <div className="flex gap-3 pt-2">
              <a
                href="https://www.facebook.com/romarestaurantepizzerialoja"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/10 border border-white/10 flex items-center justify-center text-white hover:bg-[#1877f2] hover:border-[#1877f2] transition-all duration-300 shadow-md"
                aria-label="Facebook"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a
                href="https://wa.me/593987670140"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-[#10b981] flex items-center justify-center text-white hover:bg-[#059669] transition-all duration-300 shadow-md"
                aria-label="WhatsApp"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#ffb703]">
              Explorar
            </h4>
            <ul className="space-y-2.5 text-sm font-semibold">
              {[
                { name: "Inicio", href: "/" },
                { name: "Nuestra Carta", href: "/app/menu" },
                { name: "Sobre Roma", href: "/nosotros" },
                { name: "Reservar Mesa", href: "/reserva" },
                { name: "Contacto", href: "/contacto" },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-zinc-300 hover:text-[#ffb703] hover:translate-x-1 inline-block transition-all duration-200"
                  >
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Hours */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#ffb703]">
              Horarios de Atención
            </h4>
            <div className="space-y-3 text-sm bg-white/5 p-4 rounded-2xl border border-white/10">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-zinc-200 font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
                  Lun – Sáb
                </span>
                <span className="text-white font-bold">11:00 am – 8:30 pm</span>
              </div>
              <div className="h-px bg-white/10" />
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 font-medium">Domingo</span>
                <span className="px-2 py-0.5 rounded-md bg-[#e4002b] text-white text-xs font-black">
                  Cerrado
                </span>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#ffb703]">
              Atención Directa
            </h4>
            <div className="space-y-3 text-sm">
              <p className="text-zinc-300 font-medium">
                Av. Eugenio Espejo 200-100<br />y Shuaras, Loja – Ecuador
              </p>
              <a
                href="tel:0987670140"
                className="inline-flex items-center gap-2 text-white font-black hover:text-[#ffb703] transition-colors"
              >
                <span className="p-2 rounded-full bg-[#e4002b] text-white shadow-md">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </span>
                098 767 0140
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
          <span>© {new Date().getFullYear()} Roma Restaurante Pizzería · Loja, Ecuador</span>
          <span className="font-serif italic text-[#ffb703] text-sm font-semibold">
            "La mesa a la que siempre quieres volver"
          </span>
        </div>
      </div>
    </footer>
  );
}
