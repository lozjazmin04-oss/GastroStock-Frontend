export function getProductRequirements(product, orderType = "mesa", qty = 1) {
  const requirements = new Map();
  (product?.recipe || []).forEach((item) => requirements.set(item.ing, (requirements.get(item.ing) || 0) + Number(item.qty || 0) * qty));
  if (orderType !== "mesa") {
    (product?.takeawayExtras || []).forEach((item) => requirements.set(item.ing, (requirements.get(item.ing) || 0) + Number(item.qty || 0) * qty));
  }
  return [...requirements.entries()].map(([id, amount]) => ({ id, amount }));
}

export function getProductAvailability(product, inventory, orderType = "mesa", qty = 1) {
  const requirements = getProductRequirements(product, orderType, qty);
  const shortages = requirements.map(({ id, amount }) => {
    const ingredient = inventory.find((item) => item.id === id);
    return { ingredient, required: amount, available: Number(ingredient?.stock || 0) };
  }).filter((item) => !item.ingredient || item.available < item.required);
  return { available: shortages.length === 0, shortages };
}

export function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short" });
}
