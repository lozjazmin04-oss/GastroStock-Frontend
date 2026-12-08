// Cuentas de demostración para la entrega académica.
// En producción, las contraseñas deben validarse en el backend y almacenarse con hash.
export const INITIAL_USERS = [
  { id: "sys-admin", name: "Administrador", username: "Admin", password: "Admin1234", role: "admin", status: "activo", avatarColor: "#1C4D8C", protected: true },
  { id: "owner-sergio", name: "Sergio", username: "Sergio", password: "Sergio123", role: "dueño", status: "activo", avatarColor: "#1C9A6C", protected: true },
  { id: "worker-carlos", name: "Carlos", username: "Carlos", password: "Carlos8900", role: "empleado", status: "activo", avatarColor: "#2E5C8A", protected: true },
];

// Admin y dueño administran el negocio. El admin también controla la identidad visual.
export const NAV_ITEMS = [
  { id: "inicio", label: "Inicio", icon: "Home", roles: ["admin", "dueño", "empleado"] },
  { id: "mesas", label: "Mesas", icon: "UtensilsCrossed", roles: ["admin", "dueño", "empleado"] },
  { id: "mostrador", label: "Mostrador", icon: "ShoppingBag", roles: ["admin", "dueño", "empleado"] },
  { id: "pedidos", label: "Para llevar / Pedidos", icon: "Truck", roles: ["admin", "dueño", "empleado"] },
  { id: "clientes", label: "Clientes", icon: "Users", roles: ["admin", "dueño", "empleado"] },
  { id: "inventario", label: "Inventario", icon: "Boxes", roles: ["admin", "dueño", "empleado"] },
  { id: "productos", label: "Productos y Recetas", icon: "ClipboardList", roles: ["admin", "dueño"] },
  { id: "corte", label: "Corte de Caja", icon: "Calculator", roles: ["admin", "dueño"] },
  { id: "ia", label: "Agente de IA", icon: "Bot", roles: ["admin", "dueño", "empleado"] },
  { id: "historial", label: "Historial", icon: "History", roles: ["admin", "dueño", "empleado"] },
  { id: "config", label: "Configuración", icon: "Settings", roles: ["admin", "dueño"] },
];

export const REMOVE_REASONS = [
  "Cliente cambió de opción",
  "El cliente ya no lo quiso",
  "Error al tomar la orden",
  "Producto no disponible",
  "Cancelación",
  "Otro",
];
