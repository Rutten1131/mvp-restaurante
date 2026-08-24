"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { crearPedidoOnlineAction } from "./actions";

interface Plato {
  id: number;
  nombre: string;
  descripcion?: string | null;
  precio: string | number;
  imagenUrl?: string | null;
  disponible?: boolean;
}

interface Categoria {
  id: number;
  nombre: string;
  orden: number;
  platos: Plato[];
}

interface AppMenuClientProps {
  categorias: Categoria[];
  initialMesa?: string;
}

// Helper para asignar imagen default de alta calidad a cada categoría
function getCategoryImage(nombre: string): string {
  const n = nombre.toLowerCase();
  if (n.includes("pizza")) return "/images/hero-pizza.jpg";
  if (n.includes("pasta") || n.includes("spaghetti")) return "/images/pasta.jpg";
  if (n.includes("lasagna")) return "/images/lasagna.jpg";
  if (n.includes("marisco") || n.includes("pescado") || n.includes("camaron")) return "/images/mariscos_dish_1786743970051.jpg";
  if (n.includes("ensalada")) return "/images/ensalada_dish_1786743983137.jpg";
  if (n.includes("panino") || n.includes("entrada")) return "/images/panino_dish_1786744000815.jpg";
  if (n.includes("postre") || n.includes("dulce")) return "/images/postre_dish_1786744022960.jpg";
  if (n.includes("bebida") || n.includes("vino") || n.includes("gaseosa") || n.includes("cerveza")) return "/images/vino_drinks_1786744045924.jpg";
  if (n.includes("sugerencia") || n.includes("chef")) return "/images/chef-oven.jpg";
  return "/images/hero-pizza.jpg";
}

const BEBIDAS_NOMBRES = ["vinos", "bebidas frías", "bebidas frias", "gaseosas", "cervezas", "bebidas calientes", "bebidas"];

