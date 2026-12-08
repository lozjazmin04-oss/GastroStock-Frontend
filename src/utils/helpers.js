// Funciones utilitarias reutilizables en toda la app.

export const money = (n) => {
  const value = Number(n);
  return `$${(Number.isFinite(value) ? value : 0).toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const uid = (prefix = "id") => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

// Sugerencias rápidas de efectivo para acelerar el cobro.
// Ej. total 345 -> [400, 450, 500]
export const cashSuggestions = (total) => {
  const rounded100 = Math.ceil(total / 100) * 100;
  const opts = new Set([rounded100, rounded100 + 100, Math.ceil(total / 50) * 50]);
  if (total <= 50) opts.add(50);
  if (total <= 20) opts.add(20);
  return Array.from(opts)
    .filter((v) => v >= total)
    .sort((a, b) => a - b)
    .slice(0, 3);
};
