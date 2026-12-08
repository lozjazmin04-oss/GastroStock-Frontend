import { jsPDF } from "jspdf";
import { money } from "./helpers.js";

export function printTicket(ticket, restaurant = {}) {
  const items = ticket.items || [];
  const estimatedLines = items.reduce((sum, item) => sum + Math.max(1, Math.ceil(String(item.name || "Producto").length / 28)), 0);
  const height = Math.max(135, 105 + items.length * 17 + estimatedLines * 4);
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: [80, height] });
  const center = 40;
  let y = 10;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(String(restaurant.name || "GastroStock POS"), center, y, { align: "center", maxWidth: 68 });
  y += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(String(ticket.label || "Pedido"), center, y, { align: "center", maxWidth: 68 });
  y += 5;
  doc.text(new Date(ticket.createdAt || Date.now()).toLocaleString("es-MX"), center, y, { align: "center" });
  y += 5;
  doc.text(`Ticket: ${String(ticket.id || "-")}`, 6, y);
  y += 4;
  doc.line(6, y, 74, y);
  y += 5;

  items.forEach((item) => {
    const qty = Math.max(0, Number(item.qty) || 0);
    const unitPrice = Math.max(0, Number(item.price) || 0);
    const lineTotal = unitPrice * qty;
    const nameLines = doc.splitTextToSize(String(item.name || "Producto"), 66);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(nameLines, 6, y);
    y += nameLines.length * 4;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(`${qty} x ${money(unitPrice)} c/u`, 6, y);
    doc.text(money(lineTotal), 74, y, { align: "right" });
    y += 7;
  });

  const total = Number(ticket.total ?? items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0), 0)) || 0;
  doc.line(6, y, 74, y);
  y += 7;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(`TOTAL ${money(total)}`, 74, y, { align: "right" });
  y += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  if (ticket.payment?.method) doc.text(`Forma de pago: ${ticket.payment.method}`, center, y, { align: "center" });
  y += 7;
  doc.text("¡Gracias por su compra!", center, y, { align: "center" });
  const safeId = String(ticket.id || "pedido").replace(/[^a-z0-9-_]/gi, "-");
  doc.save(`ticket-${safeId}.pdf`);
  return true;
}
