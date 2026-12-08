import React, { useEffect, useMemo, useState } from "react";
import { ChefHat, Plus, Trash2, Save, Pencil, PackagePlus } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { Button, Card, Badge, Input } from "../components/ui/index.jsx";
import { CATEGORIES } from "../data/products.js";
import { COLORS } from "../utils/theme.js";
import { uid } from "../utils/helpers.js";

const slugify = (value) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default function ProductosRecetasPage() {
  const { products, setProducts, inventory } = useApp();
  const categories = useMemo(() => {
    const extras = products.filter((product) => !CATEGORIES.some((category) => category.id === product.category)).map((product) => ({ id: product.category, name: product.categoryName || product.category }));
    return [...CATEGORIES, ...extras.filter((item, index, array) => array.findIndex((entry) => entry.id === item.id) === index)];
  }, [products]);
  const [selected, setSelected] = useState(products[0]?.id || null);
  const product = products.find((item) => item.id === selected);
  const [nameDraft, setNameDraft] = useState(product?.name || "");
  const [priceDraft, setPriceDraft] = useState(product?.price ?? 0);
  const [categoryDraft, setCategoryDraft] = useState(product?.category || CATEGORIES[0].id);
  const [addIng, setAddIng] = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [newDraft, setNewDraft] = useState({ name: "", price: "", category: "frias", customCategory: "" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!product && products.length) setSelected(products[0].id);
    setNameDraft(product?.name || "");
    setPriceDraft(product?.price ?? 0);
    setCategoryDraft(product?.category || CATEGORIES[0].id);
  }, [selected, product?.name, product?.price, product?.category, products.length]);

  const updateProduct = (changes) => setProducts((previous) => previous.map((item) => item.id === selected ? { ...item, ...changes } : item));
  const saveProduct = () => {
    const cleanName = nameDraft.trim();
    const price = Number(priceDraft);
    if (!cleanName || !Number.isFinite(price) || price < 0) { setMessage("Escribe un nombre y un precio válido."); return; }
    const category = categories.find((item) => item.id === categoryDraft);
    updateProduct({ name: cleanName, price, category: categoryDraft, categoryName: category?.name || categoryDraft });
    setMessage("Producto actualizado correctamente.");
  };
  const toggleActive = (id) => setProducts((previous) => previous.map((item) => item.id === id ? { ...item, active: !item.active } : item));
  const updateRecipeQty = (ing, qty) => updateProduct({ recipe: product.recipe.map((row) => row.ing === ing ? { ...row, qty: Math.max(0, Number(qty) || 0) } : row) });
  const removeIngredient = (ing) => updateProduct({ recipe: product.recipe.filter((row) => row.ing !== ing) });
  const addIngredient = () => {
    if (!addIng || product.recipe.some((row) => row.ing === addIng)) return;
    updateProduct({ recipe: [...product.recipe, { ing: addIng, qty: 1 }] });
    setAddIng("");
  };
  const createProduct = () => {
    const name = newDraft.name.trim();
    const price = Number(newDraft.price);
    if (!name || newDraft.price === "" || !Number.isFinite(price) || price < 0) { setMessage("Completa el nombre y el precio del nuevo producto."); return; }
    let category = newDraft.category;
    let categoryName = categories.find((item) => item.id === category)?.name || category;
    if (category === "__new") {
      categoryName = newDraft.customCategory.trim();
      if (!categoryName) { setMessage("Escribe el nombre de la nueva categoría."); return; }
      category = `extra-${slugify(categoryName) || uid("cat")}`;
    }
    const created = { id: uid("prod"), name, price, category, categoryName, active: true, recipe: [], takeawayExtras: [] };
    setProducts((previous) => [...previous, created]);
    setSelected(created.id);
    setNewDraft({ name: "", price: "", category: "frias", customCategory: "" });
    setNewOpen(false);
    setMessage("Producto agregado. Si requiere ingredientes, asígnalos en su receta para controlar existencias.");
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div><h1 className="text-2xl font-bold" style={{ color: COLORS.text }}>Productos y recetas</h1><p className="text-sm" style={{ color: COLORS.textMuted }}>Agrega bebidas y alimentos, edita sus datos o desactívalos para ocultarlos de los pedidos.</p></div>
        <Button variant="green" onClick={() => { setNewOpen((open) => !open); setMessage(""); }}><PackagePlus size={15} /> Agregar producto</Button>
      </div>

      {message && <p className="text-sm rounded-xl px-3 py-2" role="status" style={{ background: COLORS.greenSoft, color: COLORS.green }}>{message}</p>}

      {newOpen && <Card className="p-5 space-y-3">
        <h3 className="font-bold">Nuevo producto para el menú</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <Input label="Nombre del producto" placeholder="Ej. Limonada" value={newDraft.name} onChange={(event) => setNewDraft({ ...newDraft, name: event.target.value.replace(/[^\p{L}\p{N}\s.&+()'-]/gu, "") })} />
          <Input label="Precio de venta ($)" type="number" min="0" value={newDraft.price} onChange={(event) => setNewDraft({ ...newDraft, price: event.target.value.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1") })} />
          <label className="block text-xs font-semibold" style={{ color: COLORS.text }}>Categoría<select value={newDraft.category} onChange={(event) => setNewDraft({ ...newDraft, category: event.target.value })} className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm" style={{ borderColor: COLORS.border }}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}<option value="__new">Crear nueva categoría...</option></select></label>
          {newDraft.category === "__new" && <Input label="Nombre de nueva categoría" placeholder="Ej. Bebidas especiales" value={newDraft.customCategory} onChange={(event) => setNewDraft({ ...newDraft, customCategory: event.target.value.replace(/[^\p{L}\s-]/gu, "") })} />}
        </div>
        <div className="flex gap-2"><Button variant="green" onClick={createProduct}><Plus size={14} /> Guardar producto</Button><Button variant="ghost" onClick={() => setNewOpen(false)}>Cancelar</Button></div>
        <p className="text-xs" style={{ color: COLORS.textMuted }}>El producto se agrega activo y aparecerá en la toma de pedidos. Después puedes asignarle ingredientes en su receta.</p>
      </Card>}

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="p-4 lg:col-span-1"><div className="space-y-1 max-h-[650px] overflow-y-auto">
          {categories.map((category) => <div key={category.id}><p className="text-[11px] font-bold px-2 pt-3 pb-1 tracking-wide" style={{ color: COLORS.textMuted }}>{category.name.toUpperCase()}</p>
            {products.filter((item) => item.category === category.id).map((item) => <button key={item.id} onClick={() => { setSelected(item.id); setMessage(""); }} className="w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-2" style={{ background: selected === item.id ? COLORS.bg : "transparent" }}><span className="text-sm font-medium" style={{ color: COLORS.text }}>{item.name}</span><Badge tone={item.active ? "green" : "neutral"}>{item.active ? "Activo" : "Inactivo"}</Badge></button>)}
          </div>)}
        </div></Card>

        {product && <Card className="p-5 lg:col-span-2 space-y-5">
          <div className="flex items-start justify-between gap-3"><div><h3 className="font-bold text-lg" style={{ color: COLORS.text }}>{product.name}</h3><p className="text-xs" style={{ color: COLORS.textMuted }}>{categories.find((category) => category.id === product.category)?.name || product.categoryName || product.category}</p></div><Button size="sm" variant={product.active ? "outline" : "green"} onClick={() => toggleActive(product.id)}>{product.active ? "Desactivar del menú" : "Activar en el menú"}</Button></div>
          <div className="grid sm:grid-cols-2 gap-3 items-end">
            <Input label="Nombre del producto" value={nameDraft} onChange={(event) => setNameDraft(event.target.value.replace(/[^\p{L}\p{N}\s.&+()'-]/gu, ""))} />
            <Input label="Precio de venta ($)" type="number" min="0" value={priceDraft} onChange={(event) => setPriceDraft(event.target.value.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1"))} />
            <label className="block text-xs font-semibold sm:col-span-2" style={{ color: COLORS.text }}>Categoría<select value={categoryDraft} onChange={(event) => setCategoryDraft(event.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm" style={{ borderColor: COLORS.border }}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            <div className="sm:col-span-2"><Button variant="primary" onClick={saveProduct}><Save size={14} /> Guardar cambios</Button></div>
          </div>
          <div><p className="text-xs font-bold mb-2 flex items-center gap-1.5" style={{ color: COLORS.textMuted }}><ChefHat size={13} /> INGREDIENTES DEL PRODUCTO</p>
            <div className="space-y-2 mb-3">{(product.recipe || []).map((row) => { const ingredient = inventory.find((item) => item.id === row.ing); return <div key={row.ing} className="flex items-center justify-between gap-3 p-3 rounded-xl" style={{ background: COLORS.bg }}><div><p className="text-sm font-semibold" style={{ color: COLORS.text }}>{ingredient?.name || row.ing}</p><p className="text-xs" style={{ color: COLORS.textMuted }}>Existencia: {ingredient?.stock ?? 0} {ingredient?.unit || ""}</p></div><div className="flex items-center gap-2"><input aria-label={`Cantidad de ${ingredient?.name || row.ing}`} type="number" min="0" value={row.qty} onChange={(event) => updateRecipeQty(row.ing, event.target.value.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1"))} className="w-20 text-sm rounded-lg border px-2 py-1.5 text-right" style={{ borderColor: COLORS.border }} /><span className="text-xs w-8" style={{ color: COLORS.textMuted }}>{ingredient?.unit}</span><button aria-label={`Eliminar ${ingredient?.name || row.ing}`} onClick={() => removeIngredient(row.ing)} style={{ color: COLORS.red }}><Trash2 size={14} /></button></div></div>; })}
              {(!product.recipe || product.recipe.length === 0) && <p className="text-sm" style={{ color: COLORS.textMuted }}>Este producto todavía no tiene ingredientes asignados.</p>}
            </div>
            <div className="flex gap-2"><select value={addIng} onChange={(event) => setAddIng(event.target.value)} className="flex-1 rounded-xl border px-3 py-2 text-sm" style={{ borderColor: COLORS.border }}><option value="">Selecciona un ingrediente...</option>{inventory.filter((item) => !(product.recipe || []).some((row) => row.ing === item.id)).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><Button variant="outline" onClick={addIngredient}><Plus size={14} /> Agregar ingrediente</Button></div>
          </div>
          {product.takeawayExtras?.length > 0 && <div className="pt-4 border-t" style={{ borderColor: COLORS.border }}><p className="text-xs font-bold mb-2" style={{ color: COLORS.textMuted }}>MATERIALES ADICIONALES PARA PEDIDOS NO CONSUMIDOS EN MESA</p><div className="flex flex-wrap gap-2">{product.takeawayExtras.map((row) => { const ingredient = inventory.find((item) => item.id === row.ing); return <Badge key={row.ing} tone="navy">{row.qty} {ingredient?.unit} · {ingredient?.name}</Badge>; })}</div></div>}
        </Card>}
      </div>
    </div>
  );
}
