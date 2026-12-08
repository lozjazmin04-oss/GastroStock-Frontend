// Acomodo inicial del salón: 3 mesas al frente, 2 mesas al fondo.
// x / y son porcentajes dentro del contenedor del plano (ver TablesPage).
export const INITIAL_TABLES = [
  { id: "t1", name: "Mesa 1", seats: 4, x: 12, y: 62, status: "libre", zone: "Frente" },
  { id: "t2", name: "Mesa 2", seats: 4, x: 38, y: 62, status: "ocupada", zone: "Frente" },
  { id: "t3", name: "Mesa 3", seats: 4, x: 64, y: 62, status: "cuenta", zone: "Frente" },
  { id: "t4", name: "Mesa 4", seats: 4, x: 22, y: 18, status: "libre", zone: "Fondo" },
  { id: "t5", name: "Mesa 5", seats: 4, x: 54, y: 18, status: "libre", zone: "Fondo" },
];

// Pedidos iniciales que corresponden a las mesas que arrancan como
// "ocupada" o "cuenta", para que la demo sea consistente desde el inicio
// (evita mesas marcadas como ocupadas sin ningún ticket asociado).
export const INITIAL_ORDERS = [
  {
    id: "tk-demo-t2", type: "mesa", tableId: "t2", label: "Mesa 2",
    items: [
      { id: "it-demo-1", productId: "p-latte", name: "Latte", price: 48, qty: 2 },
      { id: "it-demo-2", productId: "p-croissant", name: "Croissant", price: 32, qty: 1 },
    ],
    status: "abierto", createdAt: Date.now(),
  },
  {
    id: "tk-demo-t3", type: "mesa", tableId: "t3", label: "Mesa 3",
    items: [
      { id: "it-demo-3", productId: "p-americano", name: "Americano", price: 38, qty: 2 },
      { id: "it-demo-4", productId: "p-sanjamon", name: "Sándwich de jamón y queso", price: 65, qty: 2 },
    ],
    status: "pendiente", total: 206, subtotal: 206, createdAt: Date.now(),
  },
];

export const INITIAL_CUSTOMERS = [
  {
    id: "c1", name: "Laura Méndez", phone: "312 145 8890",
    addresses: [
      { id: "a1", label: "Casa", address: "Av. Camelinas 245, Villa de Álvarez" },
      { id: "a2", label: "Trabajo", address: "Blvd. Ejercito Nacional 1200, Colima" },
    ],
    history: [],
  },
  {
    id: "c2", name: "Jorge Ramírez", phone: "312 220 1145",
    addresses: [{ id: "a3", label: "Casa", address: "Calle Zaragoza 88, Colima" }],
    history: [],
  },
];
