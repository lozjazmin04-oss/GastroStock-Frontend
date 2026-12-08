import React, { useEffect, useState } from "react";
import { Search, Plus, AlertTriangle, Minus, Pencil, Save } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { Button, Card, Badge, Input, Modal } from "../components/ui/index.jsx";
import { INVENTORY_GROUPS, INVENTORY_UNITS } from "../data/inventory.js";
import { COLORS } from "../utils/theme.js";
import { uid } from "../utils/helpers.js";

const EMPTY_FORM = { name: "", unit: "g", stock: "", min: "", group: "Materia prima" };
const cleanName = (value) => String(value || "").trim().replace(/\s+/g, " ");

export default function InventoryPage() {
  const { inventory, setInventory } = useApp();
  const [query, setQuery] = useState("");
  const [apiStatus, setApiStatus] = useState("loading");
  const [apiInventoryCount, setApiInventoryCount] = useState(0);
  const [addOpen, setAddOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`${import.meta.env.VITE_API_URL || ""}/api/inventario`)
      .then((response) => { if (!response.ok) throw new Error("No se pudo consultar la API"); return response.json(); })
      .then((data) => { if (active) { setApiInventoryCount(Array.isArray(data) ? data.length : 0); setApiStatus("connected"); } })
      .catch(() => { if (active) setApiStatus("offline"); });
    return () => { active = false; };
  }, []);

  const filtered = inventory.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
  const lowCount = inventory.filter((item) => Number(item.stock) <= Number(item.min)).length;

  const validate = (draft, isEdit = false) => {
    if (!cleanName(draft.name)) return "Escribe el nombre del insumo.";
    if (inventory.some((item) => item.id !== (isEdit ? editItem?.id : null) && item.name.toLowerCase() === cleanName(draft.name).toLowerCase())) return "Ya existe un insumo con ese nombre.";
    if (!Number.isFinite(Number(draft.stock)) || draft.stock === "" || Number(draft.stock) < 0) return "La existencia debe ser un número mayor o igual a cero.";
    if (!Number.isFinite(Number(draft.min)) || draft.min === "" || Number(draft.min) < 0) return "El mínimo debe ser un número mayor o igual a cero.";
    if (!INVENTORY_UNITS.includes(draft.unit)) return "Selecciona una unidad válida.";
    if (!INVENTORY_GROUPS.includes(draft.group)) return "Selecciona una categoría válida.";
    return "";
  };

  const openAdd = () => { setForm(EMPTY_FORM); setError(""); setAddOpen(true); };
  const addItem = () => {
    const validation = validate(form);
    if (validation) { setError(validation); return; }
    setInventory((previous) => [...previous, { id: uid("i"), name: cleanName(form.name), unit: form.unit, stock: Number(form.stock), min: Number(form.min), group: form.group }]);
    setAddOpen(false); setError("");
  };
  const openEdit = (item) => {
    setEditItem(item);
    setForm({ ...EMPTY_FORM, name: item.name, group: item.group });
    setError("");
  };
  const saveEdit = () => {
    if (!cleanName(form.name)) { setError("Escribe el nombre del insumo."); return; }
    if (inventory.some((item) => item.id !== editItem.id && item.name.toLowerCase() === cleanName(form.name).toLowerCase())) { setError("Ya existe un insumo con ese nombre."); return; }
    if (!INVENTORY_GROUPS.includes(form.group)) { setError("Selecciona una categoría válida."); return; }
    setInventory((previous) => previous.map((item) => item.id === editItem.id ? { ...item, name: cleanName(form.name), group: form.group } : item));
    setEditItem(null); setError("");
  };
  // Cada pulsación agrega o resta exactamente una unidad de la unidad de medida.
  const adjustStock = (id, delta) => setInventory((previous) => previous.map((item) => item.id === id ? { ...item, stock: Math.max(0, Number(item.stock || 0) + delta) } : item));

  const formFields = (
    <div className="space-y-3">
      <Input label="Nombre del insumo" value={form.name} maxLength={60} onChange={(event) => setForm({ ...form, name: event.target.value.replace(/[^\p{L}\p{N}\s.'()-]/gu, "") })} />
      <div className="grid grid-cols-2 gap-3">
        <label className="block"><span className="block text-xs font-semibold mb-1.5" style={{ color: COLORS.textMuted }}>Unidad</span><select value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })} className="w-full rounded-xl border px-3.5 py-2.5 text-sm" style={{ borderColor: COLORS.border }}>{INVENTORY_UNITS.map((unit) => <option key={unit} value={unit}>{unit}</option>)}</select></label>
        <label className="block"><span className="block text-xs font-semibold mb-1.5" style={{ color: COLORS.textMuted }}>Categoría</span><select value={form.group} onChange={(event) => setForm({ ...form, group: event.target.value })} className="w-full rounded-xl border px-3.5 py-2.5 text-sm" style={{ borderColor: COLORS.border }}>{INVENTORY_GROUPS.map((group) => <option key={group} value={group}>{group}</option>)}</select></label>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Existencia" type="number" min="0" step="any" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1") })} />
        <Input label="Mínimo deseado" type="number" min="0" step="any" value={form.min} onChange={(event) => setForm({ ...form, min: event.target.value.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1") })} />
      </div>
      {error && <p role="alert" className="text-sm" style={{ color: COLORS.red }}>{error}</p>}
    </div>
  );

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-bold" style={{ color: COLORS.text }}>Inventario inteligente</h1><p className="text-sm" style={{ color: COLORS.textMuted }}>Ingredientes, materias primas, utensilios y materiales, con descuento automático por receta.</p></div>
        <div className="flex gap-2"><Badge tone={lowCount ? "red" : "green"}><AlertTriangle size={12} /> {lowCount} con inventario bajo</Badge><Button variant="green" onClick={openAdd}><Plus size={16} /> Agregar insumo</Button></div>
      </div>
      <div role="status" aria-live="polite" className="text-xs" style={{ color: COLORS.textMuted }}>{apiStatus === "loading" && "Consultando API de inventario..."}{apiStatus === "connected" && `API conectada · ${apiInventoryCount} registros recibidos`}{apiStatus === "offline" && "API no disponible · mostrando datos locales guardados"}</div>
      <div className="relative max-w-sm"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: COLORS.textMuted }} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar insumo..." className="w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm outline-none" style={{ borderColor: COLORS.border }} /></div>
      {INVENTORY_GROUPS.map((group) => {
        const items = filtered.filter((item) => item.group === group);
        if (!items.length) return null;
        return <Card key={group} className="p-5"><h3 className="font-bold mb-3" style={{ color: COLORS.text }}>{group}</h3><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs" style={{ color: COLORS.textMuted }}><th className="pb-2">Insumo</th><th className="pb-2">Existencia</th><th className="pb-2">Mínimo</th><th className="pb-2">Estado</th><th className="pb-2">Ajustar / editar</th></tr></thead><tbody>{items.map((item) => { const low = Number(item.stock) <= Number(item.min); return <tr key={item.id} className="border-t" style={{ borderColor: COLORS.border }}><td className="py-2.5 font-medium">{item.name}</td><td className="py-2.5">{Number(item.stock).toLocaleString()} {item.unit}</td><td className="py-2.5" style={{ color: COLORS.textMuted }}>{Number(item.min).toLocaleString()} {item.unit}</td><td className="py-2.5">{low ? <Badge tone="red">Bajo</Badge> : <Badge tone="green">OK</Badge>}</td><td className="py-2.5"><div className="flex items-center gap-1.5"><button aria-label={`Restar uno a ${item.name}`} onClick={() => adjustStock(item.id, -1)} disabled={Number(item.stock) <= 0} className="w-7 h-7 rounded-md border flex items-center justify-center disabled:opacity-40" style={{ borderColor: COLORS.border }}><Minus size={12} /></button><button aria-label={`Agregar uno a ${item.name}`} onClick={() => adjustStock(item.id, 1)} className="w-7 h-7 rounded-md border flex items-center justify-center" style={{ borderColor: COLORS.border }}><Plus size={12} /></button><button aria-label={`Editar ${item.name}`} onClick={() => openEdit(item)} className="h-7 px-2 rounded-md border flex items-center gap-1 text-xs" style={{ borderColor: COLORS.border, color: COLORS.navy }}><Pencil size={12} /> Editar</button></div></td></tr>; })}</tbody></table></div></Card>;
      })}
      <Modal open={addOpen} onClose={() => { setAddOpen(false); setError(""); }} title="Agregar insumo al inventario" footer={<><Button variant="ghost" onClick={() => setAddOpen(false)}>Cancelar</Button><Button variant="green" onClick={addItem}><Plus size={14} /> Guardar</Button></>}>{formFields}</Modal>
      <Modal open={!!editItem} onClose={() => { setEditItem(null); setError(""); }} title={`Editar insumo: ${editItem?.name || ""}`} footer={<><Button variant="ghost" onClick={() => setEditItem(null)}>Cancelar</Button><Button variant="primary" onClick={saveEdit}><Save size={14} /> Guardar cambios</Button></>}>
        <div className="space-y-3"><Input label="Nombre del insumo" value={form.name} maxLength={60} onChange={(event) => setForm({ ...form, name: event.target.value.replace(/[^\p{L}\p{N}\s.'()-]/gu, "") })} /><label className="block"><span className="block text-xs font-semibold mb-1.5" style={{ color: COLORS.textMuted }}>Categoría</span><select value={form.group} onChange={(event) => setForm({ ...form, group: event.target.value })} className="w-full rounded-xl border px-3.5 py-2.5 text-sm" style={{ borderColor: COLORS.border }}>{INVENTORY_GROUPS.map((group) => <option key={group} value={group}>{group}</option>)}</select></label>{error && <p role="alert" className="text-sm" style={{ color: COLORS.red }}>{error}</p>}</div>
      </Modal>
    </div>
  );
}
