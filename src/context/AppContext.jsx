import React, { createContext, useContext, useEffect } from "react";
import { INITIAL_USERS } from "../data/users.js";
import { INITIAL_TABLES, INITIAL_CUSTOMERS, INITIAL_ORDERS } from "../data/tablesAndCustomers.js";
import { INITIAL_PRODUCTS } from "../data/products.js";
import { INITIAL_INVENTORY } from "../data/inventory.js";
import { COLORS } from "../utils/theme.js";
import { uid } from "../utils/helpers.js";
import { getProductRequirements } from "../utils/inventory.js";
import { usePersistentState, clearPersistentStorage } from "../hooks/usePersistentState.js";

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

const DEFAULT_CONFIG = { name: "GastroStock Café", logoInitial: "GC", primary: COLORS.navy, sidebar: COLORS.navyDeep, button: COLORS.green, background: COLORS.bg };
const DEFAULT_CASH_REGISTER = { open: false, openedBy: null, openingAmount: 0, openedAt: null, movements: [] };

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = usePersistentState("currentUser", null);
  const [users, setUsers] = usePersistentState("users", INITIAL_USERS);
  // Migra una sola vez las cuentas de demostración anteriores a los tres perfiles actuales.
  useEffect(() => {
    if (users.some((user) => user.id === "sys-admin")) return;
    const legacyNames = ["daniel", "admin", "sergio", "carlos"];
    const customUsers = users.filter((user) => !legacyNames.includes(String(user.username || "").toLowerCase()));
    setUsers([...INITIAL_USERS, ...customUsers]);
    setCurrentUser(null); // solicita iniciar sesión con una de las cuentas nuevas
  }, [users, setUsers, setCurrentUser]);
  // Mantiene la sesión alineada con el perfil actualizado en el listado de usuarios.
  useEffect(() => {
    if (!currentUser) return;
    const freshUser = users.find((user) => user.id === currentUser.id)
      || users.find((user) => user.username?.toLowerCase() === currentUser.username?.toLowerCase());
    if (!freshUser) setCurrentUser(null);
    else if (freshUser.id !== currentUser.id || freshUser.role !== currentUser.role || freshUser.name !== currentUser.name) setCurrentUser(freshUser);
  }, [users, currentUser, setCurrentUser]);
  const [tables, setTables] = usePersistentState("tables", INITIAL_TABLES);
  const [products, setProducts] = usePersistentState("products", INITIAL_PRODUCTS);
  const [inventory, setInventory] = usePersistentState("inventory", INITIAL_INVENTORY);
  const [customers, setCustomers] = usePersistentState("customers", INITIAL_CUSTOMERS);
  const [orders, setOrders] = usePersistentState("orders", INITIAL_ORDERS);
  const [removedLog, setRemovedLog] = usePersistentState("removedLog", []);
  const [cashRegister, setCashRegister] = usePersistentState("cashRegister", DEFAULT_CASH_REGISTER);
  const [cashClosings, setCashClosings] = usePersistentState("cashClosings", []);
  const [restaurantConfig, setRestaurantConfig] = usePersistentState("restaurantConfig", DEFAULT_CONFIG);

  const updateUsers = (updater) => {
    const next = typeof updater === "function" ? updater(users) : updater;
    setUsers(next);
    if (currentUser) {
      const updatedCurrent = next.find((user) => user.id === currentUser.id);
      if (updatedCurrent) setCurrentUser(updatedCurrent);
    }
  };

  const getTicketConsumption = (ticket) => {
    const requirements = new Map();
    (ticket.items || []).forEach((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return;
      getProductRequirements(product, ticket.type === "mesa" ? "mesa" : "llevar", Number(item.qty || 0)).forEach(({ id, amount }) => {
        requirements.set(id, (requirements.get(id) || 0) + amount);
      });
    });
    return [...requirements.entries()].map(([id, amount]) => ({ id, amount }));
  };

  const applyTicketConsumption = (ticket) => {
    const requirements = getTicketConsumption(ticket);
    const shortages = requirements.map(({ id, amount }) => {
      const ingredient = inventory.find((item) => item.id === id);
      return { ingredient, amount, available: Number(ingredient?.stock || 0) };
    }).filter((item) => !item.ingredient || item.available < item.amount);
    if (shortages.length) {
      const detail = shortages.map((item) => `${item.ingredient?.name || "Insumo"}: disponible ${item.available}, requerido ${item.amount}`).join("; ");
      return { ok: false, message: `Inventario insuficiente. ${detail}` };
    }
    setInventory((previous) => previous.map((item) => {
      const requirement = requirements.find((entry) => entry.id === item.id);
      return requirement ? { ...item, stock: Number(item.stock || 0) - requirement.amount } : item;
    }));
    return { ok: true };
  };

  // Reservar/descontar ingredientes cuando el pedido se envía a preparación.
  const reserveTicketInventory = (ticket) => {
    if (ticket.inventoryDeducted) return { ok: true };
    const result = applyTicketConsumption(ticket);
    if (!result.ok) return result;
    const reservedTicket = { ...ticket, inventoryDeducted: true, inventoryDeductedAt: Date.now() };
    setOrders((previous) => previous.some((order) => order.id === ticket.id)
      ? previous.map((order) => order.id === ticket.id ? reservedTicket : order)
      : [...previous, reservedTicket]);
    return { ok: true, ticket: reservedTicket };
  };

  const closeTicket = (ticket, payment) => {
    if (!cashRegister.open) return { ok: false, message: "Primero debes abrir la caja para registrar un cobro." };
    const existing = orders.find((order) => order.id === ticket.id);
    if (existing?.status === "pagado") return { ok: false, message: "Este pedido ya fue cobrado." };
    if (!ticket.inventoryDeducted) {
      const result = applyTicketConsumption(ticket);
      if (!result.ok) return result;
    }
    const paidTicket = {
      ...ticket,
      status: "pagado",
      payment: { ...payment, paidAt: Date.now() },
      closedAt: Date.now(),
      total: Number(ticket.total ?? (ticket.items || []).reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0)) || 0,
    };
    setOrders((previous) => previous.map((order) => order.id === ticket.id ? paidTicket : order));
    if (ticket.type === "mesa" && ticket.tableId) setTables((previous) => previous.map((table) => table.id === ticket.tableId ? { ...table, status: "libre" } : table));
    setCashRegister((previous) => ({
      ...previous,
      movements: [...(previous.movements || []), { id: uid("mov"), ticketId: ticket.id, amount: paidTicket.total, method: payment.method, at: Date.now(), user: currentUser?.name || "Sistema" }],
    }));
    return { ok: true, ticket: paidTicket };
  };

  const closeCashRegister = (countedAmount) => {
    const movements = cashRegister.movements || [];
    const cashSales = movements.filter((movement) => movement.method === "efectivo").reduce((sum, movement) => sum + Number(movement.amount || 0), 0);
    const cardSales = movements.filter((movement) => movement.method === "tarjeta").reduce((sum, movement) => sum + Number(movement.amount || 0), 0);
    const expectedCash = Number(cashRegister.openingAmount || 0) + cashSales;
    const closing = {
      id: uid("cut"), openedAt: cashRegister.openedAt, closedAt: Date.now(), openedBy: cashRegister.openedBy,
      closedBy: currentUser?.name || "Sistema", openingAmount: Number(cashRegister.openingAmount || 0),
      cashSales, cardSales, totalSales: cashSales + cardSales, expectedCash,
      countedAmount: Number(countedAmount || 0), difference: Number(countedAmount || 0) - expectedCash,
      movements: [...movements],
    };
    setCashClosings((previous) => [closing, ...previous]);
    setCashRegister(DEFAULT_CASH_REGISTER);
    return closing;
  };

  const logRemoval = (entry) => setRemovedLog((previous) => [...previous, { id: uid("rm"), at: Date.now(), ...entry }]);
  const resetDemoData = () => { clearPersistentStorage(); window.location.reload(); };

  const value = {
    currentUser, setCurrentUser, users, setUsers: updateUsers,
    tables, setTables, products, setProducts, inventory, setInventory,
    customers, setCustomers, orders, setOrders, removedLog, logRemoval,
    cashRegister, setCashRegister, cashClosings, closeCashRegister,
    restaurantConfig, setRestaurantConfig, closeTicket, reserveTicketInventory, resetDemoData,
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
