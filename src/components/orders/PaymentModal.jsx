import React, { useState } from "react";
import { Banknote, CreditCard, Check } from "lucide-react";
import { Button, Modal } from "../ui/index.jsx";
import { COLORS } from "../../utils/theme.js";
import { money, cashSuggestions } from "../../utils/helpers.js";

export default function PaymentModal({ ticket, onClose, onConfirm }) {
  const [method, setMethod] = useState("efectivo");
  const [received, setReceived] = useState("");
  const total = ticket.total;
  const receivedNum = Number(received) || 0;
  const change = Math.max(0, receivedNum - total);
  const suggestions = cashSuggestions(total);

  const press = (d) => setReceived((r) => (r === "0" ? d : r + d));
  const clear = () => setReceived("");
  const backspace = () => setReceived((r) => r.slice(0, -1));
  const canConfirm = method === "tarjeta" || receivedNum >= total;

  return (
    <Modal
      open
      onClose={onClose}
      title={`Cobrar · ${ticket.label}`}
      width="max-w-md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button variant="green" disabled={!canConfirm} onClick={() => onConfirm({ method, received: method === "efectivo" ? receivedNum : total, change: method === "efectivo" ? change : 0 })}>
            <Check size={16} /> Confirmar cobro
          </Button>
        </>
      }
    >
      <div className="text-center mb-5">
        <p className="text-xs font-semibold" style={{ color: COLORS.textMuted }}>TOTAL A PAGAR</p>
        <p className="text-4xl font-bold mt-1" style={{ color: COLORS.text }}>{money(total)}</p>
      </div>
      <div className="grid grid-cols-2 gap-2 mb-4">
        <button onClick={() => setMethod("efectivo")} className="flex items-center justify-center gap-2 py-3 rounded-xl border font-semibold text-sm" style={{ borderColor: method === "efectivo" ? COLORS.green : COLORS.border, background: method === "efectivo" ? COLORS.greenSoft : "#fff", color: method === "efectivo" ? COLORS.green : COLORS.text }}>
          <Banknote size={16} /> Efectivo
        </button>
        <button onClick={() => setMethod("tarjeta")} className="flex items-center justify-center gap-2 py-3 rounded-xl border font-semibold text-sm" style={{ borderColor: method === "tarjeta" ? COLORS.navy : COLORS.border, background: method === "tarjeta" ? "#E8EEF5" : "#fff", color: method === "tarjeta" ? COLORS.navy : COLORS.text }}>
          <CreditCard size={16} /> Tarjeta
        </button>
      </div>

      {method === "efectivo" ? (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold mb-2" style={{ color: COLORS.textMuted }}>SUGERENCIAS RÁPIDAS</p>
            <div className="grid grid-cols-3 gap-2">
              {suggestions.map((s) => (
                <button key={s} onClick={() => setReceived(String(s))} className="py-2.5 rounded-xl border font-bold text-sm" style={{ borderColor: COLORS.border }}>{money(s)}</button>
              ))}
            </div>
          </div>
          <div className="text-center py-2 rounded-xl" style={{ background: COLORS.bg }}>
            <p className="text-xs" style={{ color: COLORS.textMuted }}>Recibido</p>
            <p className="text-2xl font-bold" style={{ color: COLORS.text }}>{received ? money(receivedNum) : "$0.00"}</p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((n) => (
              <button key={n} onClick={() => press(n)} className="py-3 rounded-xl border font-bold text-lg hover:bg-gray-50" style={{ borderColor: COLORS.border }}>{n}</button>
            ))}
            <button onClick={clear} className="py-3 rounded-xl border font-semibold text-xs hover:bg-gray-50" style={{ borderColor: COLORS.border, color: COLORS.red }}>Borrar</button>
            <button onClick={() => press("0")} className="py-3 rounded-xl border font-bold text-lg hover:bg-gray-50" style={{ borderColor: COLORS.border }}>0</button>
            <button onClick={backspace} className="py-3 rounded-xl border font-semibold text-xs hover:bg-gray-50" style={{ borderColor: COLORS.border }}>⌫</button>
          </div>
          {receivedNum > 0 && (
            <div className="flex justify-between px-1 text-sm font-bold pt-1">
              <span style={{ color: COLORS.textMuted }}>Cambio</span>
              <span style={{ color: COLORS.green }}>{money(change)}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="py-8 text-center rounded-xl" style={{ background: COLORS.bg }}>
          <CreditCard size={28} className="mx-auto mb-2" style={{ color: COLORS.navy }} />
          <p className="text-sm" style={{ color: COLORS.textMuted }}>Se registrará el pago completo por {money(total)} como pago con tarjeta.</p>
        </div>
      )}
    </Modal>
  );
}
