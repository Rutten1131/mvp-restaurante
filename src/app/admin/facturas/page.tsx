import Link from "next/link";
import { getFacturasCompletas } from "@/db/queries/facturas";
import { getPedidosCompletos } from "@/db/queries/pedidos";
import FacturasClient from "./FacturasClient";

export const dynamic = "force-dynamic";

export default async function AdminFacturasPage() {
  const [facturas, todosLosPedidos] = await Promise.all([
    getFacturasCompletas(),
    getPedidosCompletos(),
  ]);

  const facturasPedidoIds = new Set(facturas.map((f) => f.pedidoId));
  const pedidosDisponibles = todosLosPedidos
    .filter((p) => !facturasPedidoIds.has(p.id) && p.estado !== "cancelado")
    .map((p) => ({
      id: p.id,
      mesa: p.mesa,
      total: p.total,
      creadoEn: p.creadoEn,
      clienteNombre: p.clienteNombre,
      clienteTelefono: p.clienteTelefono,
      items: p.items.map((it) => ({
        id: it.id,
        cantidad: it.cantidad,
        precioUnitario: it.precioUnitario,
        platoNombre: it.platoNombre,
      })),
    }));

  const rucConfig = process.env.SRI_RUC || "1104999999001";
  const razonSocialConfig = process.env.SRI_RAZON_SOCIAL || "ROMA RESTAURANTE PIZZERÍA";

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
            Facturación, Caja & SRI Ecuador
          </h1>
          <p className="text-xs text-zinc-600 mt-1 font-medium">
            Emisión de comprobantes, desglose de IVA (15%), tickets térmicos para clientes y exportación XML oficial.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white border border-zinc-200 px-4 py-2 rounded-2xl text-center shadow-sm">
            <span className="block text-[10px] text-zinc-500 uppercase font-black">IVA Vigente</span>
            <span className="text-lg font-black text-[#e4002b]">15.0%</span>
          </div>
          <div className="bg-white border border-zinc-200 px-4 py-2 rounded-2xl text-center shadow-sm">
            <span className="block text-[10px] text-zinc-500 uppercase font-black">Comprobantes</span>
            <span className="text-lg font-black text-zinc-950">{facturas.length}</span>
          </div>
        </div>
      </div>

      {/* Interfaz de Facturación y Caja */}
      <FacturasClient
        facturas={facturas}
        pedidosDisponibles={pedidosDisponibles}
        rucConfig={rucConfig}
        razonSocialConfig={razonSocialConfig}
      />
    </div>
  );
}
