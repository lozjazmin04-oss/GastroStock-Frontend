import React, { useMemo, useState } from "react";
import { History, ReceiptText, Wallet, Printer, Search, CalendarClock } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { Badge, Button, Card } from "../components/ui/index.jsx";
import { COLORS } from "../utils/theme.js";
import { money } from "../utils/helpers.js";
import { formatDateTime } from "../utils/inventory.js";
import { printTicket } from "../utils/printTicket.js";

const typeLabel = (order) => order.type === "mesa" ? `Mesa${order.tableId ? ` · ${order.tableId}` : ""}` : order.type === "mostrador" ? "Mostrador" : order.type === "domicilio" ? "Domicilio" : order.type === "llevar" ? "Para llevar" : "Para recoger";

export default function HistorialPage() {
  const { orders, cashClosings, restaurantConfig } = useApp();
  const [tab, setTab] = useState("pedidos");
  const [query, setQuery] = useState("");
  const sortedOrders = useMemo(() => [...orders].sort((a, b) => Number(b.closedAt || b.createdAt || 0) - Number(a.closedAt || a.createdAt || 0)), [orders]);
  const filteredOrders = sortedOrders.filter((order) => `${order.label || ""} ${order.customerName || ""} ${typeLabel(order)}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: COLORS.text }}>Historial</h1>
        <p className="text-sm" style={{ color: COLORS.textMuted }}>Consulta pedidos, ventas cobradas y cortes de caja anteriores.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant={tab === "pedidos" ? "primary" : "outline"} onClick={() => setTab("pedidos")}><History size={15} /> Pedidos</Button>
        <Button variant={tab === "ventas" ? "primary" : "outline"} onClick={() => setTab("ventas")}><ReceiptText size={15} /> Ventas cobradas</Button>
        <Button variant={tab === "cortes" ? "primary" : "outline"} onClick={() => setTab("cortes")}><Wallet size={15} /> Cortes de caja</Button>
      </div>

      {(tab === "pedidos" || tab === "ventas") && (
        <Card className="p-4">
          <div className="relative mb-4">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: COLORS.textMuted }} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por mesa, cliente o modalidad..." className="w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm" style={{ borderColor: COLORS.border }} />
          </div>
          <div className="space-y-3">
            {filteredOrders.filter((order) => tab === "pedidos" || order.status === "pagado").length === 0 && <p className="text-sm text-center py-8" style={{ color: COLORS.textMuted }}>No hay registros para mostrar.</p>}
            {filteredOrders.filter((order) => tab === "pedidos" || order.status === "pagado").map((order) => {
              const total = Number(order.total ?? (order.items || []).reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0)) || 0;
              return (
                <div key={order.id} className="border rounded-xl p-3 flex flex-wrap items-center justify-between gap-3" style={{ borderColor: COLORS.border }}>
                  <div className="min-w-[220px]">
                    <div className="flex items-center gap-2 flex-wrap"><p className="font-semibold text-sm">{order.label || typeLabel(order)}</p><Badge tone={order.status === "pagado" ? "green" : order.status === "pendiente" ? "yellow" : "navy"}>{order.status || "abierto"}</Badge></div>
                    <p className="text-xs mt-1" style={{ color: COLORS.textMuted }}>{typeLabel(order)} · {order.customerName || "Sin cliente"} · {formatDateTime(order.closedAt || order.createdAt)}</p>
                    <p className="text-xs mt-1" style={{ color: COLORS.textMuted }}>{(order.items || []).map((item) => `${item.name} × ${item.qty}`).join(" · ") || "Sin productos"}</p>
                    {order.payment && <p className="text-xs mt-1" style={{ color: COLORS.textMuted }}>Pago: {order.payment.method} · {formatDateTime(order.payment.paidAt || order.closedAt)}</p>}
                  </div>
                  <div className="flex items-center gap-3"><strong>{money(total)}</strong><Button size="sm" variant="outline" onClick={() => printTicket(order, restaurantConfig)}><Printer size={14} /> Ticket</Button></div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {tab === "cortes" && (
        <div className="space-y-3">
          {cashClosings.length === 0 && <Card className="p-8 text-center text-sm" style={{ color: COLORS.textMuted }}>Todavía no hay cortes de caja guardados.</Card>}
          {cashClosings.map((cut) => (
            <Card key={cut.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2"><div><h3 className="font-bold">Corte de caja</h3><p className="text-xs" style={{ color: COLORS.textMuted }}><CalendarClock size={12} className="inline mr-1" />{formatDateTime(cut.closedAt)} · Abrió: {cut.openedBy || "—"} · Cerró: {cut.closedBy || "—"}</p></div><Badge tone="green">Guardado</Badge></div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                <div><p className="text-xs" style={{ color: COLORS.textMuted }}>Efectivo cobrado</p><strong>{money(cut.cashSales)}</strong></div>
                <div><p className="text-xs" style={{ color: COLORS.textMuted }}>Tarjeta cobrada</p><strong>{money(cut.cardSales)}</strong></div>
                <div><p className="text-xs" style={{ color: COLORS.textMuted }}>Total cobrado</p><strong>{money(cut.totalSales)}</strong></div>
                <div><p className="text-xs" style={{ color: COLORS.textMuted }}>Diferencia de efectivo</p><strong>{money(cut.difference)}</strong></div>
              </div>
              <details><summary className="cursor-pointer text-sm font-semibold">Ver detalle de pagos ({cut.movements?.length || 0})</summary><div className="mt-2 space-y-1">{(cut.movements || []).map((movement) => <div key={movement.id} className="flex justify-between text-xs p-2 rounded-lg" style={{ background: COLORS.bg }}><span>{movement.ticketId} · {movement.method} · {formatDateTime(movement.at)}</span><strong>{money(movement.amount)}</strong></div>)}</div></details>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
