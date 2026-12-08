import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { Button, Input } from "../components/ui/index.jsx";
import { COLORS } from "../utils/theme.js";

export default function LoginScreen() {
  const { users, setCurrentUser, restaurantConfig } = useApp();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const found = users.find((u) => u.status === "activo" && u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password);
    if (found) { setCurrentUser(found); setError(""); }
    else setError("Usuario o contraseña incorrectos.");
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4" style={{ background: `linear-gradient(160deg, ${COLORS.navyDeep}, ${COLORS.navy} 60%, ${COLORS.accent})` }}>
      <div className="w-full max-w-4xl grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-2xl">
        <div className="hidden md:flex flex-col justify-between p-10" style={{ background: "rgba(255,255,255,0.04)" }}>
          <div className="flex items-center gap-2.5">
            {restaurantConfig.logoImage ? <img src={restaurantConfig.logoImage} alt="Logotipo" className="w-10 h-10 rounded-xl object-cover" /> : <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold" style={{ background: COLORS.green, color: "#fff" }}>{restaurantConfig.logoInitial || "GC"}</div>}
            <span className="text-white font-bold text-lg">{restaurantConfig.name || "GastroStock Café"}</span>
          </div>
          <div>
            <p className="text-white/90 text-2xl font-bold leading-snug">Punto de venta, inventario<br />y cocina, en un solo lugar.</p>
            <p className="text-white/70 text-sm mt-3">Inventario inteligente basado en recetas: cada venta descuenta automáticamente ingredientes y materiales.</p>
          </div>
          <div className="flex gap-6 text-white/70 text-xs">
            <div><p className="text-white font-bold text-lg">10</p>módulos</div>
            <div><p className="text-white font-bold text-lg">5</p>mesas activas</div>
            <div><p className="text-white font-bold text-lg">100%</p>navegable</div>
          </div>
        </div>
        <div className="bg-white p-10 flex flex-col justify-center">
          <h1 className="text-2xl font-bold" style={{ color: COLORS.text }}>Iniciar sesión</h1>
          <p className="text-sm mt-1 mb-6" style={{ color: COLORS.textMuted }}>Accede a tu panel de GastroStock POS</p>
          <form onSubmit={submit} className="space-y-4">
            <Input label="Usuario" placeholder="Ingresa tu usuario" value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />
            <div className="relative">
              <Input label="Contraseña" type={showPw ? "text" : "password"} placeholder="Ingresa tu contraseña" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-3 top-[34px]" style={{ color: COLORS.textMuted }} aria-label={showPw ? "Ocultar contraseña" : "Mostrar contraseña"}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {error && <p className="text-sm font-medium" role="alert" style={{ color: COLORS.red }}>{error}</p>}
            <Button type="submit" variant="primary" className="w-full" size="lg">Entrar</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
