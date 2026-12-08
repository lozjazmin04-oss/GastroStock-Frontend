import React from "react";
import {
  Home, UtensilsCrossed, ShoppingBag, Truck, Users, Boxes, ClipboardList,
  Calculator, Bot, Settings, History, ChevronRight,
} from "lucide-react";
import { useApp } from "../../context/AppContext.jsx";
import { NAV_ITEMS } from "../../data/users.js";

const ICONS = {
  Home, UtensilsCrossed, ShoppingBag, Truck, Users, Boxes, ClipboardList,
  Calculator, Bot, Settings, History,
};

export default function Sidebar({ page, setPage, config }) {
  const { currentUser } = useApp();
  const items = NAV_ITEMS.filter((n) => n.roles.includes(currentUser.role));

  return (
    <aside className="w-64 shrink-0 h-full flex flex-col py-5 px-3.5" style={{ background: config.sidebar }}>
      <div className="flex items-center gap-2.5 px-2.5 pb-5 mb-2 border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
        <div className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden" style={{ background: config.button, color: "#fff" }}>
          {config.logoImage ? <img src={config.logoImage} alt="Logotipo" className="w-full h-full object-cover" /> : config.logoInitial}
        </div>
        <div className="min-w-0">
          <p className="text-white font-bold text-sm leading-tight truncate">{config.name}</p>
          <p className="text-[11px] leading-tight" style={{ color: "rgba(255,255,255,0.5)" }}>Sistema POS</p>
        </div>
      </div>
      <nav className="flex-1 flex flex-col gap-1 overflow-y-auto">
        {items.map((item) => {
          const Icon = ICONS[item.icon];
          const active = page === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition text-left"
              style={{ background: active ? "rgba(255,255,255,0.12)" : "transparent", color: active ? "#fff" : "rgba(255,255,255,0.62)" }}
            >
              <Icon size={17} className="shrink-0" />
              <span className="truncate">{item.label}</span>
              {active && <ChevronRight size={14} className="ml-auto opacity-70" />}
            </button>
          );
        })}
      </nav>
      <div className="pt-3 mt-2 border-t text-[11px] px-2.5" style={{ borderColor: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.35)" }}>
        GastroStock POS · v0.1 prototipo
      </div>
    </aside>
  );
}
