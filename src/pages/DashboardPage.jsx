import React, { useState } from "react";
import {
  DollarSign, ClipboardList, UtensilsCrossed, Truck, AlertTriangle,
  ReceiptText, Banknote, CreditCard, Wallet, Calculator, Plus, Boxes,
} from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { Button, Card, Modal, StatCard, Input, Badge } from "../components/ui/index.jsx";
import { COLORS } from "../utils/theme.js";
import { money } from "../utils/helpers.js";

export default function DashboardPage({ setPage, openQuickOrder }) {
  const { orders, tables, inventory, cashRegister, currentUser, setCashRegister } = useApp();
  const [openCashModal, setOpenCashModal] = useState(false);
  const [amount, setAmount] = useState("");

  const todayKey = new Date().toLocaleDateString("en-CA");
  const paidToday = orders.filter((o) => o.status === "pagado" && new Date(o.closedAt || o.payment?.paidAt || o.createdAt).toLocaleDateString("en-CA") === todayKey);
  const getTotal = (order) => Number(order.total ?? (order.items || []).reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0)) || 0;
  const salesTotal = paidToday.reduce((sum, order) => sum + getTotal(order), 0);
  const cashTotal = paidToday.filter((o) => o.payment?.method === "efectivo").reduce((sum, order) => sum + getTotal(order), 0);
  const cardTotal = paidToday.filter((o) => o.payment?.method === "tarjeta").reduce((sum, order) => sum + getTotal(order), 0);
  const pendingTickets = orders.filter((o) => o.status === "pendiente");
  const occupiedTables = tables.filter((t) => t.status !== "libre").length;
  const takeawayActive = orders.filter((o) => o.type !== "mesa" && o.status !== "pagado").length;
  const lowStock = inventory.filter((i) => i.stock <= i.min);

  const openCaja = () => {
    setCashRegister({ open: true, openedBy: currentUser.name, openingAmount: Number(amount) || 0, openedAt: Date.now(), movements: [] });
    setOpenCashModal(false); setAmount("");
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: COLORS.text }}>Hola, {currentUser.name} 👋</h1>
          <p className="text-sm" style={{ color: COLORS.textMuted }}>Este es el resumen de hoy en tu restaurante.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {!cashRegister.open ? (
            <Button variant="green" onClick={() => setOpenCashModal(true)}><Wallet size={16} /> Abrir caja</Button>
          ) : (
            <Button variant="outline" onClick={() => setPage("corte")}><Calculator size={16} /> Corte de caja</Button>
          )}
          {["admin", "dueño"].includes(currentUser?.role) && <Button variant="outline" onClick={() => setPage("productos")}><Plus size={16} /> Agregar producto</Button>}
          <Button variant="outline" onClick={() => setPage("inventario")}><Boxes size={16} /> Agregar inventario</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        <StatCard icon={DollarSign} label="Ventas del día" value={money(salesTotal)} tone="green" sub={`${paidToday.length} tickets cobrados`} />
        <StatCard icon={ClipboardList} label="Pedidos activos" value={orders.filter((o) => o.status !== "pagado").length} tone="navy" />
        <StatCard icon={UtensilsCrossed} label="Mesas ocupadas" value={`${occupiedTables} / ${tables.length}`} tone={occupiedTables ? "yellow" : "navy"} />
        <StatCard icon={Truck} label="Pedidos para llevar" value={takeawayActive} tone="navy" />
        <StatCard icon={AlertTriangle} label="Inventario bajo" value={lowStock.length} tone={lowStock.length ? "red" : "green"} sub={lowStock.length ? lowStock.slice(0, 2).map((i) => i.name).join(", ") : "Todo en orden"} />
        <StatCard icon={ReceiptText} label="Tickets pendientes" value={pendingTickets.length} tone="yellow" />
        <StatCard icon={Banknote} label="Efectivo" value={money(cashTotal)} tone="green" />
        <StatCard icon={CreditCard} label="Tarjeta" value={money(cardTotal)} tone="navy" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold" style={{ color: COLORS.text }}>Tickets pendientes de cobro</h3>
            <Badge tone="yellow">{pendingTickets.length}</Badge>
          </div>
          {pendingTickets.length === 0 ? (
            <p className="text-sm py-6 text-center" style={{ color: COLORS.textMuted }}>No hay tickets pendientes en este momento.</p>
          ) : (
            <div className="space-y-2">
              {pendingTickets.slice(0, 6).map((t) => (
                <div key={t.id} className="flex items-center justify-between px-3.5 py-2.5 rounded-xl" style={{ background: COLORS.bg }}>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: COLORS.text }}>{t.label}</p>
                    <p className="text-xs" style={{ color: COLORS.textMuted }}>{t.items.length} productos</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold" style={{ color: COLORS.text }}>{money(t.total)}</span>
                    <Button size="sm" variant="outline" onClick={() => openQuickOrder(t)}>Ver</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card className="p-5">
          <h3 className="font-bold mb-4" style={{ color: COLORS.text }}>Estado de caja</h3>
          {cashRegister.open ? (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span style={{ color: COLORS.textMuted }}>Abierta por</span><span className="font-semibold">{cashRegister.openedBy}</span></div>
              <div className="flex justify-between"><span style={{ color: COLORS.textMuted }}>Fondo inicial</span><span className="font-semibold">{money(cashRegister.openingAmount)}</span></div>
              <div className="flex justify-between"><span style={{ color: COLORS.textMuted }}>Movimientos</span><span className="font-semibold">{cashRegister.movements.length}</span></div>
            </div>
          ) : (
            <p className="text-sm" style={{ color: COLORS.textMuted }}>La caja está cerrada. Ábrela para comenzar a registrar ventas.</p>
          )}
        </Card>
      </div>

      <Modal open={openCashModal} onClose={() => setOpenCashModal(false)} title="Abrir caja" footer={<><Button variant="ghost" onClick={() => setOpenCashModal(false)}>Cancelar</Button><Button variant="green" onClick={openCaja}>Abrir caja</Button></>}>
        <Input label="Fondo inicial de caja" type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1"))} autoFocus />
      </Modal>
    </div>
  );
}
