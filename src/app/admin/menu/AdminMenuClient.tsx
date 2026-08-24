"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import MesasQRManager from "./MesasQRManager";
import {
  crearPlatoAction,
  actualizarPlatoAction,
  eliminarPlatoAction,
  toggleDisponibleAction,
  crearCategoriaAction,
} from "./actions";

interface Categoria {
  id: number;
  nombre: string;
  orden: number;
}

interface Plato {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: string;
  imagenUrl: string | null;
  videoUrl: string | null;
  disponible: boolean;
  categoriaId: number | null;
  categoria?: { id: number; nombre: string } | null;
}

interface AdminMenuClientProps {
  initialPlatos: Plato[];
  categorias: Categoria[];
  initialTotalMesas?: number;
}

export default function AdminMenuClient({
  initialPlatos,
  categorias,
  initialTotalMesas = 12,
}: AdminMenuClientProps) {
  const [tabPrincipal, setTabPrincipal] = useState<"platos" | "mesas">("platos");
  const [platos, setPlatos] = useState<Plato[]>(initialPlatos);
  const [editingPlato, setEditingPlato] = useState<Plato | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Filtros del catálogo y paginación
  const [filtroCategoria, setFiltroCategoria] = useState<number | "todas">("todas");
  const [filtroBusqueda, setFiltroBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState<"todos" | "disponibles" | "agotados">("todos");
  const [limitePlatos, setLimitePlatos] = useState(10);

  // Filtrado de platos
  const platosFiltrados = platos.filter((plato) => {
    const matchBusqueda =
      plato.nombre.toLowerCase().includes(filtroBusqueda.toLowerCase()) ||
      (plato.descripcion && plato.descripcion.toLowerCase().includes(filtroBusqueda.toLowerCase()));

    const matchCategoria =
      filtroCategoria === "todas" ? true : plato.categoriaId === filtroCategoria;

    const matchEstado =
      filtroEstado === "todos"
        ? true
        : filtroEstado === "disponibles"
        ? plato.disponible
        : !plato.disponible;

    return matchBusqueda && matchCategoria && matchEstado;
  });

  // Toggle de disponibilidad con actualización instantánea
  const handleToggleDisponible = async (platoId: number) => {
    setPlatos((prev) =>
      prev.map((p) => (p.id === platoId ? { ...p, disponible: !p.disponible } : p))
    );
    const formData = new FormData();
    formData.append("id", String(platoId));
    await toggleDisponibleAction(formData);
  };

  // Eliminar con actualización instantánea
  const handleEliminar = async (platoId: number, nombre: string) => {
    if (!confirm(`¿Eliminar "${nombre}" del menú?`)) return;
    setPlatos((prev) => prev.filter((p) => p.id !== platoId));
    const formData = new FormData();
    formData.append("id", String(platoId));
    await eliminarPlatoAction(formData);
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 py-10 px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1 font-semibold">
              <Link href="/admin/resumen" className="hover:text-[#e4002b] transition-colors">
                ← Ver Dashboard & Métricas
              </Link>
            </div>
            <h1 className="font-serif text-3xl font-black text-zinc-950">
              Administración de Menú & Carta
            </h1>
            <p className="text-xs text-zinc-600 mt-1 font-medium">
              Crea platos, actualiza precios, sube fotos y gestiona los códigos QR de cada mesa.
            </p>
          </div>

          {tabPrincipal === "platos" && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-5 py-3 bg-[#e4002b] hover:bg-[#c70024] text-white rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                <span>+ Registrar Nuevo Plato</span>
              </button>
            </div>
          )}
        </div>

        {/* Tabs de Navegación del Módulo */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 p-1.5 bg-white border border-zinc-200 rounded-2xl shadow-sm">
            <button
              type="button"
              onClick={() => setTabPrincipal("platos")}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
                tabPrincipal === "platos"
                  ? "bg-[#e4002b] text-white shadow-sm"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              <span>Carta & Platos ({platos.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setTabPrincipal("mesas")}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
                tabPrincipal === "mesas"
                  ? "bg-[#e4002b] text-white shadow-sm"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              <span>Mesas & Códigos QR ({initialTotalMesas})</span>
            </button>
          </div>

          {tabPrincipal === "platos" && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowCategoryModal(true)}
                className="px-4 py-2.5 bg-white border-2 border-[#e4002b] text-[#e4002b] rounded-xl text-xs font-black uppercase tracking-wider hover:bg-[#e4002b] hover:text-white transition-all shadow-sm"
              >
                + Nueva Categoría
              </button>
            </div>
          )}
        </div>

        {tabPrincipal === "mesas" ? (
          <MesasQRManager initialTotalMesas={initialTotalMesas} />
        ) : (
          <div className="space-y-10">
            {/* Sección: Catálogo de Platos con Filtros */}
            <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 pb-4">
                <div>
                  <h2 className="font-serif text-xl font-black text-zinc-950">
                    Platos en el Menú ({Math.min(limitePlatos, platosFiltrados.length)} de {platos.length})
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5 font-medium">
                    Modifica precios, fotos o cambia la disponibilidad con un solo clic.
                  </p>
                </div>

                {/* Filtros */}
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    placeholder="Buscar plato..."
                    value={filtroBusqueda}
                    onChange={(e) => {
                      setFiltroBusqueda(e.target.value);
                      setLimitePlatos(10);
                    }}
                    className="bg-zinc-50 border-2 border-zinc-200 rounded-xl px-3.5 py-2 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none w-44 font-semibold"
                  />

                  <select
                    value={filtroCategoria}
                    onChange={(e) => {
                      setFiltroCategoria(e.target.value === "todas" ? "todas" : Number(e.target.value));
                      setLimitePlatos(10);
                    }}
                    className="bg-zinc-50 border-2 border-zinc-200 rounded-xl px-3.5 py-2 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none font-semibold"
                  >
                    <option value="todas">Todas las categorías</option>
                    {categorias.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>

                  <select
                    value={filtroEstado}
                    onChange={(e) => {
                      setFiltroEstado(e.target.value as any);
                      setLimitePlatos(10);
                    }}
                    className="bg-zinc-50 border-2 border-zinc-200 rounded-xl px-3.5 py-2 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none font-semibold"
                  >
                    <option value="todos">Todos</option>
                    <option value="disponibles">Solo disponibles</option>
                    <option value="agotados">Agotados</option>
                  </select>
                </div>
              </div>

              {/* Tabla de Platos */}
              {platosFiltrados.length === 0 ? (
                <div className="py-12 text-center text-zinc-500 text-xs font-medium">
                  No se encontraron platos con los filtros seleccionados.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-zinc-200 text-zinc-500 uppercase text-[10px] tracking-wider font-black">
                          <th className="pb-3 px-2">Foto</th>
                          <th className="pb-3 px-2">Plato</th>
                          <th className="pb-3 px-2">Categoría</th>
                          <th className="pb-3 px-2 text-right">Precio</th>
                          <th className="pb-3 px-2 text-center">Disponibilidad</th>
                          <th className="pb-3 px-2 text-right">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 font-medium">
                        {platosFiltrados.slice(0, limitePlatos).map((plato) => (
                          <tr key={plato.id} className="hover:bg-zinc-50 transition-colors">
                            <td className="py-3 px-2">
                              <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200">
                                <Image
                                  src={plato.imagenUrl || "/images/hero-pizza.jpg"}
                                  alt={plato.nombre}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                            </td>

                            <td className="py-3 px-2">
                              <span className="font-bold text-zinc-900 block">{plato.nombre}</span>
                              {plato.descripcion && (
                                <span className="text-zinc-500 text-[11px] line-clamp-1 max-w-xs">
                                  {plato.descripcion}
                                </span>
                              )}
                            </td>

                            <td className="py-3 px-2 text-[#e4002b] font-bold">
                              {plato.categoria?.nombre || "Sin categoría"}
                            </td>

                            <td className="py-3 px-2 text-right font-serif font-black text-zinc-950">
                              ${Number(plato.precio).toFixed(2)}
                            </td>

                            <td className="py-3 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => handleToggleDisponible(plato.id)}
                                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all border ${
                                  plato.disponible
                                    ? "bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200"
                                    : "bg-red-100 text-red-700 border-red-300 hover:bg-red-200"
                                }`}
                              >
                                {plato.disponible ? "Disponible" : "Agotado"}
                              </button>
                            </td>

                            <td className="py-3 px-2 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => setEditingPlato(plato)}
                                  className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-xl border border-zinc-300 transition-colors text-[11px] font-bold"
                                >
                                  Editar
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleEliminar(plato.id, plato.nombre)}
                                  className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl border border-red-200 transition-colors text-[11px] font-bold"
                                >
                                  Eliminar
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Botón Ver Más Platos */}
                  {platosFiltrados.length > limitePlatos && (
                    <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-zinc-100">
                      <span className="text-xs text-zinc-500 font-semibold">
                        Mostrando {limitePlatos} de {platosFiltrados.length} platos
                      </span>
                      <button
                        type="button"
                        onClick={() => setLimitePlatos((prev) => prev + 10)}
                        className="px-5 py-2 bg-red-50 hover:bg-red-100 text-[#e4002b] border border-red-200 rounded-xl text-xs font-black uppercase tracking-wider transition-all"
                      >
                        Ver más platos (+10) ↓
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal: Editar Plato */}
      {editingPlato && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h3 className="font-serif text-lg font-black text-zinc-950">
                Editar Plato: {editingPlato.nombre}
              </h3>
              <button
                onClick={() => setEditingPlato(null)}
                className="text-zinc-400 hover:text-zinc-800"
              >
                ✕
              </button>
            </div>

            <form
              key={editingPlato.id}
              action={async (formData) => {
                setIsUpdating(true);
                try {
                  const updatedNombre = formData.get("nombre") as string;
                  const updatedPrecio = formData.get("precio") as string;
                  const updatedCatIdRaw = formData.get("categoriaId") as string;
                  const updatedCatId = updatedCatIdRaw ? parseInt(updatedCatIdRaw, 10) : null;
                  const updatedImg = (formData.get("imagenUrl") as string) || null;
                  const updatedVideo = (formData.get("videoUrl") as string) || null;
                  const updatedDesc = (formData.get("descripcion") as string) || null;
                  const updatedDisp = formData.get("disponible") === "true";
                  const catObj = categorias.find((c) => c.id === updatedCatId);

                  setPlatos((prev) =>
                    prev.map((p) =>
                      p.id === editingPlato.id
                        ? {
                            ...p,
                            nombre: updatedNombre,
                            precio: updatedPrecio,
                            categoriaId: updatedCatId,
                            categoria: catObj ? { id: catObj.id, nombre: catObj.nombre } : null,
                            imagenUrl: updatedImg,
                            videoUrl: updatedVideo,
                            descripcion: updatedDesc,
                            disponible: updatedDisp,
                          }
                        : p
                    )
                  );

                  await actualizarPlatoAction(formData);
                  setEditingPlato(null);
                } finally {
                  setIsUpdating(false);
                }
              }}
              className="space-y-4 text-xs font-semibold"
            >
              <input type="hidden" name="id" value={editingPlato.id} />

              <div className="space-y-1">
                <label className="text-[11px] font-black uppercase text-[#e4002b]">Nombre *</label>
                <input
                  type="text"
                  name="nombre"
                  required
                  defaultValue={editingPlato.nombre}
                  className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-black uppercase text-[#e4002b]">Precio ($ USD) *</label>
                  <input
                    type="number"
                    step="0.01"
                    name="precio"
                    required
                    defaultValue={editingPlato.precio}
                    className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-black uppercase text-[#e4002b]">Categoría</label>
                  <select
                    name="categoriaId"
                    defaultValue={editingPlato.categoriaId ?? ""}
                    className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                  >
                    <option value="">Sin categoría</option>
                    {categorias.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-black uppercase text-[#e4002b]">URL de Imagen</label>
                  <input
                    type="text"
                    name="imagenUrl"
                    defaultValue={editingPlato.imagenUrl ?? ""}
                    placeholder="/images/..."
                    className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-black uppercase text-[#e4002b]">URL de Video / Reel</label>
                  <input
                    type="text"
                    name="videoUrl"
                    defaultValue={editingPlato.videoUrl ?? ""}
                    placeholder="https://..."
                    className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-black uppercase text-[#e4002b]">Descripción / Ingredientes</label>
                <textarea
                  name="descripcion"
                  rows={2}
                  defaultValue={editingPlato.descripcion ?? ""}
                  placeholder="Detalles de la preparación..."
                  className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-black uppercase text-[#e4002b]">Disponibilidad</label>
                <select
                  name="disponible"
                  defaultValue={editingPlato.disponible ? "true" : "false"}
                  className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                >
                  <option value="true">Disponible</option>
                  <option value="false">Agotado / No disponible</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingPlato(null)}
                  disabled={isUpdating}
                  className="px-5 py-2.5 rounded-xl border border-zinc-300 text-zinc-700 hover:bg-zinc-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-6 py-2.5 rounded-xl bg-[#e4002b] text-white font-black uppercase tracking-wider hover:bg-[#c70024] transition-all disabled:opacity-50"
                >
                  {isUpdating ? "Guardando..." : "Actualizar Plato"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Crear Categoría */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-6 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h3 className="font-serif text-lg font-black text-zinc-950">
                Crear Nueva Categoría
              </h3>
              <button
                onClick={() => setShowCategoryModal(false)}
                className="text-zinc-400 hover:text-zinc-800"
              >
                ✕
              </button>
            </div>

            <form
              action={async (formData) => {
                await crearCategoriaAction(formData);
                setShowCategoryModal(false);
              }}
              className="space-y-4 text-xs font-semibold"
            >
              <div className="space-y-1">
                <label className="text-[11px] font-black uppercase text-[#e4002b]">
                  Nombre de Categoría *
                </label>
                <input
                  type="text"
                  name="nombre"
                  required
                  placeholder="Ej. Postres & Bebidas"
                  className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-black uppercase text-[#e4002b]">
                  Orden de Visualización
                </label>
                <input
                  type="number"
                  name="orden"
                  defaultValue={categorias.length + 1}
                  className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-zinc-300 text-zinc-700 hover:bg-zinc-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#e4002b] text-white font-black uppercase tracking-wider hover:bg-[#c70024]"
                >
                  Crear Categoría
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Registrar Nuevo Plato */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-6 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h3 className="font-serif text-lg font-black text-zinc-950 flex items-center gap-2">
                <span className="text-[#e4002b]">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                  </svg>
                </span>
                <span>Registrar Nuevo Plato</span>
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-zinc-400 hover:text-zinc-800"
              >
                ✕
              </button>
            </div>

            <form
              action={async (formData) => {
                setIsSubmitting(true);
                try {
                  await crearPlatoAction(formData);
                  setShowCreateModal(false);
                } finally {
                  setIsSubmitting(false);
                }
              }}
              className="space-y-5 text-xs font-semibold"
            >
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Nombre */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase tracking-wider text-[#e4002b]">
                    Nombre del Plato *
                  </label>
                  <input
                    type="text"
                    name="nombre"
                    required
                    placeholder="Ej. Pizza Quattro Formaggi"
                    className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                  />
                </div>

                {/* Precio */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase tracking-wider text-[#e4002b]">
                    Precio ($ USD) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="precio"
                    required
                    placeholder="8.50"
                    className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                  />
                </div>

                {/* Categoría */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase tracking-wider text-[#e4002b]">
                    Categoría
                  </label>
                  <select
                    name="categoriaId"
                    className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                  >
                    <option value="">Sin categoría asignada</option>
                    {categorias.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nombre} (Orden {cat.orden})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Disponibilidad inicial */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase tracking-wider text-[#e4002b]">
                    Estado Inicial
                  </label>
                  <select
                    name="disponible"
                    defaultValue="true"
                    className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                  >
                    <option value="true">Disponible de Inmediato</option>
                    <option value="false">Agotado / Desactivado</option>
                  </select>
                </div>

                {/* URL de Imagen */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-[11px] font-black uppercase tracking-wider text-[#e4002b]">
                    URL de Imagen (Opcional)
                  </label>
                  <input
                    type="text"
                    name="imagenUrl"
                    placeholder="/images/hero-pizza.jpg o https://..."
                    className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                  />
                </div>

                {/* URL de Video */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-[11px] font-black uppercase tracking-wider text-[#e4002b]">
                    URL de Video / Reel (Opcional)
                  </label>
                  <input
                    type="text"
                    name="videoUrl"
                    placeholder="https://instagram.com/reel/... o YouTube"
                    className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                  />
                </div>
              </div>

              {/* Descripción */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black uppercase tracking-wider text-[#e4002b]">
                  Descripción & Ingredientes Principales
                </label>
                <textarea
                  name="descripcion"
                  rows={2}
                  placeholder="Masa madre, salsa pomodoro italiana, mozzarella fior di latte..."
                  className="w-full bg-zinc-50 border-2 border-zinc-200 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none"
                />
              </div>

              {/* Botones */}
              <div className="flex justify-end gap-3 pt-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl border border-zinc-300 text-zinc-700 hover:bg-zinc-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 bg-[#e4002b] hover:bg-[#c70024] text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md disabled:opacity-50"
                >
                  {isSubmitting ? "Guardando Plato..." : "+ Guardar Plato en Carta"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
