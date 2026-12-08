// Inventario inicial simulado: ingredientes, materia prima y desechables.
// Cada insumo tiene su propia unidad de medida (g, ml, pza, etc.).
export const INITIAL_INVENTORY = [
  { id: "i-cafe", name: "Café en grano", unit: "g", stock: 4200, min: 800, group: "Materia prima" },
  { id: "i-leche", name: "Leche", unit: "ml", stock: 9600, min: 2000, group: "Materia prima" },
  { id: "i-azucar", name: "Azúcar", unit: "g", stock: 3000, min: 500, group: "Materia prima" },
  { id: "i-jarabe", name: "Jarabe sabores", unit: "ml", stock: 1800, min: 400, group: "Materia prima" },
  { id: "i-choco", name: "Chocolate", unit: "g", stock: 2200, min: 500, group: "Materia prima" },
  { id: "i-pan", name: "Pan", unit: "pza", stock: 40, min: 10, group: "Panadería" },
  { id: "i-jamon", name: "Jamón", unit: "g", stock: 1500, min: 400, group: "Materia prima" },
  { id: "i-queso", name: "Queso", unit: "g", stock: 1400, min: 400, group: "Materia prima" },
  { id: "i-pollo", name: "Pollo", unit: "g", stock: 1200, min: 300, group: "Materia prima" },
  { id: "i-lechuga", name: "Lechuga", unit: "g", stock: 900, min: 200, group: "Materia prima" },
  { id: "i-mayo", name: "Mayonesa", unit: "g", stock: 1100, min: 300, group: "Materia prima" },
  { id: "i-galleta", name: "Galletas", unit: "pza", stock: 60, min: 15, group: "Panadería" },
  { id: "i-pandulce", name: "Pan dulce", unit: "pza", stock: 24, min: 8, group: "Panadería" },
  { id: "i-croissant", name: "Croissant", unit: "pza", stock: 18, min: 6, group: "Panadería" },
  { id: "i-vaso", name: "Vasos", unit: "pza", stock: 220, min: 50, group: "Desechables" },
  { id: "i-tapa", name: "Tapas", unit: "pza", stock: 210, min: 50, group: "Desechables" },
  { id: "i-cuchara", name: "Cucharas", unit: "pza", stock: 300, min: 60, group: "Desechables" },
  { id: "i-servilleta", name: "Servilletas", unit: "pza", stock: 500, min: 100, group: "Desechables" },
  { id: "i-bolsa", name: "Bolsas", unit: "pza", stock: 150, min: 40, group: "Desechables" },
  { id: "i-plato", name: "Platos desechables", unit: "pza", stock: 130, min: 40, group: "Desechables" },
];

export const INVENTORY_GROUPS = ["Materia prima", "Panadería", "Desechables"];
export const INVENTORY_UNITS = ["g", "kg", "mg", "ml", "l", "pza", "unidad", "paquete", "caja"];
