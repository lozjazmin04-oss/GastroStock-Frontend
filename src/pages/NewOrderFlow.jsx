import React, { useState } from "react";
import { Search, UserPlus, ChevronRight, PackageSearch, ShoppingCart, Bike, MapPin } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { Button, Input, Modal } from "../components/ui/index.jsx";
import { COLORS } from "../utils/theme.js";
import { uid } from "../utils/helpers.js";

export default function NewOrderFlow({ onClose, onCreated }) {
  const { customers, setCustomers } = useApp();
  const [step, setStep] = useState(1);
  const [query, setQuery] = useState("");
  const [customer, setCustomer] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [formError, setFormError] = useState("");
  const [orderMode, setOrderMode] = useState("recoger");
  const [addressId, setAddressId] = useState(null);

  const results = customers.filter((c) => c.phone.includes(query) || c.name.toLowerCase().includes(query.toLowerCase()));

  const createCustomer = () => {
    const name = form.name.trim().replace(/\s+/g, " ");
    const phone = form.phone.replace(/\D/g, "");
    if (!/^[\p{L}][\p{L}\s.'-]{1,59}$/u.test(name)) { setFormError("Escribe un nombre válido, solo con letras."); return; }
    if (phone.length !== 10) { setFormError("El teléfono debe contener exactamente 10 dígitos."); return; }
    if (customers.some((customer) => customer.phone.replace(/\D/g, "") === phone)) { setFormError("Ya existe un cliente con ese teléfono."); return; }
    const nc = { id: uid("c"), name, phone, addresses: [], history: [] };
    setCustomers((prev) => [...prev, nc]);
    setCustomer(nc);
    setCreating(false);
    setFormError("");
    setStep(2);
  };

  const finish = () => {
    const address = customer.addresses.find((a) => a.id === addressId);
    onCreated({
      id: uid("tk"),
      type: orderMode === "domicilio" ? "domicilio" : orderMode === "llevar" ? "llevar" : "recoger",
      label: `${orderMode === "domicilio" ? "Domicilio" : orderMode === "llevar" ? "Para llevar" : "Recoger"} · ${customer.name}`,
      customerId: customer.id,
      customerName: customer.name,
      address: address?.address,
      items: [], status: "abierto", createdAt: Date.now(),
    });
  };

  return (
    <Modal open onClose={onClose} title="Nuevo pedido" width="max-w-lg">
      {step === 1 && (
        <div className="space-y-4">
          {!creating ? (
            <>
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: COLORS.textMuted }} />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por teléfono o nombre..." className="w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm outline-none" style={{ borderColor: COLORS.border }} autoFocus />
              </div>
              <div className="max-h-60 overflow-y-auto space-y-2">
                {results.map((c) => (
                  <button key={c.id} onClick={() => { setCustomer(c); setStep(2); }} className="w-full text-left p-3 rounded-xl border hover:bg-gray-50 flex items-center justify-between" style={{ borderColor: COLORS.border }}>
                    <div>
                      <p className="text-sm font-semibold">{c.name}</p>
                      <p className="text-xs" style={{ color: COLORS.textMuted }}>{c.phone}</p>
                    </div>
                    <ChevronRight size={16} style={{ color: COLORS.textMuted }} />
                  </button>
                ))}
                {query && results.length === 0 && <p className="text-sm text-center py-4" style={{ color: COLORS.textMuted }}>Sin resultados para "{query}".</p>}
              </div>
              <Button variant="outline" className="w-full" onClick={() => setCreating(true)}><UserPlus size={15} /> Registrar nuevo cliente</Button>
            </>
          ) : (
            <div className="space-y-3">
              <Input label="Nombre del cliente" value={form.name} maxLength={60} onChange={(e) => { setForm({ ...form, name: e.target.value.replace(/[^\p{L}\s.'-]/gu, "") }); setFormError(""); }} autoFocus />
              <Input label="Número de teléfono (10 dígitos)" type="tel" inputMode="numeric" maxLength={10} value={form.phone} onChange={(e) => { setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) }); setFormError(""); }} />
              {formError && <p role="alert" className="text-sm" style={{ color: COLORS.red }}>{formError}</p>}
              <div className="flex gap-2 pt-1">
                <Button variant="ghost" onClick={() => { setCreating(false); setFormError(""); }}>Volver</Button>
                <Button variant="primary" className="flex-1" onClick={createCustomer}>Guardar y continuar</Button>
              </div>
            </div>
          )}
        </div>
      )}
      {step === 2 && customer && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl flex items-center gap-3" style={{ background: COLORS.bg }}>
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ background: COLORS.navy }}>{customer.name[0]}</div>
            <div>
              <p className="text-sm font-semibold">{customer.name}</p>
              <p className="text-xs" style={{ color: COLORS.textMuted }}>{customer.phone}</p>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold mb-2" style={{ color: COLORS.textMuted }}>TIPO DE PEDIDO</p>
            <div className="grid grid-cols-3 gap-2">
              {[{ id: "recoger", label: "Recoger", icon: PackageSearch }, { id: "llevar", label: "Para llevar", icon: ShoppingCart }, { id: "domicilio", label: "Domicilio", icon: Bike }].map((o) => (
                <button key={o.id} onClick={() => setOrderMode(o.id)} className="flex flex-col items-center gap-1.5 py-3 rounded-xl border text-xs font-semibold" style={{ borderColor: orderMode === o.id ? COLORS.navy : COLORS.border, background: orderMode === o.id ? "#E8EEF5" : "#fff", color: orderMode === o.id ? COLORS.navy : COLORS.text }}>
                  <o.icon size={17} /> {o.label}
                </button>
              ))}
            </div>
          </div>
          {orderMode === "domicilio" && (
            <div>
              <p className="text-xs font-semibold mb-2" style={{ color: COLORS.textMuted }}>DIRECCIÓN DE ENTREGA</p>
              {customer.addresses.length === 0 ? (
                <p className="text-xs" style={{ color: COLORS.textMuted }}>Este cliente no tiene direcciones guardadas. Agrégalas desde el módulo de Clientes.</p>
              ) : (
                <div className="space-y-2">
                  {customer.addresses.map((a) => (
                    <button key={a.id} onClick={() => setAddressId(a.id)} className="w-full text-left p-3 rounded-xl border flex items-center gap-2.5" style={{ borderColor: addressId === a.id ? COLORS.navy : COLORS.border }}>
                      <MapPin size={15} style={{ color: COLORS.textMuted }} />
                      <div><p className="text-xs font-bold">{a.label}</p><p className="text-xs" style={{ color: COLORS.textMuted }}>{a.address}</p></div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          <div className="flex gap-2 pt-1">
            <Button variant="ghost" onClick={() => setStep(1)}>Volver</Button>
            <Button variant="green" className="flex-1" disabled={orderMode === "domicilio" && !addressId} onClick={finish}>Continuar a la orden</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
