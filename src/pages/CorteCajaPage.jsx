import React, { useMemo, useState } from "react";
import { DollarSign, Banknote, CreditCard, ClipboardList, Lock, Shield, Wallet, CalendarClock } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { Button, Card, StatCard, Input, Modal, Badge } from "../components/ui/index.jsx";
import { COLORS } from "../utils/theme.js";
import { money } from "../utils/helpers.js";
import { formatDateTime } from "../utils/inventory.js";

export default function CorteCajaPage() {
  const { orders, cashRegister, closeCashRegister, currentUser } = useApp();
  const [closeOpen, setCloseOpen] = useState(false);
  const [counted, setCounted] = useState("");
  const movements = cashRegister.movements || [];
  const cashMovements = movements.filter((movement) => movement.method === "efectivo");
  const cardMovements = movements.filter((movement) => movement.method === "tarjeta");
  const cash = cashMovements.reduce((sum, movement) => sum + (Number(movement.amount) || 0), 0);
  const card = cardMovements.reduce((sum, movement) => sum + (Number(movement.amount) || 0), 0);
  const total = cash + card;
  const expectedCash = (Number(cashRegister.openingAmount) || 0) + cash;
  const difference = (Number(counted) || 0) - expectedCash;
  const paidTickets = useMemo(() => movements.map((movement) => ({ movement, order: orders.find((item) => item.id === movement.ticketId) })).filter((item) => item.order), [movements, orders]);
  const isOwner = ["admin", "dueño"].includes(currentUser?.role);

  const doClose = () => {
    closeCashRegister(Number(counted) || 0);
    setCloseOpen(false);
    setCounted("");
  };

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: COLORS.text }}>Corte de caja</h1>
        <p className="text-sm" style={{ color: COLORS.textMuted }}>Este corte considera únicamente los pagos registrados durante la caja actual.</p>
        <p className="text-xs mt-1" style={{ color: COLORS.textMuted }}><CalendarClock size={12} className="inline mr-1" />Apertura: {formatDateTime(cashRegister.openedAt)} · Responsable: {cashRegister.openedBy || "—"}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={DollarSign} label="Total cobrado" value={money(total)} tone="green" />
        <StatCard icon={Banknote} label="Pagos en efectivo" value={money(cash)} tone="navy" />
        <StatCard icon={CreditCard} label="Pagos con tarjeta" value={money(card)} tone="navy" />
        <StatCard icon={ClipboardList} label="Ventas cobradas" value={movements.length} tone="navy" />
        <StatCard icon={Wallet} label="Fondo inicial" value={money(cashRegister.openingAmount)} tone="navy" />
        <StatCard icon={Wallet} label="Efectivo esperado" value={money(expectedCash)} tone="green" />
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-3"><h3 className="font-bold">Detalle de ventas cobradas</h3><Badge tone="navy">{paidTickets.length} pagos</Badge></div>
        {paidTickets.length === 0 ? <p className="text-sm py-5 text-center" style={{ color: COLORS.textMuted }}>Todavía no hay ventas cobradas en esta caja.</p> : (
          <div className="space-y-2">{paidTickets.map(({ movement, order }) => <div key={movement.id} className="flex flex-wrap justify-between items-center gap-2 p-3 rounded-xl" style={{ background: COLORS.bg }}><div><p className="text-sm font-semibold">{order.label || order.id}</p><p className="text-xs" style={{ color: COLORS.textMuted }}>{movement.method === "efectivo" ? "Efectivo" : "Tarjeta"} · {formatDateTime(movement.at)} · {movement.user || "—"}</p><p className="text-xs" style={{ color: COLORS.textMuted }}>{(order.items || []).map((item) => `${item.name} × ${item.qty}`).join(", ")}</p></div><strong>{money(movement.amount)}</strong></div>)}</div>
        )}
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-5"><h3 className="font-bold mb-3 flex items-center gap-2"><Banknote size={16} /> Detalle de pagos en efectivo</h3>{cashMovements.length ? cashMovements.map((movement) => <div key={movement.id} className="flex justify-between text-sm py-2 border-b" style={{ borderColor: COLORS.border }}><span>{formatDateTime(movement.at)}</span><strong>{money(movement.amount)}</strong></div>) : <p className="text-sm" style={{ color: COLORS.textMuted }}>Sin pagos en efectivo.</p>}<div className="flex justify-between font-bold pt-3"><span>Total efectivo</span><span>{money(cash)}</span></div></Card>
        <Card className="p-5"><h3 className="font-bold mb-3 flex items-center gap-2"><CreditCard size={16} /> Detalle de pagos con tarjeta</h3>{cardMovements.length ? cardMovements.map((movement) => <div key={movement.id} className="flex justify-between text-sm py-2 border-b" style={{ borderColor: COLORS.border }}><span>{formatDateTime(movement.at)}</span><strong>{money(movement.amount)}</strong></div>) : <p className="text-sm" style={{ color: COLORS.textMuted }}>Sin pagos con tarjeta.</p>}<div className="flex justify-between font-bold pt-3"><span>Total tarjeta</span><span>{money(card)}</span></div></Card>
      </div>

      {isOwner ? <Button variant="red" size="lg" disabled={!cashRegister.open} onClick={() => setCloseOpen(true)}><Lock size={16} /> Realizar corte y cerrar caja</Button> : <p className="text-sm flex items-center gap-2" style={{ color: COLORS.textMuted }}><Shield size={15} /> No tienes permiso para cerrar la caja. Solicita al dueño realizar el corte final.</p>}

      <Modal open={closeOpen} onClose={() => setCloseOpen(false)} title="Cerrar caja" footer={<><Button variant="ghost" onClick={() => setCloseOpen(false)}>Cancelar</Button><Button variant="red" onClick={doClose}>Guardar corte y cerrar</Button></>}>
        <div className="space-y-3">
          <div className="flex justify-between text-sm"><span style={{ color: COLORS.textMuted }}>Fondo inicial</span><strong>{money(cashRegister.openingAmount)}</strong></div>
          <div className="flex justify-between text-sm"><span style={{ color: COLORS.textMuted }}>Ventas cobradas en efectivo</span><strong>{money(cash)}</strong></div>
          <div className="flex justify-between text-sm"><span style={{ color: COLORS.textMuted }}>Ventas cobradas con tarjeta</span><strong>{money(card)}</strong></div>
          <div className="flex justify-between text-sm border-t pt-2" style={{ borderColor: COLORS.border }}><span className="font-semibold">Efectivo esperado</span><strong>{money(expectedCash)}</strong></div>
          <Input label="Efectivo contado en caja" type="number" value={counted} onChange={(event) => setCounted(event.target.value.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1"))} autoFocus />
          <div className="flex justify-between text-sm font-bold pt-1"><span>Diferencia</span><span style={{ color: difference === 0 ? COLORS.green : COLORS.red }}>{difference > 0 ? "+" : ""}{money(difference)}</span></div>
        </div>
      </Modal>
    </div>
  );
}
