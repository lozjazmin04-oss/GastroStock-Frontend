// src/services/aiAgentService.js
//
// Este servicio queda preparado para conectar una API real de IA
// (por ejemplo, la API de Anthropic) desde el backend.
//
// IMPORTANTE:
// - Nunca coloques una API Key real en el código del frontend.
// - En producción, este método debe hacer fetch a TU backend
//   (ej. POST /api/ai/ask), y es el backend quien —usando
//   process.env.AI_API_KEY— habla con el proveedor de IA.
//
// Ejemplo de uso futuro:
//
//   const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/ai/ask`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ question, context: { inventory, products, orders } }),
//   });
//   const data = await res.json();
//   return data.answer;

export async function askAgent(question) {
  // Placeholder: todavía no hay backend/API conectada.
  // No se generan respuestas falsas ni predeterminadas con apariencia de IA real;
  // solo se informa que la conexión está pendiente de configurarse.
  return Promise.resolve(
    "Esta es una interfaz de demostración. Cuando se conecte una API real de IA, aquí se generará una respuesta contextual basada en tu inventario, ventas, recetas y productos."
  );
}
