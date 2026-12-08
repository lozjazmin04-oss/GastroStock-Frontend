import React, { useState } from "react";
import { useApp } from "./context/AppContext.jsx";
import Sidebar from "./components/layout/Sidebar.jsx";
import Topbar from "./components/layout/Topbar.jsx";
import OrderPanel from "./components/orders/OrderPanel.jsx";
import PaymentModal from "./components/orders/PaymentModal.jsx";

import DashboardPage from "./pages/DashboardPage.jsx";
import TablesPage from "./pages/TablesPage.jsx";
import MostradorPage from "./pages/MostradorPage.jsx";
import PedidosPage from "./pages/PedidosPage.jsx";
import ClientesPage from "./pages/ClientesPage.jsx";
import InventoryPage from "./pages/InventoryPage.jsx";
import ProductosRecetasPage from "./pages/ProductosRecetasPage.jsx";
import CorteCajaPage from "./pages/CorteCajaPage.jsx";
import AgenteIAPage from "./pages/AgenteIAPage.jsx";
import ConfiguracionPage from "./pages/ConfiguracionPage.jsx";
import HistorialPage from "./pages/HistorialPage.jsx";

import { uid } from "./utils/helpers.js";

/**
 * Shell es el layout autenticado: sidebar + topbar + área de contenido.
 * El "router" es deliberadamente simple (estado local `page`) porque esta
 * etapa es un prototipo frontend. Se puede reemplazar por react-router
 * más adelante sin tocar las páginas individuales.
 */
export default function Shell() {
  const { tables, setTables, orders, setOrders, restaurantConfig, closeTicket } = useApp();
  const [page, setPage] = useState("inicio");
  const [activeTicket, setActiveTicket] = useState(null);
  const [paymentTicket, setPaymentTicket] = useState(null);

  const openOrder = (ticket) => {
    setOrders((prev) => (prev.some((o) => o.id === ticket.id) ? prev : [...prev, ticket]));
    setActiveTicket(ticket);
  };

  const openTableOrder = (table) => {
    if (table.status === "libre") {
      setTables((prev) => prev.map((t) => (t.id === table.id ? { ...t, status: "ocupada" } : t)));
    }
    const existing = orders.find((o) => o.tableId === table.id && o.status !== "pagado");
    if (existing) { setActiveTicket(existing); return; }
    const nt = { id: uid("tk"), type: "mesa", tableId: table.id, label: table.name, items: [], status: "abierto", createdAt: Date.now() };
    setOrders((prev) => [...prev, nt]);
    setActiveTicket(nt);
  };

  const setTicket = (updater) => {
    setActiveTicket((t) => {
      const next = typeof updater === "function" ? updater(t) : updater;
      setOrders((prev) => prev.map((o) => (o.id === next.id ? next : o)));
      return next;
    });
  };

  const handleClosePanel = (mode, savedTicket) => {
    const ticket = savedTicket || activeTicket;
    if (mode === "saved" && ticket?.tableId) {
      setTables((prev) => prev.map((t) => (t.id === ticket.tableId ? { ...t, status: "cuenta" } : t)));
    }
    setActiveTicket(null);
  };

  const handleCharge = (ticket) => setPaymentTicket(ticket);
  const handleConfirmPayment = (payment) => {
    const result = closeTicket(paymentTicket, payment);
    if (!result?.ok) {
      window.alert(result?.message || "No fue posible completar el cobro.");
      return;
    }
    setPaymentTicket(null);
    setActiveTicket(null);
  };

  const pages = {
    inicio: <DashboardPage setPage={setPage} openQuickOrder={openOrder} />,
    mesas: <TablesPage openTableOrder={openTableOrder} />,
    mostrador: <MostradorPage openOrder={openOrder} />,
    pedidos: <PedidosPage openOrder={openOrder} />,
    clientes: <ClientesPage />,
    inventario: <InventoryPage />,
    productos: <ProductosRecetasPage />,
    corte: <CorteCajaPage />,
    ia: <AgenteIAPage />,
    config: <ConfiguracionPage />,
    historial: <HistorialPage />,
  };

  return (
    <div className="h-screen w-full flex" style={{ background: restaurantConfig.background }}>
      <Sidebar page={page} setPage={setPage} config={restaurantConfig} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 overflow-y-auto">{pages[page]}</main>
      </div>

      {activeTicket && (
        <OrderPanel
          ticket={activeTicket}
          setTicket={setTicket}
          onClose={handleClosePanel}
          onCharge={handleCharge}
          context={activeTicket.type === "mesa" ? "Pedido de mesa" : activeTicket.type === "mostrador" ? "Venta de mostrador" : "Pedido para llevar"}
          backLabel={activeTicket.type === "mesa" ? "Volver a Mesas" : activeTicket.type === "mostrador" ? "Volver a Mostrador" : "Volver a Pedidos"}
        />
      )}
      {paymentTicket && <PaymentModal ticket={paymentTicket} onClose={() => setPaymentTicket(null)} onConfirm={handleConfirmPayment} />}
    </div>
  );
}
