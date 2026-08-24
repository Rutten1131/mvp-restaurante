"use client";

import { useState, useTransition } from "react";
import { cambiarEstadoAction } from "./actions";
import { emitirFacturaAction } from "../facturas/actions";
import { formatMesa } from "@/lib/formatMesa";
import {
  IconFlame,
  IconShoppingBag,
  IconZap,
} from "./Icons";

export interface ItemPedidoSalon {
  id: number;
  cantidad: number;
  precioUnitario: string | number;
  platoNombre: string | null;
  notas?: string | null;
}

export interface PedidoSalon {
  id: number;
  mesa: string | null;
  total: string | number;
  estado: string;
  creadoEn: Date | string;
  clienteNombre: string | null;
  clienteTelefono: string | null;
  items: ItemPedidoSalon[];
}

interface Salon3DMapProps {
  totalMesas: number;
  pedidosNuevos: PedidoSalon[];
  pedidosEnCocina: PedidoSalon[];
}

export default function Salon3DMap({
  totalMesas,
  pedidosNuevos,
  pedidosEnCocina,
}: Salon3DMapProps) {
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState<PedidoSalon | null>(null);
  const [isPending, startTransition] = useTransition();

  // --- Facturación rápida state ---
  const [mostrarFactura, setMostrarFactura] = useState(false);
  const [tipoCliente, setTipoCliente] = useState<"consumidor_final" | "con_datos">("consumidor_final");
  const [identificacion, setIdentificacion] = useState("9999999999999");
  const [razonSocial, setRazonSocial] = useState("CONSUMIDOR FINAL");
  const [emailFactura, setEmailFactura] = useState("");
  const [formaPago, setFormaPago] = useState("01");
  const [facturaExito, setFacturaExito] = useState(false);

  const resetFactura = () => {
    setMostrarFactura(false);
    setTipoCliente("consumidor_final");
    setIdentificacion("9999999999999");
    setRazonSocial("CONSUMIDOR FINAL");
    setEmailFactura("");
    setFormaPago("01");
    setFacturaExito(false);
  };

  const handleTipoClienteChange = (tipo: "consumidor_final" | "con_datos") => {
    setTipoCliente(tipo);
    if (tipo === "consumidor_final") {
      setIdentificacion("9999999999999");
      setRazonSocial("CONSUMIDOR FINAL");
      setEmailFactura("");
    } else {
      setIdentificacion("");
      setRazonSocial(
        pedidoSeleccionado?.clienteNombre &&
        pedidoSeleccionado.clienteNombre !== "CONSUMIDOR FINAL"
          ? pedidoSeleccionado.clienteNombre
          : ""
      );
      setEmailFactura("");
    }
  };

  const handleEmitirFactura = () => {
    if (!pedidoSeleccionado) return;
    const totalNum = Number(pedidoSeleccionado.total);
    const subtotal15 = Number((totalNum / 1.15).toFixed(2));
    const iva15 = Number((totalNum - subtotal15).toFixed(2));

    const fd = new FormData();
    fd.append("pedidoId", String(pedidoSeleccionado.id));
    fd.append("total", String(totalNum));
    fd.append("subtotal", String(subtotal15));
    fd.append("iva", String(iva15));
    fd.append("tipoCliente", tipoCliente);
    fd.append("identificacion", identificacion);
    fd.append("razonSocial", razonSocial);
    fd.append("email", emailFactura);
    fd.append("formaPago", formaPago);
    fd.append("estado", "oficial_sri");

    startTransition(async () => {
      const res = await emitirFacturaAction(fd);
      if (res && "success" in res && res.success) {
        setFacturaExito(true);
      } else {
        alert("Error al emitir factura: " + ((res && "error" in res && res.error) || "Error desconocido"));
      }
    });
  };

  // Mapeo de pedidos activos a números de mesa
  const pedidosPorMesa = new Map<number, { nuevo?: PedidoSalon; enCocina?: PedidoSalon }>();
  const pedidosParaLlevar: PedidoSalon[] = [];

  for (const ped of pedidosNuevos) {
    const rawMesa = ped.mesa ? String(ped.mesa).toLowerCase() : "";
    if (rawMesa.includes("llevar") || rawMesa.includes("delivery") || rawMesa === "barra" || rawMesa === "mostrador") {
      pedidosParaLlevar.push(ped);
    } else {
      const num = parseInt(rawMesa.replace(/\D/g, ""), 10);
      if (!isNaN(num) && num >= 1 && num <= totalMesas) {
        const actual = pedidosPorMesa.get(num) || {};
        pedidosPorMesa.set(num, { ...actual, nuevo: ped });
      } else {
        pedidosParaLlevar.push(ped);
      }
    }
  }

  for (const ped of pedidosEnCocina) {
    const rawMesa = ped.mesa ? String(ped.mesa).toLowerCase() : "";
    if (rawMesa.includes("llevar") || rawMesa.includes("delivery") || rawMesa === "barra" || rawMesa === "mostrador") {
      pedidosParaLlevar.push(ped);
    } else {
      const num = parseInt(rawMesa.replace(/\D/g, ""), 10);
      if (!isNaN(num) && num >= 1 && num <= totalMesas) {
        const actual = pedidosPorMesa.get(num) || {};
        pedidosPorMesa.set(num, { ...actual, enCocina: ped });
      } else {
        pedidosParaLlevar.push(ped);
      }
    }
  }

  const arrayMesas = Array.from({ length: totalMesas }, (_, i) => i + 1);

  const handleMandarCocina = (pedidoId: number) => {
    startTransition(async () => {
      const formData = new FormData();
      formData.append("id", String(pedidoId));
      formData.append("estado", "en_cocina");
      await cambiarEstadoAction(formData);
      setPedidoSeleccionado(null);
      resetFactura();
    });
  };

  const handleCancelarPedido = (pedidoId: number) => {
    if (!confirm("¿Deseas cancelar esta comanda?")) return;
    startTransition(async () => {
      const formData = new FormData();
      formData.append("id", String(pedidoId));
      formData.append("estado", "cancelado");
      await cambiarEstadoAction(formData);
      setPedidoSeleccionado(null);
      resetFactura();
    });
  };

  return (
    <div className="space-y-6">
      {/* CUADRÍCULA DIRECTA Y LIMPIA DE MESAS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {arrayMesas.map((numMesa) => {
          const info = pedidosPorMesa.get(numMesa);
          const tieneNuevo = !!info?.nuevo;
          const tieneEnCocina = !!info?.enCocina;
          const pedidoActivo = info?.nuevo || info?.enCocina;

          return (
            <div
              key={numMesa}
              onClick={() => pedidoActivo && setPedidoSeleccionado(pedidoActivo)}
              className={`relative p-4 rounded-3xl transition-all duration-200 flex flex-col justify-between select-none ${
                pedidoActivo ? "cursor-pointer" : ""
              } ${
                tieneNuevo
                  ? "bg-red-50 border-2 border-[#e4002b] shadow-xl shadow-red-500/20 transform -translate-y-1"
                  : tieneEnCocina
                  ? "bg-amber-50 border-2 border-[#ffb703] shadow-md"
                  : "bg-white border-2 border-zinc-100 hover:border-zinc-300 shadow-sm"
              }`}
            >
              {/* Baliza si entra pedido nuevo */}
              {tieneNuevo && (
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#e4002b] text-white font-black text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1 animate-bounce z-10">
                  <IconZap className="w-2.5 h-2.5 fill-current" />
                  <span>Nuevo Pedido</span>
                </div>
              )}

              {/* Cabecera de la mesa */}
              <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                <span className={`font-serif text-sm font-black ${
                  tieneNuevo ? "text-[#e4002b]" : "text-zinc-900"
                }`}>
                  Mesa {numMesa}
                </span>

                {tieneNuevo ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#e4002b] animate-ping" />
                ) : tieneEnCocina ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ffb703]" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-zinc-300" />
                )}
              </div>

              {/* Centro de la mesa */}
              <div className="my-4 flex items-center justify-center">
                <div
                  className={`w-20 h-14 rounded-2xl flex flex-col items-center justify-center border-2 transition-all ${
                    tieneNuevo
                      ? "bg-white border-[#e4002b] shadow-md shadow-red-500/10"
                      : tieneEnCocina
                      ? "bg-white border-[#ffb703]"
                      : "bg-zinc-50 border-zinc-200"
                  }`}
                >
                  {tieneNuevo ? (
                    <div className="text-center">
                      <span className="font-mono text-xs font-black text-[#e4002b] block">
                        ${Number(info.nuevo!.total).toFixed(2)}
                      </span>
                      <span className="text-[9px] text-zinc-500 uppercase font-black block">
                        #{info.nuevo!.id}
                      </span>
                    </div>
                  ) : tieneEnCocina ? (
                    <div className="text-center">
                      <IconFlame className="w-4 h-4 text-[#ffb703] mx-auto animate-pulse" />
                      <span className="text-[9px] text-zinc-700 font-mono font-bold block">
                        #{info.enCocina!.id}
                      </span>
                    </div>
                  ) : (
                    <span className="font-mono text-[11px] text-zinc-400 font-black">
                      · {numMesa} ·
                    </span>
                  )}
                </div>
              </div>

              {/* Botón o Estado */}
              <div className="pt-2 border-t border-zinc-100">
                {tieneNuevo ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPedidoSeleccionado(info.nuevo!);
                    }}
                    className="w-full py-1.5 bg-[#e4002b] hover:bg-[#c70024] text-white font-black text-[11px] rounded-xl transition-all text-center flex items-center justify-center gap-1 uppercase tracking-wider shadow-sm"
                  >
                    <span>Ver Pedido</span>
                    <span>→</span>
                  </button>
                ) : tieneEnCocina ? (
                  <div className="text-center text-[10px] text-amber-700 font-bold py-0.5">
                    En Horno (#{info.enCocina!.id})
                  </div>
                ) : (
                  <div className="text-center text-[10px] text-zinc-400 font-semibold py-0.5">
                    Sin comanda
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Tarjetas adicionales para pedidos de Delivery o Para Llevar */}
        {pedidosParaLlevar.map((ped) => {
          const esDelivery = ped.mesa?.toLowerCase().includes("delivery");
          const esNuevo = ped.estado === "recibido";

          return (
            <div
              key={`llevar-${ped.id}`}
              onClick={() => setPedidoSeleccionado(ped)}
              className={`relative p-4 rounded-3xl flex flex-col justify-between cursor-pointer transition-all ${
                esNuevo
                  ? "bg-red-50 border-2 border-[#e4002b] shadow-xl shadow-red-500/20 transform -translate-y-1"
                  : "bg-amber-50 border-2 border-[#ffb703] shadow-md"
              }`}
            >
              {esNuevo && (
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#e4002b] text-white font-black text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1 animate-bounce z-10">
                  <IconZap className="w-2.5 h-2.5 fill-current" />
                  <span>{esDelivery ? "Delivery" : "Para Llevar"}</span>
                </div>
              )}

              <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                <span className={`font-serif text-sm font-black flex items-center gap-1.5 ${
                  esNuevo ? "text-[#e4002b]" : "text-zinc-900"
                }`}>
                  <IconShoppingBag className="w-3.5 h-3.5" />
                  <span>{esDelivery ? "Delivery" : "Para Llevar"}</span>
                </span>
                <span className={`w-2.5 h-2.5 rounded-full ${esNuevo ? "bg-[#e4002b] animate-ping" : "bg-[#ffb703]"}`} />
              </div>

              <div className="my-3 text-center">
                <span className="text-xs font-bold text-zinc-900 block truncate">
                  {ped.clienteNombre || "Cliente Mostrador"}
                </span>
                <span className="font-mono text-sm font-black text-[#e4002b] block mt-1">
                  ${Number(ped.total).toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                className={`w-full py-1.5 text-white font-black text-[11px] rounded-xl transition-all text-center uppercase tracking-wider ${
                  esNuevo ? "bg-[#e4002b] hover:bg-[#c70024] shadow-md" : "bg-[#ffb703] text-zinc-950 font-bold"
                }`}
              >
                {esNuevo ? "Ver Pedido →" : `En Horno (#${ped.id})`}
              </button>
            </div>
          );
        })}
      </div>

      {/* MODAL DE DETALLE DEL PEDIDO (AL HACER CLIC EN CUALQUIER MESA CON PEDIDO) */}
      {pedidoSeleccionado && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white border-2 border-zinc-100 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl animate-fadeIn relative">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xl font-black text-[#e4002b]">
                    Comanda #{pedidoSeleccionado.id}
                  </span>
                  <span className="text-xs font-bold text-zinc-800 bg-zinc-100 px-3 py-0.5 rounded-lg border border-zinc-200">
                    {formatMesa(pedidoSeleccionado.mesa)}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mt-1 font-medium" suppressHydrationWarning>
                  {pedidoSeleccionado.clienteNombre ? `Cliente: ${pedidoSeleccionado.clienteNombre}` : "Pedido Roma"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPedidoSeleccionado(null)}
                className="text-zinc-400 hover:text-zinc-800 p-1 text-lg rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Detalle de Platos */}
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              <span className="text-[10px] uppercase font-black text-[#e4002b] tracking-wider block">
                Platos de la Comanda:
              </span>
              <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 space-y-2.5">
                {pedidoSeleccionado.items.map((item) => (
                  <div key={item.id} className="space-y-0.5 border-b border-zinc-200 last:border-0 pb-2 last:pb-0">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="text-zinc-900 font-bold">
                        <strong className="text-[#e4002b] mr-1.5">{item.cantidad}x</strong>
                        {item.platoNombre || "Plato Roma"}
                      </span>
                      <span className="font-mono text-xs text-zinc-500 font-bold">
                        ${(Number(item.precioUnitario) * item.cantidad).toFixed(2)}
                      </span>
                    </div>
                    {item.notas && (
                      <p className="text-[11px] text-amber-700 italic pl-5 font-medium">
                        Obs: {item.notas}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="flex items-center justify-between pt-3 border-t border-zinc-100">
              <span className="text-xs text-zinc-500 uppercase font-black">Total a Cobrar</span>
              <span className="font-serif text-2xl font-black text-[#e4002b]">
                ${Number(pedidoSeleccionado.total).toFixed(2)}
              </span>
            </div>

            {/* Botones de Acción */}
            <div className="space-y-3 pt-2">
              {/* Facturación Rápida Toggle */}
              {!mostrarFactura && !facturaExito && (
                <button
                  type="button"
                  onClick={() => setMostrarFactura(true)}
                  className="w-full py-2.5 rounded-xl border-2 border-[#e4002b] text-[#e4002b] hover:bg-red-50 text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  Facturar Ahora
                </button>
              )}

              {facturaExito && (
                <div className="w-full py-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold text-center flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  ¡Factura emitida con éxito!
                </div>
              )}

              {/* Formulario de Facturación Rápida Inline */}
              {mostrarFactura && !facturaExito && (
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 space-y-3 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase font-black text-[#e4002b] tracking-wider">Datos de Facturación</span>
                    <button type="button" onClick={() => setMostrarFactura(false)} className="text-zinc-400 hover:text-zinc-800 text-xs">✕</button>
                  </div>

                  {/* Tipo Cliente */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleTipoClienteChange("consumidor_final")}
                      className={`flex-1 py-2 rounded-xl text-[11px] font-black transition-all ${
                        tipoCliente === "consumidor_final"
                          ? "bg-[#e4002b] text-white shadow-sm"
                          : "bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100"
                      }`}
                    >
                      Consumidor Final
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTipoClienteChange("con_datos")}
                      className={`flex-1 py-2 rounded-xl text-[11px] font-black transition-all ${
                        tipoCliente === "con_datos"
                          ? "bg-[#e4002b] text-white shadow-sm"
                          : "bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100"
                      }`}
                    >
                      Con Datos
                    </button>
                  </div>

                  {tipoCliente === "con_datos" && (
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="CI / RUC"
                        value={identificacion}
                        onChange={(e) => setIdentificacion(e.target.value)}
                        className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none font-semibold"
                      />
                      <input
                        type="text"
                        placeholder="Nombre / Razón Social"
                        value={razonSocial}
                        onChange={(e) => setRazonSocial(e.target.value)}
                        className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none font-semibold"
                      />
                      <input
                        type="email"
                        placeholder="Email (opcional)"
                        value={emailFactura}
                        onChange={(e) => setEmailFactura(e.target.value)}
                        className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none font-semibold"
                      />
                    </div>
                  )}

                  {/* Forma de Pago */}
                  <select
                    value={formaPago}
                    onChange={(e) => setFormaPago(e.target.value)}
                    className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-900 focus:border-[#e4002b] focus:outline-none font-semibold"
                  >
                    <option value="01">💵 Efectivo</option>
                    <option value="16">💳 Tarjeta de Débito</option>
                    <option value="19">💳 Tarjeta de Crédito</option>
                    <option value="20">📱 Transferencia</option>
                  </select>

                  {/* Resumen rápido */}
                  <div className="flex items-center justify-between text-[11px] text-zinc-600 border-t border-zinc-200 pt-2 font-medium">
                    <span>Subtotal 15%: ${(Number(pedidoSeleccionado.total) / 1.15).toFixed(2)}</span>
                    <span>IVA 15%: ${(Number(pedidoSeleccionado.total) - Number(pedidoSeleccionado.total) / 1.15).toFixed(2)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleEmitirFactura}
                    disabled={isPending || (tipoCliente === "con_datos" && !identificacion)}
                    className="w-full py-3 bg-[#ffb703] hover:bg-[#ffa500] text-zinc-950 text-xs font-black uppercase tracking-wider rounded-xl shadow-md transition-all disabled:opacity-50"
                  >
                    {isPending ? "Emitiendo..." : "Emitir Factura SRI →"}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleCancelarPedido(pedidoSeleccionado.id)}
                  disabled={isPending}
                  className="py-3 px-4 rounded-2xl border-2 border-red-200 text-red-600 hover:bg-red-50 text-xs font-black uppercase tracking-wider transition-all disabled:opacity-50"
                >
                  Rechazar / Cancelar
                </button>

                {pedidoSeleccionado.estado === "recibido" ? (
                  <button
                    type="button"
                    onClick={() => handleMandarCocina(pedidoSeleccionado.id)}
                    disabled={isPending}
                    className="py-3 px-4 bg-[#e4002b] hover:bg-[#c70024] text-white text-xs font-black uppercase tracking-wider rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 hover:scale-105"
                  >
                    <IconFlame className="w-4 h-4" />
                    <span>{isPending ? "Enviando..." : "Mandar a Cocina →"}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => { setPedidoSeleccionado(null); resetFactura(); }}
                    className="py-3 px-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold uppercase tracking-wider rounded-2xl transition-all"
                  >
                    Cerrar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
