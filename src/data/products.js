// Categorías del menú.
export const CATEGORIES = [
  { id: "cafes", name: "Cafés", icon: "Coffee" },
  { id: "frias", name: "Bebidas frías", icon: "IceCream" },
  { id: "alimentos", name: "Alimentos", icon: "Sandwich" },
  { id: "panaderia", name: "Panadería", icon: "Croissant" },
  { id: "postres", name: "Postres", icon: "Cookie" },
];

// Productos iniciales. Cada producto tiene:
// - recipe: ingredientes que se descuentan del inventario SIEMPRE que se vende.
// - takeawayExtras: materiales adicionales que se descuentan solo si el
//   pedido es para llevar / domicilio (vaso, tapa, servilletas, etc).
export const INITIAL_PRODUCTS = [
  {
    id: "p-espresso", name: "Espresso", category: "cafes", price: 35, active: true,
    recipe: [{ ing: "i-cafe", qty: 18 }],
    takeawayExtras: [{ ing: "i-vaso", qty: 1 }],
  },
  {
    id: "p-americano", name: "Americano", category: "cafes", price: 38, active: true,
    recipe: [{ ing: "i-cafe", qty: 18 }],
    takeawayExtras: [{ ing: "i-vaso", qty: 1 }, { ing: "i-tapa", qty: 1 }],
  },
  {
    id: "p-latte", name: "Latte", category: "cafes", price: 48, active: true,
    recipe: [{ ing: "i-cafe", qty: 18 }, { ing: "i-leche", qty: 250 }],
    takeawayExtras: [{ ing: "i-vaso", qty: 1 }, { ing: "i-tapa", qty: 1 }],
  },
  {
    id: "p-cappuccino", name: "Cappuccino", category: "cafes", price: 48, active: true,
    recipe: [{ ing: "i-cafe", qty: 18 }, { ing: "i-leche", qty: 200 }],
    takeawayExtras: [{ ing: "i-vaso", qty: 1 }, { ing: "i-tapa", qty: 1 }],
  },
  {
    id: "p-mocha", name: "Mocha", category: "cafes", price: 52, active: true,
    recipe: [{ ing: "i-cafe", qty: 18 }, { ing: "i-leche", qty: 200 }, { ing: "i-choco", qty: 25 }, { ing: "i-azucar", qty: 10 }],
    takeawayExtras: [{ ing: "i-vaso", qty: 1 }, { ing: "i-tapa", qty: 1 }],
  },
  {
    id: "p-sanjamon", name: "Sándwich de jamón y queso", category: "alimentos", price: 65, active: true,
    recipe: [{ ing: "i-pan", qty: 2 }, { ing: "i-jamon", qty: 60 }, { ing: "i-queso", qty: 40 }, { ing: "i-mayo", qty: 15 }],
    takeawayExtras: [{ ing: "i-servilleta", qty: 2 }],
  },
  {
    id: "p-sanpollo", name: "Sándwich de pollo", category: "alimentos", price: 68, active: true,
    recipe: [{ ing: "i-pan", qty: 2 }, { ing: "i-pollo", qty: 70 }, { ing: "i-lechuga", qty: 20 }, { ing: "i-mayo", qty: 15 }],
    takeawayExtras: [{ ing: "i-servilleta", qty: 2 }],
  },
  {
    id: "p-pandulce", name: "Pan dulce", category: "panaderia", price: 22, active: true,
    recipe: [{ ing: "i-pandulce", qty: 1 }],
    takeawayExtras: [{ ing: "i-servilleta", qty: 1 }],
  },
  {
    id: "p-galletas", name: "Galletas (3 pzas)", category: "postres", price: 28, active: true,
    recipe: [{ ing: "i-galleta", qty: 3 }],
    takeawayExtras: [{ ing: "i-servilleta", qty: 1 }],
  },
  {
    id: "p-croissant", name: "Croissant", category: "panaderia", price: 32, active: true,
    recipe: [{ ing: "i-croissant", qty: 1 }],
    takeawayExtras: [{ ing: "i-servilleta", qty: 1 }],
  },
];
