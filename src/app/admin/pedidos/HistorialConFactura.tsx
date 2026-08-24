"use client";

import { useState, useTransition } from "react";
import { generarClaveAccesoSRI } from "@/lib/sri/claveAcceso";
import { emitirFacturaAction } from "../facturas/actions";
import { formatMesa } from "@/lib/formatMesa";
import {
  IconAlertTriangle,
  IconCheck,
  IconDownload,
  IconLightbulb,
  IconUser,
  IconBuilding,
  IconBanknotes,
  IconCreditCard,
  IconPrinter,
  IconX,
} from "./Icons";

interface PedidoFinalizado {
  id: number;
  mesa: string | null;
  total: string | number;
  creadoEn: Date | string;
  clienteNombre: string | null;
  clienteTelefono: string | null;
  facturaId: number | null;
  facturaEstado: string | null;
  items: {
    id: number;
    cantidad: number;
    precioUnitario: string | number;
    platoNombre: string | null;
  }[];
}

export default function HistorialConFactura({
  pedidos,
}: {
  pedidos: PedidoFinalizado[];
}) {
  const [tabFiltro, setTabFiltro] = useState<"todas" | "pendientes" | "facturadas">("todas");
  const [filtroPeriodo, setFiltroPeriodo] = useState<"hoy" | "semana" | "mes" | "todo">("hoy");
  const [modalPedido, setModalPedido] = useState<PedidoFinalizado | null>(null);
  const [tipoCliente, setTipoCliente] = useState<"consumidor_final" | "con_datos">("consumidor_final");
  const [identificacion, setIdentificacion] = useState("9999999999999");
  const [razonSocial, setRazonSocial] = useState("CONSUMIDOR FINAL");
  const [email, setEmail] = useState("");
  const [formaPago, setFormaPago] = useState("01");
  const [isPending, startTransition] = useTransition();

  // Ticket modal
  const [ticketActivo, setTicketActivo] = useState<{
    claveAcceso: string;
    secuencial: string;
    fecha: string;
    cliente: string;
    identificacion: string;
    mesa: string | null;
    items: { cantidad: number; nombre: string; precioUnitario: number; total: number }[];
    subtotal: number;
    iva: number;
    total: number;
  } | null>(null);

  const abrirModal = (p: PedidoFinalizado) => {
    setModalPedido(p);
    setTipoCliente("consumidor_final");
    setIdentificacion("9999999999999");
    setRazonSocial("CONSUMIDOR FINAL");
    setEmail("");
    setFormaPago("01");
  };

  const handleTipoChange = (tipo: "consumidor_final" | "con_datos") => {
    setTipoCliente(tipo);
    if (tipo === "consumidor_final") {
      setIdentificacion("9999999999999");
      setRazonSocial("CONSUMIDOR FINAL");
      setEmail("");
    } else {
      setIdentificacion("");
      setRazonSocial(
        modalPedido?.clienteNombre &&
        !modalPedido.clienteNombre.startsWith("Mesa ") &&
        modalPedido.clienteNombre !== "CONSUMIDOR FINAL" &&
        modalPedido.clienteNombre !== "Cliente Mostrador"
          ? modalPedido.clienteNombre
          : ""
      );
      setEmail("");
    }
  };

  const totalNum = modalPedido ? Number(modalPedido.total) : 0;
  const subtotal15 = Number((totalNum / 1.15).toFixed(2));
  const iva15 = Number((totalNum - subtotal15).toFixed(2));

  const handleEmitir = () => {
    if (!modalPedido) return;

    startTransition(async () => {
      const fd = new FormData();
      fd.append("pedidoId", String(modalPedido.id));
      fd.append("total", String(totalNum));
      fd.append("subtotal", String(subtotal15));
      fd.append("iva", String(iva15));
      fd.append("tipoCliente", tipoCliente);
      fd.append("identificacion", identificacion);
      fd.append("razonSocial", razonSocial);
      fd.append("email", email);
      fd.append("formaPago", formaPago);
      fd.append("estado", "oficial_sri");

      const res = await emitirFacturaAction(fd);
      if (res && "success" in res && res.success) {
        const sriData = generarClaveAccesoSRI({
          fechaEmision: new Date(),
          tipoComprobante: "01",
          ruc: "1790011234001",
          ambiente: "1",
          establecimiento: "001",
          puntoEmision: "001",
          secuencial: res.facturaId || modalPedido.id,
          codigoNumerico: "12345678",
        });

        setTicketActivo({
          claveAcceso: sriData.claveAcceso,
          secuencial: sriData.secuencialFormato,
          fecha: new Date().toLocaleDateString("es-EC") + " " + new Date().toLocaleTimeString("es-EC"),
          cliente: razonSocial,
          identificacion,
          mesa: modalPedido.mesa,
          items: modalPedido.items.map((it) => ({
            cantidad: it.cantidad,
            nombre: it.platoNombre || "Plato Roma",
            precioUnitario: Number(it.precioUnitario),
            total: Number((Number(it.precioUnitario) * it.cantidad).toFixed(2)),
          })),
          subtotal: subtotal15,
          iva: iva15,
          total: totalNum,
        });

        setModalPedido(null);
      } else {
        alert("Error al emitir factura: " + ((res && "error" in res && res.error) || "Error desconocido"));
      }
    });
  };

  const abrirTicketExistente = (p: PedidoFinalizado) => {
    const tot = Number(p.total);
    const sub = Number((tot / 1.15).toFixed(2));
    const iv = Number((tot - sub).toFixed(2));
    const sriData = generarClaveAccesoSRI({
      fechaEmision: new Date(p.creadoEn),
      tipoComprobante: "01",
      ruc: "1790011234001",
      ambiente: "1",
      establecimiento: "001",
      puntoEmision: "001",
      secuencial: p.id,
      codigoNumerico: "12345678",
    });

    setTicketActivo({
      claveAcceso: sriData.claveAcceso,
      secuencial: sriData.secuencialFormato,
      fecha: new Date(p.creadoEn).toLocaleDateString("es-EC") + " " + new Date(p.creadoEn).toLocaleTimeString("es-EC"),
      cliente: p.clienteNombre || "CONSUMIDOR FINAL",
      identificacion: "9999999999999",
      mesa: p.mesa,
      items: p.items.map((it) => ({
        cantidad: it.cantidad,
        nombre: it.platoNombre || "Plato Roma",
        precioUnitario: Number(it.precioUnitario),
        total: Number((Number(it.precioUnitario) * it.cantidad).toFixed(2)),
      })),
      subtotal: sub,
      iva: iv,
      total: tot,
    });
  };

  // Filtrado temporal
  const pedidosFiltradosPorPeriodo = pedidos.filter((p) => {
    if (filtroPeriodo === "todo") return true;
    const fechaP = new Date(p.creadoEn);
    const ahora = new Date();

    if (filtroPeriodo === "hoy") {
      return fechaP.toDateString() === ahora.toDateString();
    }
    if (filtroPeriodo === "semana") {
      const hace7dias = new Date(ahora.getTime() - 7 * 24 * 60 * 60 * 1000);
      return fechaP >= hace7dias;
    }
    if (filtroPeriodo === "mes") {
      return fechaP.getMonth() === ahora.getMonth() && fechaP.getFullYear() === ahora.getFullYear();
    }
    return true;
  });

  const pedidosPendientes = pedidosFiltradosPorPeriodo.filter((p) => !p.facturaId);
  const pedidosFacturados = pedidosFiltradosPorPeriodo.filter((p) => !!p.facturaId);

  const pedidosMostrados =
    tabFiltro === "pendientes"
      ? pedidosPendientes
      : tabFiltro === "facturadas"
      ? pedidosFacturados
      : pedidosFiltradosPorPeriodo;

  const totalMontoFiltrado = pedidosMostrados.reduce((acc, p) => acc + Number(p.total), 0);

  // Función para exportar a Excel (CSV con UTF-8 BOM)
  const exportarExcel = () => {
    const filas = pedidosMostrados.map((p) => {
      const fecha = new Date(p.creadoEn).toLocaleDateString("es-EC");
      const hora = new Date(p.creadoEn).toLocaleTimeString("es-EC", { hour: "2-digit", minute: "2-digit" });
      const mesa = formatMesa(p.mesa);
      const cliente = (p.clienteNombre || "Consumidor Final").replace(/;/g, ",");
      const telefono = p.clienteTelefono || "";
      const platos = p.items.map((it) => `${it.cantidad}x ${it.platoNombre || "Plato"}`).join(" | ").replace(/;/g, ",");
      const total = Number(p.total).toFixed(2);
      const estadoFactura = p.facturaId ? "Facturado SRI" : "Pendiente de Factura";

      return `"${p.id}";"${fecha}";"${hora}";"${mesa}";"${cliente}";"${telefono}";"${platos}";"${total}";"${estadoFactura}"`;
    });

    const header = `"ID Comanda";"Fecha";"Hora";"Mesa / Destino";"Cliente";"Teléfono";"Detalle de Platos";"Total ($ USD)";"Estado Facturación"`;
    const csvContent = "\uFEFF" + [header, ...filas].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Historial_Comandas_Roma_${filtroPeriodo}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Selector de Período y Botón de Exportar a Excel */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Filtro por fecha */}
          <div className="flex items-center gap-1 p-1 bg-zinc-100 border border-zinc-200 rounded-2xl">
            <button
              type="button"
              onClick={() => setFiltroPeriodo("hoy")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filtroPeriodo === "hoy"
                  ? "bg-[#e4002b] text-white shadow-sm"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              Hoy
            </button>
            <button
              type="button"
              onClick={() => setFiltroPeriodo("semana")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filtroPeriodo === "semana"
                  ? "bg-[#e4002b] text-white shadow-sm"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              Esta Semana
            </button>
            <button
              type="button"
              onClick={() => setFiltroPeriodo("mes")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filtroPeriodo === "mes"
                  ? "bg-[#e4002b] text-white shadow-sm"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              Este Mes
            </button>
            <button
              type="button"
              onClick={() => setFiltroPeriodo("todo")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filtroPeriodo === "todo"
                  ? "bg-[#e4002b] text-white shadow-sm"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              Todo el Historial
            </button>
          </div>

          {/* Filtros de Facturación */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTabFiltro("todas")}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                tabFiltro === "todas"
                  ? "bg-zinc-900 text-white shadow-sm"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              Todas ({pedidosFiltradosPorPeriodo.length})
            </button>

            <button
              type="button"
              onClick={() => setTabFiltro("pendientes")}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                tabFiltro === "pendientes"
                  ? "bg-[#e4002b] text-white shadow-md"
                  : pedidosPendientes.length > 0
                  ? "bg-red-50 text-[#e4002b] border border-red-200 hover:bg-red-100"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              <IconAlertTriangle className="w-3.5 h-3.5" />
              <span>Falta Facturar ({pedidosPendientes.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setTabFiltro("facturadas")}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                tabFiltro === "facturadas"
                  ? "bg-[#10b981] text-white shadow-md"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              <IconCheck className="w-3.5 h-3.5" />
              <span>Facturadas ({pedidosFacturados.length})</span>
            </button>
          </div>
        </div>

        {/* Total y Botón Exportar Excel */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-serif font-black text-zinc-900 hidden sm:inline">
            Total Período: <strong className="text-[#e4002b]">${totalMontoFiltrado.toFixed(2)}</strong>
          </span>

          <button
            type="button"
            onClick={exportarExcel}
            className="px-4 py-2 bg-[#10b981] hover:bg-[#059669] text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
          >
            <IconDownload className="w-3.5 h-3.5" />
            <span>Descargar Excel (CSV)</span>
          </button>
        </div>
      </div>

      {pedidosMostrados.length === 0 ? (
        <div className="text-center py-10 text-xs text-zinc-500 bg-zinc-50 rounded-2xl border border-zinc-200 font-medium">
          No hay comandas registradas en el período seleccionado.
        </div>
      ) : (
        <div className="overflow-x-auto max-h-[420px]">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-zinc-50 z-10">
              <tr className="border-b border-zinc-200 text-zinc-500 uppercase text-[10px] tracking-wider font-black">
                <th className="pb-3 px-2">Comanda</th>
                <th className="pb-3 px-2">Fecha y Hora</th>
                <th className="pb-3 px-2">Destino / Mesa</th>
                <th className="pb-3 px-2">Detalle de Platos</th>
                <th className="pb-3 px-2 text-right">Total</th>
                <th className="pb-3 px-2 text-center">Estado</th>
                <th className="pb-3 px-2 text-center">Factura & Descarga</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {pedidosMostrados.map((p) => {
                const yaFacturado = !!p.facturaId;

                return (
                  <tr key={p.id} className="hover:bg-zinc-50/80 transition-colors">
                    <td className="py-3 px-2 font-mono font-black text-[#e4002b]">
                      #{p.id}
                    </td>
                    <td className="py-3 px-2 text-zinc-600 font-medium" suppressHydrationWarning>
                      {new Date(p.creadoEn).toLocaleDateString("es-EC")} {new Date(p.creadoEn).toLocaleTimeString("es-EC", { hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td className="py-3 px-2 font-bold text-zinc-900">
                      {formatMesa(p.mesa)}
                    </td>
                    <td className="py-3 px-2 text-zinc-600 max-w-[240px] truncate font-medium">
                      {p.items.map((it) => `${it.cantidad}x ${it.platoNombre}`).join(", ")}
                    </td>
                    <td className="py-3 px-2 text-right font-serif font-black text-zinc-950">
                      ${Number(p.total).toFixed(2)}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1">
                        <IconCheck className="w-3 h-3" /> Entregado
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center">
                      {yaFacturado ? (
                        <button
                          type="button"
                          onClick={() => abrirTicketExistente(p)}
                          className="px-3 py-1 bg-zinc-100 hover:bg-[#e4002b] hover:text-white text-zinc-800 text-[11px] font-bold rounded-xl border border-zinc-300 transition-all flex items-center gap-1.5 mx-auto shadow-sm"
                          title="Ver e Imprimir / Descargar Factura"
                        >
                          <IconDownload className="w-3.5 h-3.5" /> Ver Ticket
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => abrirModal(p)}
                          className="px-3.5 py-1.5 bg-[#e4002b] hover:bg-[#c70024] text-white text-[11px] font-black rounded-xl transition-all shadow-md flex items-center gap-1.5 mx-auto"
                        >
                          <IconAlertTriangle className="w-3.5 h-3.5" /> Falta Facturar
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ── MODAL: EMITIR FACTURA DESDE PEDIDOS ─────────────────── */}
      {modalPedido && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 max-w-lg w-full space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h3 className="font-serif text-xl font-black text-zinc-950">
                  Emitir Comprobante de Venta
                </h3>
                <p className="text-xs text-zinc-500 font-medium">
                  Comanda #{modalPedido.id} · {formatMesa(modalPedido.mesa)}
                </p>
              </div>
              <button onClick={() => setModalPedido(null)} className="text-zinc-400 hover:text-zinc-800 p-1">
                <IconX className="w-5 h-5" />
              </button>
            </div>

            {/* Detalle de la Comanda */}
            <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-3 space-y-1 text-xs">
              <span className="text-[10px] uppercase text-[#e4002b] font-black block mb-1">Detalle de Platos</span>
              {modalPedido.items.map((it) => (
                <div key={it.id} className="flex justify-between text-zinc-900 font-medium">
                  <span>{it.cantidad}x {it.platoNombre || "Plato Roma"}</span>
                  <span className="font-mono text-zinc-500 font-bold">${(Number(it.precioUnitario) * it.cantidad).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Tipo de Comprobante */}
            <div className="space-y-2 text-xs">
              <label className="text-[10px] uppercase text-[#e4002b] font-black block">
                Tipo de Cliente
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleTipoChange("consumidor_final")}
                  className={`p-3 rounded-2xl border-2 text-left transition-all flex items-center gap-2.5 ${
                    tipoCliente === "consumidor_final"
                      ? "bg-red-50 border-[#e4002b] text-[#e4002b]"
                      : "bg-white border-zinc-200 text-zinc-600 hover:border-zinc-300"
                  }`}
                >
                  <IconUser className="w-4 h-4" />
                  <div>
                    <span className="font-black block text-xs">Consumidor Final</span>
                    <span className="text-[10px] opacity-70">Sin RUC / Cédula</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleTipoChange("con_datos")}
                  className={`p-3 rounded-2xl border-2 text-left transition-all flex items-center gap-2.5 ${
                    tipoCliente === "con_datos"
                      ? "bg-red-50 border-[#e4002b] text-[#e4002b]"
                      : "bg-white border-zinc-200 text-zinc-600 hover:border-zinc-300"
                  }`}
                >
                  <IconBuilding className="w-4 h-4" />
                  <div>
                    <span className="font-black block text-xs">Con Datos SRI</span>
                    <span className="text-[10px] opacity-70">RUC o Cédula</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Campos si es Con Datos */}
            {tipoCliente === "con_datos" && (
              <div className="space-y-3 bg-zinc-50 border border-zinc-200 p-4 rounded-2xl text-xs">
                <div>
                  <label className="text-[10px] uppercase text-zinc-600 font-bold block mb-1">
                    Cédula o RUC *
                  </label>
                  <input
                    type="text"
                    required
                    value={identificacion}
                    onChange={(e) => setIdentificacion(e.target.value)}
                    placeholder="Ej. 1712345678 / 1790011234001"
                    className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-zinc-900 focus:border-[#e4002b] focus:outline-none font-semibold"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase text-zinc-600 font-bold block mb-1">
                    Razón Social / Nombre Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={razonSocial}
                    onChange={(e) => setRazonSocial(e.target.value)}
                    placeholder="Ej. Juan Pérez / Empresa S.A."
                    className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-zinc-900 focus:border-[#e4002b] focus:outline-none font-semibold"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase text-zinc-600 font-bold block mb-1">
                    Correo para envío de Factura XML/PDF
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="cliente@ejemplo.com"
                    className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-zinc-900 focus:border-[#e4002b] focus:outline-none font-semibold"
                  />
                </div>
              </div>
            )}

            {/* Forma de Pago SRI */}
            <div className="space-y-2 text-xs">
              <label className="text-[10px] uppercase text-[#e4002b] font-black block">
                Forma de Pago SRI
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { code: "01", label: "Efectivo", icon: IconBanknotes },
                  { code: "16", label: "Tarjeta Débito", icon: IconCreditCard },
                  { code: "19", label: "Tarjeta Crédito", icon: IconCreditCard },
                  { code: "20", label: "Transferencia", icon: IconBanknotes },
                ].map((fp) => {
                  const Icon = fp.icon;
                  return (
                    <button
                      key={fp.code}
                      type="button"
                      onClick={() => setFormaPago(fp.code)}
                      className={`p-2.5 rounded-xl border-2 text-left transition-all flex items-center gap-2 ${
                        formaPago === fp.code
                          ? "bg-red-50 border-[#e4002b] text-[#e4002b]"
                          : "bg-white border-zinc-200 text-zinc-600 hover:border-zinc-300"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="font-bold text-xs">{fp.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Resumen de Valores */}
            <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-600 font-medium">
                <span>Subtotal 15% (Base imponible):</span>
                <span className="font-mono font-bold">${subtotal15.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-zinc-600 font-medium">
                <span>IVA 15%:</span>
                <span className="font-mono font-bold">${iva15.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-[#e4002b] border-t border-zinc-200 pt-2">
                <span>Total a Facturar:</span>
                <span className="font-mono text-base font-black">${totalNum.toFixed(2)}</span>
              </div>
            </div>

            {/* Botón Acción */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalPedido(null)}
                className="flex-1 py-3 border-2 border-zinc-200 text-zinc-700 font-bold rounded-2xl hover:bg-zinc-100 text-xs transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleEmitir}
                disabled={isPending || (tipoCliente === "con_datos" && (!identificacion || !razonSocial))}
                className="flex-1 py-3 bg-[#e4002b] hover:bg-[#c70024] text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-all disabled:opacity-50"
              >
                {isPending ? "Emitiendo..." : "Emitir Factura SRI →"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: TICKET DE FACTURA (VISUALIZADOR E IMPRESOR) ─── */}
      {ticketActivo && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border-2 border-zinc-200 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl animate-scaleUp text-zinc-900">
            {/* Header del Ticket */}
            <div className="text-center space-y-1 border-b border-dashed border-zinc-300 pb-3">
              <h4 className="font-serif text-lg font-black text-[#e4002b]">ROMA RESTAURANTE PIZZERÍA</h4>
              <p className="text-[10px] text-zinc-500 font-semibold">RUC: 1790011234001 · Matriz: Loja, Ecuador</p>
              <p className="text-[10px] text-zinc-500 font-semibold">Av. Eugenio Espejo y Shuaras · Tel: 098 767 0140</p>
              <div className="pt-1">
                <span className="text-[10px] font-black uppercase tracking-wider bg-zinc-100 px-2.5 py-0.5 rounded-full border border-zinc-200">
                  FACTURA Nº {ticketActivo.secuencial}
                </span>
              </div>
            </div>

            {/* Datos del Cliente */}
            <div className="text-[11px] space-y-1 border-b border-dashed border-zinc-300 pb-3 font-medium">
              <div className="flex justify-between">
                <span className="text-zinc-500">Fecha:</span>
                <span>{ticketActivo.fecha}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Cliente:</span>
                <span className="font-bold truncate max-w-[180px]">{ticketActivo.cliente}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">CI / RUC:</span>
                <span>{ticketActivo.identificacion}</span>
              </div>
              {ticketActivo.mesa && (
                <div className="flex justify-between">
                  <span className="text-zinc-500">Mesa / Destino:</span>
                  <span>{formatMesa(ticketActivo.mesa)}</span>
                </div>
              )}
            </div>

            {/* Ítems */}
            <div className="text-[11px] space-y-1.5 border-b border-dashed border-zinc-300 pb-3 max-h-48 overflow-y-auto">
              <div className="flex justify-between text-[10px] text-zinc-400 font-bold uppercase">
                <span>Cant / Plato</span>
                <span>Total</span>
              </div>
              {ticketActivo.items.map((it, idx) => (
                <div key={idx} className="flex justify-between text-zinc-900 font-medium">
                  <span className="truncate max-w-[200px]">{it.cantidad}x {it.nombre}</span>
                  <span className="font-mono font-bold">${it.total.toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Totales */}
            <div className="text-xs space-y-1 border-b border-dashed border-zinc-300 pb-3 font-semibold">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal 15%:</span>
                <span className="font-mono">${ticketActivo.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>IVA 15%:</span>
                <span className="font-mono">${ticketActivo.iva.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-[#e4002b] pt-1">
                <span>TOTAL:</span>
                <span className="font-mono text-base font-black">${ticketActivo.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Clave de Acceso */}
            <div className="space-y-1 text-center">
              <span className="text-[9px] uppercase font-bold text-zinc-400 tracking-wider block">
                Clave de Acceso SRI:
              </span>
              <p className="font-mono text-[9px] text-zinc-600 bg-zinc-100 p-2 rounded-xl border border-zinc-200 break-all select-all font-bold">
                {ticketActivo.claveAcceso}
              </p>
            </div>

            {/* Botones */}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-3 bg-[#e4002b] hover:bg-[#c70024] text-white text-xs font-black rounded-2xl shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <IconPrinter className="w-4 h-4" /> Imprimir
              </button>
              <button
                type="button"
                onClick={() => setTicketActivo(null)}
                className="py-3 px-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold rounded-2xl transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
