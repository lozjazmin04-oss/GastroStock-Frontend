import React, { useState } from "react";
import { Bot, Send, Sparkles } from "lucide-react";
import { Card, Button } from "../components/ui/index.jsx";
import { COLORS } from "../utils/theme.js";
import { askAgent } from "../services/aiAgentService.js";

export default function AgenteIAPage() {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hola, soy el asistente de GastroStock. Aún no estoy conectado a un modelo de IA real — esta interfaz está lista para conectarse mediante variables de entorno (API Key, modelo y endpoint) en Configuración." },
  ]);
  const [input, setInput] = useState("");

  const send = async () => {
    if (!input.trim()) return;
    const question = input;
    setMessages((m) => [...m, { role: "user", text: question }]);
    setInput("");
    const answer = await askAgent(question);
    setMessages((m) => [...m, { role: "assistant", text: answer }]);
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="mb-4">
        <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: COLORS.text }}><Bot size={24} /> Agente de IA</h1>
        <p className="text-sm" style={{ color: COLORS.textMuted }}>Pregunta sobre inventario, ventas, recetas o el estado general del restaurante.</p>
      </div>
      <Card className="flex-1 flex flex-col min-h-0 p-0">
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className="max-w-[75%] px-4 py-2.5 rounded-2xl text-sm" style={{ background: m.role === "user" ? COLORS.navy : COLORS.bg, color: m.role === "user" ? "#fff" : COLORS.text }}>
                {m.text}
              </div>
            </div>
          ))}
        </div>
        <div className="p-4 border-t flex items-center gap-2" style={{ borderColor: COLORS.border }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Escribe tu pregunta..." className="flex-1 rounded-xl border px-4 py-2.5 text-sm outline-none" style={{ borderColor: COLORS.border }} />
          <Button variant="primary" onClick={send}><Send size={15} /></Button>
        </div>
      </Card>
      <div className="mt-4 p-4 rounded-xl flex items-start gap-3" style={{ background: COLORS.yellowSoft }}>
        <Sparkles size={16} style={{ color: "#8A6100", marginTop: 2 }} />
        <p className="text-xs" style={{ color: "#8A6100" }}>Configura la conexión a un modelo real (API Key, modelo, endpoint) desde <b>Configuración → Agente de IA</b>. Las claves nunca deben incluirse en el código: se leerán desde variables de entorno del backend.</p>
      </div>
    </div>
  );
}
