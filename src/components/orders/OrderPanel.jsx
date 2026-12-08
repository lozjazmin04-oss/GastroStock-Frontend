import React, { useState } from "react";
import {
  ArrowLeft, Search, Coffee, IceCream, Sandwich, Croissant, Cookie,
  Plus, Minus, Trash2, MessageSquare, Save, Printer, CircleDollarSign, Info,
} from "lucide-react";
import { useApp } from "../../context/AppContext.jsx";
import { Badge, Button, Modal } from "../ui/index.jsx";
import { CATEGORIES } from "../../data/products.js";
import { REMOVE_REASONS } from "../../data/users.js";
import { COLORS } from "../../utils/theme.js";
import { money, uid } from "../../utils/helpers.js";
import { getProductRequirements } from "../../utils/inventory.js";
import { printTicket } from "../../utils/printTicket.js";

const CATEGORY_ICON = { cafes: Coffee, frias: IceCream, alimentos: Sandwich, panaderia: Croissant, postres: Cookie };

/**
 * OrderPanel es el componente central de toma de pedidos: se usa igual
 * para una mesa, para el mostrador y para pedidos para llevar/domicilio.
 * Recibe el ticket actual y sus setters, y delega el cobro al padre.
 */
export default function OrderPanel({ ticket, setTicket, onClose, onCharge, context, backLabel }) {
  const { products, inventory, currentUser, logRemoval, reserveTicketInventory, restaurantConfig } = useApp();
  const [stockError, setStockError] = useState("");
  const isReserved = Boolean(ticket.inventoryDeducted);
  const orderType = ticket.type === "mesa" ? "mesa" : "llevar";
  const [activeCat, setActiveCat] = useState(CATEGORIES[0].id);
  const [search, setSearch] = useState("");
  const [removeTarget, setRemoveTarget] = useState(null);
  const [commentOpen, setCommentOpen] = useState(false);
  const [comment, setComment] = useState(ticket.comment || "");
  const [ingredientsProduct, setIngredientsProduct] = useState(null);

  const extraCategories = products.filter((product) => product.active && !CATEGORIES.some((category) => category.id === product.category)).map((product) => ({ id: product.category, name: product.categoryName || product.category }));
  const orderCategories = [...CATEGORIES, ...extraCategories.filter((category, index, list) => list.findIndex((entry) => entry.id === category.id) === index)];
  const filtered = products.filter((p) => p.active && p.category === activeCat && p.name.toLowerCase().includes(search.toLowerCase()));

  const checkTicketAvailability = (productId, nextQty) => {
    const candidateItems = ticket.items.map((item) => item.productId === productId ? { ...item, qty: nextQty } : item);
    if (!candidateItems.some((item) => item.productId === productId)) candidateItems.push({ productId, qty: nextQty });
    const required = new Map();
    candidateItems.forEach((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      getProductRequirements(product, orderType, Number(item.qty || 0)).forEach(({ id, amount }) => required.set(id, (required.get(id) || 0) + amount));
    });
    return [...required.entries()].map(([id, amount]) => ({ ingredient: inventory.find((item) => item.id === id), amount }))
      .filter(({ ingredient, amount }) => !ingredient || Number(ingredient.stock || 0) < amount);
  };

  const addItem = (product) => {
    if (isReserved) return;
    const currentQty = ticket.items.find((item) => item.productId === product.id && !item.itemComment)?.qty || 0;
    const shortages = checkTicketAvailability(product.id, currentQty + 1);
    if (shortages.length) {
      setStockError(`No hay existencia suficiente para ${product.name}: ${shortages.map((item) => item.ingredient?.name || "insumo").join(", ")}.`);
      return;
    }
    setStockError("");
    setTicket((t) => {
      const idx = t.items.findIndex((i) => i.productId === product.id && !i.itemComment);
      if (idx > -1) {
        const items = [...t.items];
        items[idx] = { ...items[idx], qty: items[idx].qty + 1 };
        return { ...t, items };
      }
      return { ...t, items: [...t.items, { id: uid("it"), productId: product.id, name: product.name, price: Number(product.price) || 0, qty: 1 }] };
    });
  };

  const changeQty = (itemId, delta) => {
    if (isReserved) return;
    const item = ticket.items.find((entry) => entry.id === itemId);
    if (delta > 0 && item) {
      const shortages = checkTicketAvailability(item.productId, item.qty + 1);
      if (shortages.length) {
        setStockError(`Existencia insuficiente para aumentar ${item.name}: ${shortages.map((entry) => entry.ingredient?.name || "insumo").join(", ")}.`);
        return;
      }
    }
    setStockError("");
    setTicket((t) => ({ ...t, items: t.items.map((i) => (i.id === itemId ? { ...i, qty: Math.max(1, i.qty + delta) } : i)) }));
  };

  const sendToPreparation = () => {
    const nextTicket = { ...ticket, comment, status: "pendiente" };
    const result = reserveTicketInventory(nextTicket);
    if (!result.ok) { setStockError(result.message); return; }
    onClose("saved", result.ticket || nextTicket);
  };

  const confirmRemove = (reason) => {
    logRemoval({ ticketId: ticket.id, productName: removeTarget.name, qty: removeTarget.qty, reason, user: currentUser.name });
    setTicket((t) => ({ ...t, items: t.items.filter((i) => i.id !== removeTarget.id) }));
    setRemoveTarget(null);
  };

  const subtotal = ticket.items.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = 0; // preparado para configurarse posteriormente
  const total = subtotal + tax;

  return (
    <div className="fixed inset-0 z-40 bg-white flex flex-col">
      <div className="h-16 shrink-0 flex items-center justify-between px-5 border-b" style={{ borderColor: COLORS.border }}>
        <div className="flex items-center gap-3">
          <button onClick={() => onClose()} className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-gray-100 font-semibold text-sm" style={{ color: COLORS.navy }}>
            <ArrowLeft size={18} /> {backLabel || "Volver"}
          </button>
          <div className="h-6 w-px" style={{ background: COLORS.border }} />
          <div>
            <p className="font-bold text-sm" style={{ color: COLORS.text }}>{ticket.label}</p>
            <p className="text-xs" style={{ color: COLORS.textMuted }}>{context}</p>
          </div>
        </div>
        <Badge tone="navy">{ticket.items.reduce((s, i) => s + i.qty, 0)} productos</Badge>
      </div>

      <div className="flex-1 flex min-h-0 flex-col md:flex-row">
        <div className="flex-1 flex flex-col min-h-0 border-r" style={{ borderColor: COLORS.border }}>
          <div className="p-4 border-b flex gap-2 overflow-x-auto" style={{ borderColor: COLORS.border }}>
            {orderCategories.map((c) => {
              const Icon = CATEGORY_ICON[c.id] || Coffee;
              const active = activeCat === c.id;
              return (
                <button key={c.id} onClick={() => setActiveCat(c.id)} className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0" style={{ background: active ? COLORS.navy : COLORS.bg, color: active ? "#fff" : COLORS.text }}>
                  <Icon size={15} /> {c.name}
                </button>
              );
            })}
          </div>
          <div className="px-4 pt-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: COLORS.textMuted }} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar producto..." className="w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm outline-none" style={{ borderColor: COLORS.border }} />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 content-start">
            {filtered.map((p) => {
              const currentQty = ticket.items.find((item) => item.productId === p.id && !item.itemComment)?.qty || 0;
              const shortages = checkTicketAvailability(p.id, currentQty + 1);
              const unavailable = shortages.length > 0 || isReserved;
              return (
                <div key={p.id} className="text-left p-3.5 rounded-2xl border transition" style={{ borderColor: COLORS.border }}>
                  <button type="button" onClick={() => addItem(p)} disabled={unavailable} className="w-full text-left disabled:opacity-50 disabled:cursor-not-allowed">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-2.5" style={{ background: COLORS.bg }}>
                      {React.createElement(CATEGORY_ICON[p.category] || Coffee, { size: 16, color: COLORS.navy })}
                    </div>
                    <p className="text-sm font-semibold leading-snug" style={{ color: COLORS.text }}>{p.name}</p>
                    <p className="text-sm font-bold mt-1" style={{ color: COLORS.green }}>{money(p.price)}</p>
                    <p className="text-[11px] mt-1 font-semibold" style={{ color: unavailable ? COLORS.red : COLORS.green }}>{isReserved ? "Pedido enviado" : shortages.length === 0 ? "Disponible" : "Agotado / Insuficiente"}</p>
                  </button>
                  <button type="button" onClick={() => setIngredientsProduct(p)} className="mt-2 w-full flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold" style={{ borderColor: COLORS.border, color: COLORS.navy }}><Info size={12} /> Ver ingredientes</button>
                </div>
              );
            })}
            {filtered.length === 0 && <p className="col-span-full text-sm text-center py-8" style={{ color: COLORS.textMuted }}>Sin productos en esta categoría.</p>}
          </div>
        </div>

        <div className="w-full md:w-96 shrink-0 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {ticket.items.length === 0 && <p className="text-sm text-center py-10" style={{ color: COLORS.textMuted }}>Agrega productos al ticket.</p>}
            {ticket.items.map((i) => {
              const itemShortages = isReserved ? [] : checkTicketAvailability(i.productId, i.qty);
              return (
              <div key={i.id} className="p-3 rounded-xl" style={{ background: COLORS.bg }}>
                <div className="flex items-start justify-between gap-2">
                  <div><p className="text-sm font-semibold" style={{ color: COLORS.text }}>{i.name}</p><p className="text-[10px] font-semibold mt-0.5" style={{ color: isReserved ? COLORS.green : itemShortages.length ? COLORS.red : COLORS.green }}>{isReserved ? "Ingredientes reservados" : itemShortages.length ? "Existencia insuficiente" : "Disponible"}</p></div>
                  {!isReserved && <button onClick={() => setRemoveTarget(i)} className="shrink-0" style={{ color: COLORS.red }}><Trash2 size={15} /></button>}
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2">
                    <button disabled={isReserved} onClick={() => changeQty(i.id, -1)} className="w-6 h-6 rounded-md flex items-center justify-center bg-white border disabled:opacity-40" style={{ borderColor: COLORS.border }}><Minus size={12} /></button>
                    <span className="text-sm font-bold w-4 text-center">{i.qty}</span>
                    <button disabled={isReserved} onClick={() => changeQty(i.id, 1)} className="w-6 h-6 rounded-md flex items-center justify-center bg-white border disabled:opacity-40" style={{ borderColor: COLORS.border }}><Plus size={12} /></button>
                  </div>
                  <span className="text-sm font-bold" style={{ color: COLORS.text }}>{money(i.price * i.qty)}</span>
                </div>
              </div>
              );
            })}
          </div>

          <div className="p-4 border-t space-y-3" style={{ borderColor: COLORS.border }}>
            <button onClick={() => setCommentOpen(true)} className="w-full flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-xl border" style={{ borderColor: COLORS.border, color: COLORS.textMuted }}>
              <MessageSquare size={15} /> {comment ? `Comentario: ${comment}` : "Comentario del pedido"}
            </button>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between"><span style={{ color: COLORS.textMuted }}>Subtotal</span><span className="font-semibold">{money(subtotal)}</span></div>
              <div className="flex justify-between"><span style={{ color: COLORS.textMuted }}>Impuestos</span><span className="font-semibold">{money(tax)}</span></div>
              <div className="flex justify-between text-base pt-1"><span className="font-bold" style={{ color: COLORS.text }}>Total</span><span className="font-bold" style={{ color: COLORS.text }}>{money(total)}</span></div>
            </div>
            {stockError && <p role="alert" className="text-xs font-semibold" style={{ color: COLORS.red }}>{stockError}</p>}
            {isReserved && <p className="text-xs font-semibold" style={{ color: COLORS.green }}>Ingredientes descontados del inventario al enviar el pedido.</p>}
            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" size="sm" disabled={ticket.items.length === 0 || isReserved} onClick={sendToPreparation}><Save size={14} /> Enviar</Button>
              <Button variant="outline" size="sm" onClick={() => printTicket({ ...ticket, comment, total, subtotal }, restaurantConfig)}><Printer size={14} /> Imprimir</Button>
              <Button variant="green" size="sm" disabled={ticket.items.length === 0} onClick={() => onCharge({ ...ticket, comment, total, subtotal })}><CircleDollarSign size={14} /> Cobrar</Button>
            </div>
          </div>
        </div>
      </div>

      <Modal open={!!removeTarget} onClose={() => setRemoveTarget(null)} title="¿Por qué se elimina este producto?" footer={<Button variant="ghost" onClick={() => setRemoveTarget(null)}>Cancelar</Button>}>
        <div className="space-y-2">
          {REMOVE_REASONS.map((r) => (
            <button key={r} onClick={() => confirmRemove(r)} className="w-full text-left px-4 py-3 rounded-xl border text-sm font-medium hover:bg-gray-50" style={{ borderColor: COLORS.border }}>{r}</button>
          ))}
        </div>
      </Modal>

      <Modal open={commentOpen} onClose={() => setCommentOpen(false)} title="Comentario del pedido" footer={<><Button variant="ghost" onClick={() => setCommentOpen(false)}>Cancelar</Button><Button variant="primary" onClick={() => setCommentOpen(false)}>Guardar</Button></>}>
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={4} placeholder="Ej. Sin azúcar, extra leche, cliente pidió servilletas adicionales..." className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none resize-none" style={{ borderColor: COLORS.border }} />
      </Modal>

      <Modal open={!!ingredientsProduct} onClose={() => setIngredientsProduct(null)} title={`Ingredientes de ${ingredientsProduct?.name || ""}`}>
        {ingredientsProduct && ((ingredientsProduct.recipe || []).length ? <div className="space-y-2">{ingredientsProduct.recipe.map((row) => { const ingredient = inventory.find((entry) => entry.id === row.ing); return <div key={row.ing} className="flex items-center justify-between rounded-xl p-3" style={{ background: COLORS.bg }}><span className="text-sm font-medium" style={{ color: COLORS.text }}>{ingredient?.name || row.ing}</span><span className="text-sm" style={{ color: COLORS.textMuted }}>{row.qty} {ingredient?.unit || ""}</span></div>; })}</div> : <p className="text-sm" style={{ color: COLORS.textMuted }}>Este producto todavía no tiene ingredientes registrados en su receta.</p>)}
      </Modal>
    </div>
  );
}
