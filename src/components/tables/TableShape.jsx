import React from "react";
import { COLORS } from "../../utils/theme.js";

// Representa una mesa cuadrada con 4 sillas (siluetas simples) y su estado:
// libre (blanco), ocupada (rojo), cuenta (amarillo - pendiente de cobro/cierre).
export default function TableShape({ table, onClick, editMode, onDragStart }) {
  const colors = {
    libre: { bg: "#fff", border: COLORS.border, text: COLORS.text, dot: "#B9C2D0" },
    ocupada: { bg: COLORS.redSoft, border: COLORS.red, text: COLORS.red, dot: COLORS.red },
    cuenta: { bg: COLORS.yellowSoft, border: COLORS.yellow, text: "#8A6100", dot: COLORS.yellow },
  };
  const c = colors[table.status] || colors.libre;
  const statusLabel = table.status === "ocupada" ? "Ocupada" : table.status === "cuenta" ? "Por cobrar" : "Disponible";

  return (
    <div
      onMouseDown={editMode ? (e) => onDragStart(e, table.id) : undefined}
      onClick={!editMode ? onClick : undefined}
      className="absolute flex flex-col items-center select-none"
      style={{ left: `${table.x}%`, top: `${table.y}%`, cursor: editMode ? "grab" : "pointer" }}
    >
      <div className="flex gap-3 mb-1">
        <div className="w-3.5 h-2 rounded-t-full bg-gray-300" />
        <div className="w-3.5 h-2 rounded-t-full bg-gray-300" />
      </div>
      <div className="flex items-center gap-1">
        <div className="w-2 h-3.5 rounded-l-full bg-gray-300" />
        <div className="w-20 h-20 rounded-xl border-2 flex flex-col items-center justify-center font-bold shadow-sm transition" style={{ background: c.bg, borderColor: c.border, color: c.text }}>
          <span className="text-sm">{table.name}</span>
          <span className="w-1.5 h-1.5 rounded-full mt-1" style={{ background: c.dot }} />
          <span className="text-[9px] font-bold mt-1 leading-none" style={{ color: c.text }}>{statusLabel}</span>
        </div>
        <div className="w-2 h-3.5 rounded-r-full bg-gray-300" />
      </div>
      <div className="flex gap-3 mt-1">
        <div className="w-3.5 h-2 rounded-b-full bg-gray-300" />
        <div className="w-3.5 h-2 rounded-b-full bg-gray-300" />
      </div>
    </div>
  );
}
