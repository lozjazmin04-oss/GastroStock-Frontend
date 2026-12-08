import React, { useEffect, useState } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { useApp } from "../../context/AppContext.jsx";
import { Badge } from "../ui/index.jsx";
import { COLORS } from "../../utils/theme.js";

export default function Topbar() {
  const { currentUser, setCurrentUser, cashRegister } = useApp();
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="h-16 shrink-0 flex items-center justify-between px-6 border-b bg-white" style={{ borderColor: COLORS.border }}>
      <div className="flex items-center gap-3">
        <div className="hidden md:block text-xs text-right" style={{ color: COLORS.textMuted }}>
          <p className="font-semibold">{now.toLocaleDateString("es-MX", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}</p>
          <p>{now.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</p>
        </div>
        <Badge tone={cashRegister.open ? "green" : "red"}>
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: cashRegister.open ? COLORS.green : COLORS.red }} />
          Caja {cashRegister.open ? "abierta" : "cerrada"}
        </Badge>
      </div>
      <div className="relative">
        <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2.5 pl-2 pr-1 py-1 rounded-xl hover:bg-gray-50">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold leading-tight" style={{ color: COLORS.text }}>{currentUser.name}</p>
            <p className="text-[11px] leading-tight capitalize" style={{ color: COLORS.textMuted }}>{currentUser.role === "admin" ? "Administrador" : currentUser.role === "dueño" ? "Dueño del negocio" : "Trabajador"}</p>
          </div>
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ background: currentUser.avatarColor }}>
            {currentUser.name[0]}
          </div>
          <ChevronDown size={15} style={{ color: COLORS.textMuted }} />
        </button>
        {open && (
          <div className="absolute right-0 top-14 w-52 bg-white rounded-xl border shadow-lg py-1.5 z-30" style={{ borderColor: COLORS.border }}>
            <button
              onClick={() => setCurrentUser(null)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium hover:bg-gray-50 text-left"
              style={{ color: COLORS.red }}
            >
              <LogOut size={16} /> Cerrar sesión
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