export default function AppMenuClient({
  categorias,
  initialMesa,
}: AppMenuClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Navegación de vistas: "carta" | "resumen"
  const initialVista = searchParams?.get("vista") === "resumen" ? "resumen" : "carta";
  const [vista, setVista] = useState<"carta" | "resumen">(initialVista);

  const cambiarVista = (nuevaVista: "carta" | "resumen") => {
    setVista(nuevaVista);
    const params = new URLSearchParams(window.location.search);
    if (nuevaVista === "resumen") {
      params.set("vista", "resumen");
    } else {
      params.delete("vista");
    }
    const str = params.toString();
    const url = str ? `/app/menu?${str}` : "/app/menu";
    window.history.pushState(null, "", url);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Agrupación unificada de categorías
  const categoriasUnificadas = useMemo(() => {
    const comidas: { id: string | number; nombre: string; platos: Plato[]; imagenUrl: string }[] = [];
    const platosBebidas: Plato[] = [];

    for (const cat of categorias) {
      const nombreNorm = cat.nombre.toLowerCase().trim();
      if (BEBIDAS_NOMBRES.includes(nombreNorm)) {
        platosBebidas.push(...(cat.platos || []));
      } else {
        comidas.push({
          id: cat.id,
          nombre: cat.nombre,
          platos: cat.platos || [],
          imagenUrl: getCategoryImage(cat.nombre),
        });
      }
    }

    if (platosBebidas.length > 0) {
      comidas.push({
        id: "bebidas-unificadas",
        nombre: "Bebidas & Vinos",
        platos: platosBebidas,
        imagenUrl: "/images/vino_drinks_1786744045924.jpg",
      });
    }

    return comidas;
  }, [categorias]);

  // Búsqueda inteligente global
  const [busqueda, setBusqueda] = useState("");
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<string | number | null>(null);

  const todosLosPlatosConCat = useMemo(() => {
    const arr: (Plato & { categoriaNombre: string })[] = [];
    for (const c of categoriasUnificadas) {
      for (const p of c.platos) {
        arr.push({
          ...p,
          categoriaNombre: c.nombre,
        });
      }
    }
    return arr;
  }, [categoriasUnificadas]);

  const platosEncontradosPorBusqueda = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return [];
    return todosLosPlatosConCat.filter(
      (p) =>
        p.nombre.toLowerCase().includes(q) ||
        (p.descripcion && p.descripcion.toLowerCase().includes(q)) ||
        p.categoriaNombre.toLowerCase().includes(q)
    );
  }, [busqueda, todosLosPlatosConCat]);

  const esBusquedaActiva = busqueda.trim().length > 0;

  // Categoría activa
  const catActual = useMemo(() => {
    if (categoriaSeleccionada === null) return null;
    return categoriasUnificadas.find((c) => String(c.id) === String(categoriaSeleccionada)) || null;
  }, [categoriaSeleccionada, categoriasUnificadas]);

  // Carrito de compras
  const [carrito, setCarrito] = useState<{ [id: number]: { plato: Plato; cantidad: number } }>({});

  const agregarAlCarrito = (plato: Plato) => {
    setCarrito((prev) => {
      const actual = prev[plato.id]?.cantidad || 0;
      return {
        ...prev,
        [plato.id]: { plato, cantidad: actual + 1 },
      };
    });
  };

  const quitarDelCarrito = (platoId: number) => {
    setCarrito((prev) => {
      const actual = prev[platoId]?.cantidad || 0;
      if (actual <= 1) {
        const copy = { ...prev };
        delete copy[platoId];
        return copy;
      }
      return {
        ...prev,
        [platoId]: { ...prev[platoId], cantidad: actual - 1 },
      };
    });
  };

  const itemsCarrito = Object.values(carrito);
  const totalCantidad = itemsCarrito.reduce((acc, it) => acc + it.cantidad, 0);
  const totalPrecio = itemsCarrito.reduce(
    (acc, it) => acc + Number(it.plato.precio) * it.cantidad,
    0
  );

  // Desglose de impuestos
  const subtotal15 = totalPrecio / 1.15;
  const iva15 = totalPrecio - subtotal15;

  // Estado para el formulario de pedido
  const isMesaBloqueada = Boolean(initialMesa && initialMesa.trim().length > 0);
  const [modalidad, setModalidad] = useState<"mesa" | "llevar" | "delivery">(
    isMesaBloqueada ? "mesa" : "mesa"
  );
  const [mesaNum, setMesaNum] = useState<string>(initialMesa || "");
  const [clienteNombre, setClienteNombre] = useState("");
  const [clienteTelefono, setClienteTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [metodoPago, setMetodoPago] = useState("Efectivo");
  const [notasPorPlato, setNotasPorPlato] = useState<{ [platoId: number]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [pedidoConfirmado, setPedidoConfirmado] = useState<{
    id: number;
    total: string;
    modalidad: string;
    items: { nombre: string; cantidad: number; precio: string }[];
  } | null>(null);

  // Enviar pedido
  const handleEnviarPedidoFinal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (itemsCarrito.length === 0) return;

    setIsSubmitting(true);
    setErrorEnvio(null);

    const notasArray: string[] = [];
    if (modalidad === "mesa") {
      notasArray.push(`Modalidad: Consumo en Sala (Mesa #${mesaNum || "S/N"})`);
    } else if (modalidad === "llevar") {
      notasArray.push(`Modalidad: Para Llevar (Pick-up)`);
    } else {
      notasArray.push(`Modalidad: Delivery a Domicilio (${direccion})`);
    }

    const payload = {
      clienteNombre,
      clienteTelefono,
      mesa: modalidad === "mesa" ? (mesaNum ? Number(mesaNum) || undefined : undefined) : undefined,
      tipoPedido: modalidad === "delivery" ? "delivery" : modalidad === "llevar" ? "para_llevar" : "en_mesa",
      metodoPago,
      notas: notasArray.join(" | ") || undefined,
      items: itemsCarrito.map((it) => {
        const notaItem = notasPorPlato[it.plato.id];
        return {
          platoId: it.plato.id,
          nombre: it.plato.nombre,
          cantidad: it.cantidad,
          precioUnitario: String(it.plato.precio),
          notas: notaItem || undefined,
        };
      }),
    };

    try {
      const res = await crearPedidoOnlineAction(payload);

      if (res.success && res.pedidoId) {
        setPedidoConfirmado({
          id: res.pedidoId,
          total: res.total || totalPrecio.toFixed(2),
          modalidad:
            modalidad === "mesa"
              ? `Mesa #${mesaNum}`
              : modalidad === "llevar"
              ? "Para Llevar (Pick-up)"
              : "A Domicilio (Delivery)",
          items: itemsCarrito.map((it) => ({
            nombre: it.plato.nombre,
            cantidad: it.cantidad,
            precio: String(it.plato.precio),
          })),
        });
        setCarrito({});
        cambiarVista("carta");
      } else {
        setErrorEnvio(res.error || "Ocurrió un error al procesar el pedido.");
      }
    } catch {
      setErrorEnvio("Error de conexión con el servidor. Intenta de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 pb-36 font-sans">
      {/* Header Sticky */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-zinc-200 py-3 px-4 sm:px-6 shadow-md">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-full overflow-hidden ring-2 ring-[#e4002b] shadow-md">
              <Image
                src="/images/logo-roma.jpg"
                alt="Roma"
                fill
                className="object-cover"
              />
            </div>
            <div>
              <span className="font-serif text-xl font-black text-zinc-950 block leading-none">
                ROMA
              </span>
              <span className="text-[10px] uppercase tracking-widest text-[#e4002b] font-black">
                {vista === "resumen" ? "Resumen de Pedido" : "Carta Digital & QR"}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            {vista === "resumen" && (
              <button
                onClick={() => cambiarVista("carta")}
                className="text-xs bg-[#e4002b] hover:bg-[#c70024] text-white px-4 py-2 rounded-full font-bold transition-all flex items-center gap-1.5 shadow-md"
              >
                ← Volver al Menú
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* VISTA 1: EXPLORACIÓN DE LA CARTA                                         */}
      {/* ========================================================================= */}
      {vista === "carta" && (
        <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
          {/* BUSCADOR INTELIGENTE */}
          <div className="bg-white border-2 border-zinc-100 rounded-3xl p-4 sm:p-5 shadow-xl space-y-3">
            <div className="relative">
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="🔍 Busca cualquier plato (ej. Pepperoni, Lasagna, Pasta, Vino...)"
                className="w-full bg-zinc-50 border-2 border-zinc-200 focus:border-[#e4002b] rounded-2xl px-4 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 font-semibold focus:outline-none transition-colors shadow-inner"
              />
              {esBusquedaActiva && (
                <button
                  type="button"
                  onClick={() => setBusqueda("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 px-3 py-1 bg-zinc-200 hover:bg-zinc-300 text-xs font-bold text-zinc-800 rounded-lg transition-colors"
                >
                  ✕ Limpiar
                </button>
              )}
            </div>

            {esBusquedaActiva && (
              <div className="flex items-center justify-between text-xs text-zinc-600 px-1 font-semibold">
                <span>
                  Resultados para &ldquo;<strong className="text-zinc-950">{busqueda}</strong>&rdquo;
                </span>
                <span className="text-[#e4002b] font-black">
                  {platosEncontradosPorBusqueda.length} platos encontrados
                </span>
              </div>
            )}
          </div>

          {/* CASO A: RESULTADOS DE BÚSQUEDA GLOBAL */}
          {esBusquedaActiva ? (
            <div className="space-y-4">
              {platosEncontradosPorBusqueda.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-3xl border border-zinc-200 text-sm text-zinc-600 space-y-3 shadow-lg">
                  <p>No se encontraron platos que coincidan con &ldquo;{busqueda}&rdquo;.</p>
                  <button
                    onClick={() => setBusqueda("")}
                    className="text-[#e4002b] hover:underline font-bold text-sm"
                  >
                    Ver todas las categorías
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {platosEncontradosPorBusqueda.map((plato) => {
                    const cantEnCarrito = carrito[plato.id]?.cantidad || 0;

                    return (
                      <div
                        key={plato.id}
                        className="bg-white border-2 border-zinc-100 hover:border-[#e4002b] rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-lg group p-4 space-y-3"
                      >
                        <div className="relative h-48 -mx-4 -mt-4 mb-2 bg-zinc-100 overflow-hidden">
                          <Image
                            src={plato.imagenUrl || "/images/hero-pizza.jpg"}
                            alt={plato.nombre}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
                          <span className="absolute top-3 left-3 bg-zinc-950/80 backdrop-blur-md text-white text-[11px] uppercase tracking-wider font-black px-3 py-1 rounded-full">
                            {plato.categoriaNombre}
                          </span>
                          <span className="absolute top-3 right-3 bg-[#ffb703] text-zinc-950 font-sans font-black text-sm px-3.5 py-1 rounded-full shadow-lg border border-white">
                            ${Number(plato.precio).toFixed(2)}
                          </span>
                        </div>

                        <div className="space-y-1.5 flex-1">
                          <h3 className="font-serif text-lg font-black text-zinc-950 group-hover:text-[#e4002b] transition-colors leading-tight">
                            {plato.nombre}
                          </h3>
                          {plato.descripcion && (
                            <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2 font-medium">
                              {plato.descripcion}
                            </p>
                          )}
                        </div>

                        <div className="pt-2 flex items-center justify-between border-t border-zinc-100">
                          {cantEnCarrito > 0 ? (
                            <div className="flex items-center gap-2 bg-zinc-100 border border-zinc-200 rounded-xl p-1 shadow-sm">
                              <button
                                onClick={() => quitarDelCarrito(plato.id)}
                                className="w-8 h-8 rounded-lg bg-white text-zinc-800 flex items-center justify-center font-black text-base transition-colors shadow-sm"
                              >
                                -
                              </button>
                              <span className="font-mono font-black text-sm px-2 text-[#e4002b]">
                                {cantEnCarrito}
                              </span>
                              <button
                                onClick={() => agregarAlCarrito(plato)}
                                className="w-8 h-8 rounded-lg bg-[#e4002b] hover:bg-[#c70024] text-white flex items-center justify-center font-black text-base transition-colors shadow-sm"
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => agregarAlCarrito(plato)}
                              className="px-5 py-2.5 bg-[#e4002b] hover:bg-[#c70024] text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 shadow-md hover:scale-105"
                            >
                              <span>+</span> Agregar
                            </button>
                          )}

                          <span className="text-sm font-mono font-black text-zinc-900">
                            ${(Number(plato.precio) * (cantEnCarrito || 1)).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : categoriaSeleccionada === null ? (
            /* CASO B: SELECCIONAR CATEGORÍA (2 POR FILA CON FOTOS) */
            <div className="space-y-4">
              <div className="border-b border-zinc-200 pb-3">
                <h1 className="font-serif text-2xl sm:text-3xl font-black text-zinc-950">
                  Explora Nuestro Menú
                </h1>
                <p className="text-xs text-zinc-600 mt-1 font-semibold">
                  Elige una categoría para descubrir nuestras especialidades italianas
                </p>
              </div>

              {/* GRID RESPONSIVO: 2 POR FILA EN MÓVIL, 3-4 EN TABLET Y ORDENADOR */}
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
                {categoriasUnificadas.map((cat) => {
                  const totalPlatos = cat.platos?.length || 0;

                  return (
                    <button
                      key={String(cat.id)}
                      type="button"
                      onClick={() => {
                        setCategoriaSeleccionada(cat.id);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="group bg-white border-2 border-zinc-100 hover:border-[#e4002b] rounded-3xl overflow-hidden text-left transition-all duration-300 hover:scale-[1.03] shadow-xl flex flex-col justify-between h-44 sm:h-52 md:h-56 relative"
                    >
                      {/* Imagen de Fondo de Portada */}
                      <div className="absolute inset-0 bg-zinc-100">
                        <Image
                          src={cat.imagenUrl}
                          alt={cat.nombre}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform duration-700 opacity-90 group-hover:opacity-100"
                        />
                        {/* Gradiente Oscuro para Legibilidad */}
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/40 to-transparent" />
                      </div>

                      {/* Header de la Tarjeta */}
                      <div className="relative z-10 p-3 sm:p-4 flex items-center justify-between">
                        <span className="text-[10px] sm:text-xs text-zinc-950 font-black bg-[#ffb703] px-2.5 py-1 rounded-full shadow-md">
                          {totalPlatos} {totalPlatos === 1 ? "plato" : "platos"}
                        </span>
                      </div>

                      {/* Footer de la Tarjeta con Título */}
                      <div className="relative z-10 p-3 sm:p-4 pt-0 space-y-1">
                        <h2 className="font-serif text-lg sm:text-xl md:text-2xl font-black text-white group-hover:text-[#ffb703] transition-colors leading-tight drop-shadow-md line-clamp-1">
                          {cat.nombre}
                        </h2>
                        <span className="text-xs text-white/90 font-bold transition-colors flex items-center gap-1 group-hover:text-[#ffb703]">
                          <span>Ver platos</span>
                          <span className="group-hover:translate-x-1 transition-transform">→</span>
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* CASO C: PLATOS DE LA CATEGORÍA SELECCIONADA */
            <div className="space-y-6">
              {/* Barra de Retorno y Título de Categoría */}
              <div className="bg-white border-2 border-zinc-100 rounded-3xl p-4 sm:p-5 shadow-xl flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setCategoriaSeleccionada(null);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="px-5 py-2.5 bg-[#e4002b] hover:bg-[#c70024] text-white font-black text-xs rounded-2xl transition-all shadow-md flex items-center gap-1.5 uppercase tracking-wider shrink-0 hover:scale-105"
                >
                  <span>←</span> Cambiar de Categoría
                </button>

                <div className="text-right">
                  <span className="font-serif text-lg sm:text-xl font-black text-zinc-950 block">
                    {catActual?.nombre}
                  </span>
                  <span className="text-xs font-bold text-[#e4002b]">
                    {catActual?.platos?.length || 0} platos disponibles
                  </span>
                </div>
              </div>

              {/* Grid de Platos de la Categoría */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {catActual?.platos?.map((plato) => {
                  const cantEnCarrito = carrito[plato.id]?.cantidad || 0;

                  return (
                    <div
                      key={plato.id}
                      className="bg-white border-2 border-zinc-100 hover:border-[#e4002b] rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-xl group p-4 space-y-3"
                    >
                      <div className="relative h-48 -mx-4 -mt-4 mb-2 bg-zinc-100 overflow-hidden">
                        <Image
                          src={plato.imagenUrl || "/images/hero-pizza.jpg"}
                          alt={plato.nombre}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
                        <span className="absolute top-3 right-3 bg-[#ffb703] text-zinc-950 font-sans font-black text-sm px-3.5 py-1 rounded-full shadow-lg border border-white">
                          ${Number(plato.precio).toFixed(2)}
                        </span>
                      </div>

                      <div className="space-y-1.5 flex-1">
                        <h3 className="font-serif text-lg font-black text-zinc-950 group-hover:text-[#e4002b] transition-colors leading-tight">
                          {plato.nombre}
                        </h3>
                        {plato.descripcion && (
                          <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2 font-medium">
                            {plato.descripcion}
                          </p>
                        )}
                      </div>

                      <div className="pt-2 flex items-center justify-between border-t border-zinc-100">
                        {cantEnCarrito > 0 ? (
                          <div className="flex items-center gap-2 bg-zinc-100 border border-zinc-200 rounded-xl p-1 shadow-sm">
                            <button
                              onClick={() => quitarDelCarrito(plato.id)}
                              className="w-8 h-8 rounded-lg bg-white text-zinc-800 flex items-center justify-center font-black text-base transition-colors shadow-sm"
                            >
                              -
                            </button>
                            <span className="font-mono font-black text-sm px-2 text-[#e4002b]">
                              {cantEnCarrito}
                            </span>
                            <button
                              onClick={() => agregarAlCarrito(plato)}
                              className="w-8 h-8 rounded-lg bg-[#e4002b] hover:bg-[#c70024] text-white flex items-center justify-center font-black text-base transition-colors shadow-sm"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => agregarAlCarrito(plato)}
                            className="px-5 py-2.5 bg-[#e4002b] hover:bg-[#c70024] text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 shadow-md hover:scale-105"
                          >
                            <span>+</span> Agregar
                          </button>
                        )}

                        <span className="text-sm font-mono font-black text-zinc-900">
                          ${(Number(plato.precio) * (cantEnCarrito || 1)).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Botón inferior de retorno a categorías */}
              <div className="pt-6 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setCategoriaSeleccionada(null);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="px-6 py-3.5 bg-white hover:bg-[#e4002b] text-[#e4002b] hover:text-white border-2 border-[#e4002b] rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-md"
                >
                  ← Explorar Otra Categoría
                </button>
              </div>
            </div>
          )}
        </main>
      )}

      {/* ========================================================================= */}
      {/* VISTA 2: RESUMEN DE PEDIDO & DATOS DE ENVÍO / MESA                       */}
      {/* ========================================================================= */}
      {vista === "resumen" && (
        <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
          <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="border-b border-zinc-100 pb-4">
              <h1 className="font-serif text-2xl sm:text-3xl font-black text-zinc-950">
                Confirma tu Pedido
              </h1>
              <p className="text-xs text-zinc-500 mt-1 font-semibold">
                Revisa los platos seleccionados e indícanos dónde servirlo
              </p>
            </div>

            {itemsCarrito.length === 0 ? (
              <div className="text-center py-12 space-y-4">
                <p className="text-sm text-zinc-600 font-medium">Tu pedido está vacío.</p>
                <button
                  onClick={() => cambiarVista("carta")}
                  className="px-6 py-3 bg-[#e4002b] hover:bg-[#c70024] text-white rounded-2xl font-bold text-xs uppercase tracking-wider shadow-lg"
                >
                  Explorar la Carta
                </button>
              </div>
            ) : (
              <form onSubmit={handleEnviarPedidoFinal} className="space-y-6">
                {/* Desglose de Platos */}
                <div className="space-y-3">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#e4002b]">
                    Platos en tu Pedido ({totalCantidad})
                  </h3>
                  <div className="divide-y divide-zinc-100 bg-zinc-50 border border-zinc-200 rounded-2xl p-4">
                    {itemsCarrito.map((item) => (
                      <div key={item.plato.id} className="py-3 first:pt-0 last:pb-0 space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <div>
                            <span className="font-bold text-zinc-900">
                              {item.cantidad}x {item.plato.nombre}
                            </span>
                            <div className="text-xs text-zinc-500 font-medium">
                              ${Number(item.plato.precio).toFixed(2)} c/u
                            </div>
                          </div>
                          <span className="font-mono font-black text-[#e4002b]">
                            ${(Number(item.plato.precio) * item.cantidad).toFixed(2)}
                          </span>
                        </div>

                        {/* Observación por plato */}
                        <input
                          type="text"
                          placeholder="Nota (ej. sin orégano, bien dorado...)"
                          value={notasPorPlato[item.plato.id] || ""}
                          onChange={(e) =>
                            setNotasPorPlato({
                              ...notasPorPlato,
                              [item.plato.id]: e.target.value,
                            })
                          }
                          className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none font-medium"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Selección de Modalidad */}
                <div className="space-y-3">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#e4002b]">
                    ¿Dónde lo vas a disfrutar?
                  </h3>

                  {isMesaBloqueada ? (
                    <div className="bg-amber-50/70 border-2 border-[#ffb703] rounded-2xl p-4 flex items-center justify-between shadow-sm">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-xl bg-[#ffb703] text-zinc-950 font-black text-base flex items-center justify-center shadow-md">
                          {mesaNum}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-zinc-900">
                              Consumo en Salón · Mesa {mesaNum}
                            </span>
                            <span className="text-[10px] bg-emerald-100 text-[#10b981] border border-emerald-300 font-bold px-2 py-0.5 rounded-full">
                              QR Verificado
                            </span>
                          </div>
                          <p className="text-xs text-zinc-600 mt-0.5 font-medium">
                            Tu pedido se enviará directamente a esta mesa.
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setModalidad("mesa")}
                        className={`py-3 px-2 rounded-2xl text-xs font-black border-2 transition-all text-center ${
                          modalidad === "mesa"
                            ? "bg-[#e4002b] border-[#e4002b] text-white shadow-md"
                            : "bg-zinc-100 border-zinc-200 text-zinc-700 hover:border-[#e4002b]"
                        }`}
                      >
                        En Mesa
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalidad("llevar")}
                        className={`py-3 px-2 rounded-2xl text-xs font-black border-2 transition-all text-center ${
                          modalidad === "llevar"
                            ? "bg-[#e4002b] border-[#e4002b] text-white shadow-md"
                            : "bg-zinc-100 border-zinc-200 text-zinc-700 hover:border-[#e4002b]"
                        }`}
                      >
                        Para Llevar
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalidad("delivery")}
                        className={`py-3 px-2 rounded-2xl text-xs font-black border-2 transition-all text-center ${
                          modalidad === "delivery"
                            ? "bg-[#e4002b] border-[#e4002b] text-white shadow-md"
                            : "bg-zinc-100 border-zinc-200 text-zinc-700 hover:border-[#e4002b]"
                        }`}
                      >
                        Delivery
                      </button>
                    </div>
                  )}
                </div>

                {/* Campos según Modalidad */}
                <div className="grid sm:grid-cols-2 gap-4">
                  {modalidad === "mesa" && (
                    <div className="space-y-1.5 sm:col-span-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-black text-[#e4002b] uppercase">
                          Número de Mesa *
                        </label>
                        {isMesaBloqueada && (
                          <span className="text-xs text-[#e4002b] font-bold flex items-center gap-1">
                            <span>🔒</span> Fijo por Código QR
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          readOnly={isMesaBloqueada}
                          value={isMesaBloqueada ? `Mesa ${mesaNum}` : mesaNum}
                          onChange={(e) => {
                            if (!isMesaBloqueada) setMesaNum(e.target.value);
                          }}
                          placeholder="Ej. 5"
                          className={`w-full rounded-2xl px-4 py-3.5 text-sm focus:outline-none transition-all font-bold ${
                            isMesaBloqueada
                              ? "bg-zinc-100 border-2 border-zinc-300 text-zinc-800 cursor-not-allowed select-none pl-4 pr-10 shadow-inner"
                              : "bg-zinc-50 border-2 border-zinc-200 text-zinc-900 focus:border-[#e4002b]"
                          }`}
                        />
                        {isMesaBloqueada && (
                          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs opacity-70">
                            🔒
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-[#e4002b] uppercase">
                      Tu Nombre *
                    </label>
                    <input
                      type="text"
                      required
                      value={clienteNombre}
                      onChange={(e) => setClienteNombre(e.target.value)}
                      placeholder="Ej. Juan Pérez"
                      className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-2xl px-4 py-3.5 text-sm text-zinc-900 focus:border-[#e4002b] focus:outline-none font-semibold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-[#e4002b] uppercase">
                      Teléfono / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={clienteTelefono}
                      onChange={(e) => setClienteTelefono(e.target.value)}
                      placeholder="0991234567"
                      className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-2xl px-4 py-3.5 text-sm text-zinc-900 focus:border-[#e4002b] focus:outline-none font-semibold"
                    />
                  </div>

                  {modalidad === "delivery" && (
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-black text-[#e4002b] uppercase">
                        Dirección de Entrega *
                      </label>
                      <input
                        type="text"
                        required
                        value={direccion}
                        onChange={(e) => setDireccion(e.target.value)}
                        placeholder="Calle principal, número y referencia..."
                        className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-2xl px-4 py-3.5 text-sm text-zinc-900 focus:border-[#e4002b] focus:outline-none font-semibold"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs font-black text-[#e4002b] uppercase">
                      Método de Pago
                    </label>
                    <select
                      value={metodoPago}
                      onChange={(e) => setMetodoPago(e.target.value)}
                      className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-2xl px-4 py-3.5 text-sm text-zinc-900 focus:border-[#e4002b] focus:outline-none font-semibold"
                    >
                      <option value="Efectivo">Efectivo</option>
                      <option value="Transferencia">Transferencia Bancaria</option>
                      <option value="Tarjeta">Tarjeta de Débito / Crédito</option>
                      <option value="Deuna">Deuna / PayPhone</option>
                    </select>
                  </div>
                </div>

                {/* Resumen de Totales */}
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 space-y-2 text-sm font-semibold">
                  <div className="flex justify-between text-zinc-600">
                    <span>Subtotal (sin impuestos):</span>
                    <span>${subtotal15.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-600">
                    <span>IVA (15%):</span>
                    <span>${iva15.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xl font-black text-[#e4002b] pt-2 border-t border-zinc-200">
                    <span>Total a Pagar:</span>
                    <span>${totalPrecio.toFixed(2)}</span>
                  </div>
                </div>

                {errorEnvio && (
                  <div className="p-3 bg-red-100 border-2 border-red-300 rounded-xl text-sm font-bold text-red-700">
                    {errorEnvio}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-[#e4002b] hover:bg-[#c70024] text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-[0_8px_25px_rgba(228,0,43,0.4)] transition-all disabled:opacity-50 hover:scale-[1.02]"
                >
                  {isSubmitting ? "Enviando a Cocina..." : `Confirmar y Enviar Pedido · $${totalPrecio.toFixed(2)}`}
                </button>
              </form>
            )}
          </div>
        </main>
      )}

      {/* ========================================================================= */}
      {/* BARRA FLOTANTE DEL CARRITO (ESTILO KFC / FAST-CASUAL VIBRANTE)            */}
      {/* ========================================================================= */}
      {vista === "carta" && totalCantidad > 0 && (
        <div className="fixed bottom-6 inset-x-4 sm:inset-x-auto sm:right-6 sm:w-96 z-50 animate-slideUp">
          <button
            onClick={() => cambiarVista("resumen")}
            className="w-full bg-[#e4002b] hover:bg-[#c70024] text-white p-4 rounded-3xl shadow-[0_10px_35px_rgba(228,0,43,0.6)] flex items-center justify-between font-black text-base transition-all transform hover:scale-[1.03]"
          >
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-[#ffb703] text-zinc-950 flex items-center justify-center text-xs font-black shadow-md">
                {totalCantidad}
              </span>
              <span>Ver Pedido</span>
            </div>
            <span className="font-mono text-lg font-black bg-black/20 px-3 py-1 rounded-full">${totalPrecio.toFixed(2)} →</span>
          </button>
        </div>
      )}

      {/* POPUP DE PEDIDO CONFIRMADO */}
      {pedidoConfirmado && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white border-2 border-[#10b981] rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 text-center shadow-2xl animate-scaleUp">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#10b981] text-3xl font-black flex items-center justify-center mx-auto shadow-md">
              ✓
            </div>
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-black text-zinc-950">
                ¡Pedido #{pedidoConfirmado.id} Enviado!
              </h2>
              <p className="text-xs text-zinc-600 font-medium">
                Tu comanda ya entró directamente a la cocina de Roma Pizzería.
              </p>
            </div>
            <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 text-sm space-y-2 text-left">
              <div className="flex justify-between">
                <span className="text-zinc-500 font-medium">Destino:</span>
                <span className="font-bold text-zinc-900">{pedidoConfirmado.modalidad}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 font-medium">Total:</span>
                <span className="font-black text-[#e4002b]">${pedidoConfirmado.total}</span>
              </div>
            </div>
            <button
              onClick={() => setPedidoConfirmado(null)}
              className="w-full py-3.5 bg-[#e4002b] hover:bg-[#c70024] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-colors"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
