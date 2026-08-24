import Link from "next/link";
import { getInsumosInventario, getRecetasPlatos, getMovimientosInventario } from "@/db/queries/inventario";
import InventarioClient from "./InventarioClient";

export const dynamic = "force-dynamic";

export default async function AdminInventarioPage() {
  const [insumos, recetas, movimientos] = await Promise.all([
    getInsumosInventario(),
    getRecetasPlatos(),
    getMovimientosInventario(30),
  ]);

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
            Control de Inventario, Insumos & Recetas
          </h1>
          <p className="text-xs text-zinc-600 mt-1 font-medium">
            Control de stock en tiempo real, fichas técnicas de consumo por plato y auditoría de cocina.
          </p>
        </div>
      </div>

      <InventarioClient
        insumos={insumos}
        recetas={recetas}
        movimientos={movimientos}
      />
    </div>
  );
}
