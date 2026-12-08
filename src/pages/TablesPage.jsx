import React, { useEffect, useRef, useState } from "react";
import { Move, PlusCircle, Trash2, Store } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { Button, Card, Badge } from "../components/ui/index.jsx";
import TableShape from "../components/tables/TableShape.jsx";
import { COLORS } from "../utils/theme.js";
import { uid } from "../utils/helpers.js";

export default function TablesPage({ openTableOrder }) {
  const { tables, setTables, currentUser } = useApp();
  const [editMode, setEditMode] = useState(false);
  const containerRef = useRef(null);
  const dragRef = useRef(null);
  const isOwner = ["admin", "dueño"].includes(currentUser?.role);

  const onDragStart = (e, id) => { dragRef.current = id; };

  useEffect(() => {
    const onMove = (e) => {
      if (!dragRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = Math.min(92, Math.max(2, ((e.clientX - rect.left) / rect.width) * 100));
      const y = Math.min(78, Math.max(4, ((e.clientY - rect.top) / rect.height) * 100));
      setTables((prev) => prev.map((t) => (t.id === dragRef.current ? { ...t, x, y } : t)));
    };
    const onUp = () => { dragRef.current = null; };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [setTables]);

  const addTable = () => {
    const n = tables.length + 1;
    setTables((prev) => [...prev, { id: uid("t"), name: `Mesa ${n}`, seats: 4, x: 45, y: 45, status: "libre", zone: "Fondo" }]);
  };
  const removeLast = () => setTables((prev) => prev.slice(0, -1));

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: COLORS.text }}>Mesas</h1>
          <p className="text-sm" style={{ color: COLORS.textMuted }}>Acomodo del restaurante · {tables.length} mesas</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 text-xs font-medium">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full border" style={{ borderColor: COLORS.border }} />Disponible</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS.red }} />Ocupada</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS.yellow }} />Por cobrar</span>
          </div>
          {isOwner && (
            <div className="flex gap-2">
              <Button variant={editMode ? "primary" : "outline"} size="sm" onClick={() => setEditMode((e) => !e)}><Move size={14} /> {editMode ? "Salir de edición" : "Editar acomodo"}</Button>
              {editMode && (
                <>
                  <Button variant="outline" size="sm" onClick={addTable}><PlusCircle size={14} /> Agregar mesa</Button>
                  <Button variant="outline" size="sm" onClick={removeLast}><Trash2 size={14} /> Quitar última</Button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="px-5 py-3 border-b flex items-center gap-2 text-xs font-semibold" style={{ borderColor: COLORS.border, color: COLORS.textMuted }}>
          <Store size={14} /> Salón del restaurante {editMode && <Badge tone="navy">Modo edición — arrastra las mesas</Badge>}
        </div>
        <div
          ref={containerRef}
          className="relative h-[460px]"
          style={{ background: "repeating-linear-gradient(0deg, #FAFBFD, #FAFBFD 24px, #F3F5F9 25px), repeating-linear-gradient(90deg, transparent, transparent 24px, #F3F5F9 25px)" }}
        >
          <div className="absolute top-3 left-4 text-[10px] font-bold tracking-wider" style={{ color: COLORS.textMuted }}>ENTRADA</div>
          <div className="absolute bottom-3 left-4 text-[10px] font-bold tracking-wider" style={{ color: COLORS.textMuted }}>ZONA FRENTE</div>
          <div className="absolute top-3 right-4 text-[10px] font-bold tracking-wider" style={{ color: COLORS.textMuted }}>ZONA FONDO / COCINA →</div>
          {tables.map((t) => (
            <TableShape key={t.id} table={t} editMode={editMode && isOwner} onDragStart={onDragStart} onClick={() => openTableOrder(t)} />
          ))}
        </div>
      </Card>
      {!isOwner && <p className="text-xs" style={{ color: COLORS.textMuted }}>Solo el dueño o administrador puede modificar el acomodo del restaurante. Selecciona una mesa para tomar un pedido.</p>}
    </div>
  );
}
