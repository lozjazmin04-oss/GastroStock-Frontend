import React from "react";
import { X } from "lucide-react";
import { COLORS } from "../../utils/theme.js";

export function Card({ children, className = "", style = {}, ...rest }) {
  return (
    <div
      className={`bg-white rounded-2xl border ${className}`}
      style={{ borderColor: COLORS.border, boxShadow: "0 1px 2px rgba(19,42,70,0.04), 0 4px 16px rgba(19,42,70,0.04)", ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Badge({ tone = "neutral", children, className = "" }) {
  const tones = {
    neutral: { bg: "#EEF1F5", fg: COLORS.textMuted },
    green: { bg: COLORS.greenSoft, fg: COLORS.green },
    red: { bg: COLORS.redSoft, fg: COLORS.red },
    yellow: { bg: COLORS.yellowSoft, fg: "#8A6100" },
    navy: { bg: "#E8EEF5", fg: COLORS.navy },
  };
  const t = tones[tone];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${className}`} style={{ background: t.bg, color: t.fg }}>
      {children}
    </span>
  );
}

export function Button({ children, variant = "primary", size = "md", className = "", ...rest }) {
  const sizes = { sm: "text-xs px-3 py-1.5", md: "text-sm px-4 py-2.5", lg: "text-base px-5 py-3" };
  const variants = {
    primary: { background: COLORS.navy, color: "#fff" },
    green: { background: COLORS.green, color: "#fff" },
    red: { background: COLORS.red, color: "#fff" },
    outline: { background: "#fff", color: COLORS.navy, border: `1.5px solid ${COLORS.border}` },
    ghost: { background: "transparent", color: COLORS.textMuted },
  };
  return (
    <button
      className={`rounded-xl font-semibold transition active:scale-[0.97] hover:brightness-105 disabled:opacity-40 disabled:pointer-events-none inline-flex items-center justify-center gap-2 ${sizes[size]} ${className}`}
      style={variants[variant]}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Modal({ open, onClose, title, children, width = "max-w-lg", footer }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(13,31,54,0.45)" }}>
      <div className={`w-full ${width} bg-white rounded-2xl shadow-2xl flex flex-col max-h-[90vh]`}>
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: COLORS.border }}>
          <h3 className="font-bold text-lg" style={{ color: COLORS.text }}>{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto">{children}</div>
        {footer && (
          <div className="px-6 py-4 border-t flex items-center justify-end gap-3" style={{ borderColor: COLORS.border }}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, tone = "navy", sub }) {
  const tones = {
    navy: { bg: "#E8EEF5", fg: COLORS.navy },
    green: { bg: COLORS.greenSoft, fg: COLORS.green },
    red: { bg: COLORS.redSoft, fg: COLORS.red },
    yellow: { bg: COLORS.yellowSoft, fg: "#8A6100" },
  };
  const t = tones[tone];
  return (
    <Card className="p-5 flex items-start justify-between">
      <div>
        <p className="text-sm font-medium" style={{ color: COLORS.textMuted }}>{label}</p>
        <p className="text-2xl font-bold mt-1.5" style={{ color: COLORS.text }}>{value}</p>
        {sub && <p className="text-xs mt-1" style={{ color: COLORS.textMuted }}>{sub}</p>}
      </div>
      <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: t.bg }}>
        <Icon size={20} color={t.fg} />
      </div>
    </Card>
  );
}

export function Input({ label, className = "", ...rest }) {
  return (
    <label className="block">
      {label && <span className="block text-xs font-semibold mb-1.5" style={{ color: COLORS.textMuted }}>{label}</span>}
      <input
        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2 transition ${className}`}
        style={{ borderColor: COLORS.border }}
        {...rest}
      />
    </label>
  );
}
