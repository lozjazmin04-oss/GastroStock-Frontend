import React, { useState } from "react";
import { Plus, PackageSearch, ShoppingCart, Bike } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { Button, Card, Badge } from "../components/ui/index.jsx";
import NewOrderFlow from "./NewOrderFlow.jsx";
import { COLORS } from "../utils/theme.js";

export default function PedidosPage({ openOrder }) {
  const { orders } = useApp();
  const [flowOpen, setFlowOpen] = useState(false);

  const groups = {
    recoger: orders.filter((o) => o.type === "recoger" && o.status !== "pagado"),
    llevar: orders.filter((o) => o.type === "llevar" && o.status !== "pagado"),
    domicilio: orders.filter((o) => o.type === "domicilio" && o.status !== "pagado"),
  };
  const labels = { recoger: ["Para recoger", PackageSearch], llevar: ["Para llevar", ShoppingCart], domicilio: ["Domicilio", Bike] };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: COLORS.text }}>Para llevar / Pedidos</h1>
          <p className="text-sm" style={{ color: COLORS.textMuted }}>Pedidos para recoger, llevar o entrega a domicilio.</p>
        </div>
        <Button variant="green" size="lg" onClick={() => setFlowOpen(true)}><Plus size={18} /> Nuevo pedido</Button>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {Object.entries(groups).map(([key, list]) => {
          const [label, Icon] = labels[key];
          return (
            <Card key={key} className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Icon size={17} style={{ color: COLORS.navy }} />
                <h3 className="font-bold" style={{ color: COLORS.text }}>{label}</h3>
                <Badge tone="navy" className="ml-auto">{list.length}</Badge>
              </div>
              {list.length === 0 ? (
                <p className="text-xs py-6 text-center" style={{ color: COLORS.textMuted }}>Sin pedidos activos.</p>
              ) : (
                <div className="space-y-2">
                  {list.map((o) => (
                    <button key={o.id} onClick={() => openOrder(o)} className="w-full text-left p-3 rounded-xl border hover:bg-gray-50" style={{ borderColor: COLORS.border }}>
                      <p className="text-sm font-semibold">{o.customerName}</p>
                      <p className="text-xs" style={{ color: COLORS.textMuted }}>{o.items.length} productos {o.address ? `· ${o.address}` : ""}</p>
                    </button>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>
      {flowOpen && <NewOrderFlow onClose={() => setFlowOpen(false)} onCreated={(t) => { setFlowOpen(false); openOrder(t); }} />}
    </div>
  );
}
