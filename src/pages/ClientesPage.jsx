import React, { useState } from "react";
import { Search, UserPlus, Phone, MapPinned, History, Edit3, Trash2, Pencil } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { Button, Card, Input, Modal } from "../components/ui/index.jsx";
import { COLORS } from "../utils/theme.js";
import { money, uid } from "../utils/helpers.js";

const EMPTY_CUSTOMER = { name: "", phone: "", email: "" };
const EMPTY_ADDRESS = { label: "", address: "" };
const validName = (value) => /^[\p{L}][\p{L}\s.'-]{1,59}$/u.test(String(value || "").trim());
const digitsOnly = (value) => String(value || "").replace(/\D/g, "");
const validAddress = (value) => {
  const text = String(value || "").trim();
  return text.length >= 12 && /[\p{L}]/u.test(text) && ( /\d/.test(text) || /\b(s\/?n|sin número|sin numero)\b/i.test(text) );
};

export default function ClientesPage() {
  const { customers, setCustomers, orders } = useApp();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY_CUSTOMER);
  const [addrForm, setAddrForm] = useState(EMPTY_ADDRESS);
  const [addrOpen, setAddrOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [error, setError] = useState("");

  const freshSelected = selected ? customers.find((customer) => customer.id === selected.id) || null : null;
  const filtered = customers.filter((customer) => customer.phone.includes(query) || customer.name.toLowerCase().includes(query.toLowerCase()));
  const history = freshSelected ? orders.filter((order) => order.customerId === freshSelected.id) : [];

  const validateCustomer = () => {
    if (!validName(form.name)) return "El nombre solo debe contener letras, espacios, puntos o guiones (mínimo 2 caracteres).";
    if (digitsOnly(form.phone).length !== 10) return "El teléfono debe contener exactamente 10 dígitos.";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return "Escribe un correo electrónico válido.";
    const duplicate = customers.some((customer) => customer.id !== form.id && digitsOnly(customer.phone) === digitsOnly(form.phone));
    if (duplicate) return "Ya existe un cliente con ese número telefónico.";
    return "";
  };

  const openNew = () => { setForm(EMPTY_CUSTOMER); setError(""); setEditing("new"); };
  const openEditCustomer = () => { setForm({ id: freshSelected.id, name: freshSelected.name, phone: freshSelected.phone, email: freshSelected.email || "" }); setError(""); setEditing("edit"); };
  const saveCustomer = () => {
    const validation = validateCustomer();
    if (validation) { setError(validation); return; }
    const clean = { ...form, name: form.name.trim().replace(/\s+/g, " "), phone: digitsOnly(form.phone) };
    if (editing === "new") {
      const created = { id: uid("c"), ...clean, addresses: [], history: [] };
      setCustomers((previous) => [...previous, created]);
      setSelected(created);
    } else {
      setCustomers((previous) => previous.map((customer) => customer.id === form.id ? { ...customer, ...clean } : customer));
      setSelected((previous) => previous?.id === form.id ? { ...previous, ...clean } : previous);
    }
    setEditing(false); setError("");
  };
  const removeCustomer = (id) => {
    setCustomers((previous) => previous.filter((customer) => customer.id !== id));
    setSelected(null);
  };

  const validateAddress = () => {
    if (!String(addrForm.label || "").trim()) return "Escribe una etiqueta para la dirección (Casa, Trabajo, etc.).";
    if (!validAddress(addrForm.address)) return "Escribe una dirección completa: mínimo 12 caracteres e incluye calle, número y referencias.";
    return "";
  };
  const openNewAddress = () => { setAddrForm(EMPTY_ADDRESS); setError(""); setEditingAddress(null); setAddrOpen(true); };
  const openEditAddress = (address) => { setAddrForm({ label: address.label, address: address.address }); setError(""); setEditingAddress(address.id); setAddrOpen(true); };
  const saveAddress = () => {
    const validation = validateAddress();
    if (validation) { setError(validation); return; }
    const updatedAddress = { id: editingAddress || uid("a"), label: addrForm.label.trim(), address: addrForm.address.trim().replace(/\s+/g, " ") };
    const update = (customer) => ({ ...customer, addresses: editingAddress ? customer.addresses.map((address) => address.id === editingAddress ? updatedAddress : address) : [...(customer.addresses || []), updatedAddress] });
    setCustomers((previous) => previous.map((customer) => customer.id === freshSelected.id ? update(customer) : customer));
    setSelected((previous) => previous?.id === freshSelected.id ? update(previous) : previous);
    setAddrOpen(false); setError("");
  };
  const removeAddress = (addressId) => {
    const update = (customer) => ({ ...customer, addresses: customer.addresses.filter((address) => address.id !== addressId) });
    setCustomers((previous) => previous.map((customer) => customer.id === freshSelected.id ? update(customer) : customer));
    setSelected((previous) => previous?.id === freshSelected.id ? update(previous) : previous);
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3"><div><h1 className="text-2xl font-bold" style={{ color: COLORS.text }}>Clientes</h1><p className="text-sm" style={{ color: COLORS.textMuted }}>Busca, crea y administra los datos y domicilios de tus clientes.</p></div><Button variant="green" onClick={openNew}><UserPlus size={16} /> Nuevo cliente</Button></div>
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="p-5 lg:col-span-1"><div className="relative mb-3"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: COLORS.textMuted }} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por teléfono o nombre..." className="w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm outline-none" style={{ borderColor: COLORS.border }} /></div><div className="space-y-1.5 max-h-[520px] overflow-y-auto">{filtered.map((customer) => <button key={customer.id} onClick={() => setSelected(customer)} className="w-full text-left p-3 rounded-xl flex items-center gap-3" style={{ background: freshSelected?.id === customer.id ? COLORS.bg : "transparent" }}><div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0" style={{ background: COLORS.navy }}>{customer.name[0]}</div><div className="min-w-0"><p className="text-sm font-semibold truncate">{customer.name}</p><p className="text-xs" style={{ color: COLORS.textMuted }}>{customer.phone}</p></div></button>)}</div></Card>
        <Card className="p-5 lg:col-span-2">{!freshSelected ? <p className="text-sm py-16 text-center" style={{ color: COLORS.textMuted }}>Selecciona un cliente para ver sus detalles.</p> : <div className="space-y-5">
          <div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold" style={{ background: COLORS.navy }}>{freshSelected.name[0]}</div><div><p className="font-bold" style={{ color: COLORS.text }}>{freshSelected.name}</p><p className="text-xs flex items-center gap-1" style={{ color: COLORS.textMuted }}><Phone size={12} />{freshSelected.phone}</p>{freshSelected.email && <p className="text-xs" style={{ color: COLORS.textMuted }}>{freshSelected.email}</p>}</div></div><div className="flex gap-2"><Button size="sm" variant="outline" onClick={openEditCustomer}><Edit3 size={13} /> Editar datos</Button><Button size="sm" variant="outline" onClick={() => removeCustomer(freshSelected.id)} aria-label="Eliminar cliente"><Trash2 size={13} color={COLORS.red} /></Button></div></div>
          <div><div className="flex items-center justify-between mb-2"><p className="text-xs font-bold flex items-center gap-1.5" style={{ color: COLORS.textMuted }}><MapPinned size={13} /> DIRECCIONES</p><button onClick={openNewAddress} className="text-xs font-semibold" style={{ color: COLORS.navy }}>+ Agregar dirección</button></div>{(freshSelected.addresses || []).length === 0 ? <p className="text-xs" style={{ color: COLORS.textMuted }}>Sin direcciones guardadas.</p> : <div className="grid sm:grid-cols-2 gap-2">{freshSelected.addresses.map((address) => <div key={address.id} className="p-3 rounded-xl border text-xs" style={{ borderColor: COLORS.border }}><div className="flex items-start justify-between gap-2"><p className="font-bold">{address.label}</p><div className="flex gap-2"><button aria-label={`Editar dirección ${address.label}`} onClick={() => openEditAddress(address)} style={{ color: COLORS.navy }}><Pencil size={13} /></button><button aria-label={`Eliminar dirección ${address.label}`} onClick={() => removeAddress(address.id)} style={{ color: COLORS.red }}><Trash2 size={13} /></button></div></div><p className="mt-1" style={{ color: COLORS.textMuted }}>{address.address}</p></div>)}</div>}</div>
          <div><p className="text-xs font-bold flex items-center gap-1.5 mb-2" style={{ color: COLORS.textMuted }}><History size={13} /> HISTORIAL DE PEDIDOS</p>{history.length === 0 ? <p className="text-xs" style={{ color: COLORS.textMuted }}>Este cliente aún no tiene pedidos registrados.</p> : <div className="space-y-2">{history.map((order) => <div key={order.id} className="flex justify-between p-3 rounded-xl" style={{ background: COLORS.bg }}><span className="text-xs font-medium">{order.label}</span><span className="text-xs font-bold">{money(order.total)}</span></div>)}</div>}</div>
        </div>}</Card>
      </div>
      <Modal open={!!editing} onClose={() => { setEditing(false); setError(""); }} title={editing === "new" ? "Nuevo cliente" : "Editar datos del cliente"} footer={<><Button variant="ghost" onClick={() => setEditing(false)}>Cancelar</Button><Button variant="primary" onClick={saveCustomer}>Guardar</Button></>}>
        <div className="space-y-3"><Input label="Nombre completo" value={form.name} maxLength={60} onChange={(event) => setForm({ ...form, name: event.target.value.replace(/[^\p{L}\s.'-]/gu, "") })} placeholder="Ej. María López" /><Input label="Teléfono (10 dígitos)" type="tel" inputMode="numeric" maxLength={10} value={form.phone} onChange={(event) => setForm({ ...form, phone: digitsOnly(event.target.value).slice(0, 10) })} placeholder="3121234567" /><Input label="Correo electrónico (opcional)" type="email" maxLength={100} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="correo@ejemplo.com" />{error && <p role="alert" className="text-sm" style={{ color: COLORS.red }}>{error}</p>}</div>
      </Modal>
      <Modal open={addrOpen} onClose={() => { setAddrOpen(false); setError(""); }} title={editingAddress ? "Editar dirección" : "Agregar dirección"} footer={<><Button variant="ghost" onClick={() => setAddrOpen(false)}>Cancelar</Button><Button variant="primary" onClick={saveAddress}>Guardar</Button></>}>
        <div className="space-y-3"><Input label="Etiqueta (Casa, Trabajo, etc.)" value={addrForm.label} maxLength={30} onChange={(event) => setAddrForm({ ...addrForm, label: event.target.value.replace(/[^\p{L}\s.'-]/gu, "") })} placeholder="Casa" /><label className="block"><span className="block text-xs font-semibold mb-1.5" style={{ color: COLORS.textMuted }}>Domicilio completo</span><textarea value={addrForm.address} onChange={(event) => setAddrForm({ ...addrForm, address: event.target.value.replace(/[^\p{L}\p{N}\s.,#°/-]/gu, "") })} maxLength={180} rows={3} placeholder="Calle, número, colonia, ciudad y referencias" className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none" style={{ borderColor: COLORS.border }} /></label><p className="text-xs" style={{ color: COLORS.textMuted }}>Debe incluir al menos 12 caracteres, letras y número exterior o interior.</p>{error && <p role="alert" className="text-sm" style={{ color: COLORS.red }}>{error}</p>}</div>
      </Modal>
    </div>
  );
}
