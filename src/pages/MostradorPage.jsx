import React from "react";
import { Plus } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { Button, Card, Badge } from "../components/ui/index.jsx";
import { COLORS } from "../utils/theme.js";
import { uid } from "../utils/helpers.js";

export default function MostradorPage({ openOrder }) {
  const { orders } = useApp();
  const active = orders.filter((o) => o.type === "mostrador" && o.status !== "pagado");

  const start = () => openOrder({
    id: uid("tk"), type: "mostrador", label: `Mostrador · ${new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}`,
    items: [], status: "abierto", createdAt: Date.now(),
  });

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: COLORS.text }}>Mostrador</h1>
          <p className="text-sm" style={{ color: COLORS.textMuted }}>Clientes que compran y consumen o recogen rápidamente, sin ocupar mesa.</p>
        </div>
        <Button variant="green" size="lg" onClick={start}><Plus size={18} /> Nuevo ticket de mostrador</Button>
      </div>
      <Card className="p-5">
        <h3 className="font-bold mb-4" style={{ color: COLORS.text }}>Tickets en mostrador</h3>
        {active.length === 0 ? (
          <p className="text-sm py-8 text-center" style={{ color: COLORS.textMuted }}>No hay tickets abiertos de mostrador.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {active.map((t) => (
              <button key={t.id} onClick={() => openOrder(t)} className="p-4 rounded-xl border text-left hover:shadow-md" style={{ borderColor: COLORS.border }}>
                <div className="flex justify-between items-start">
                  <p className="text-sm font-semibold" style={{ color: COLORS.text }}>{t.label}</p>
                  <Badge tone="yellow">Pendiente</Badge>
                </div>
                <p className="text-xs mt-1" style={{ color: COLORS.textMuted }}>{t.items.length} productos</p>
              </button>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
