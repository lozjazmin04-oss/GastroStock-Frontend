import React, { useState } from "react";
import { Palette, Image as ImageIcon, Bot, Shield, UserPlus, Save, RotateCcw, Pencil } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { Button, Card, Badge, Input, Modal } from "../components/ui/index.jsx";
import { COLORS } from "../utils/theme.js";
import { uid } from "../utils/helpers.js";

const EMPTY_USER = { name: "", username: "", password: "", role: "empleado", status: "activo", avatarColor: "#2E5C8A" };

export default function ConfiguracionPage() {
  const { restaurantConfig, setRestaurantConfig, users, setUsers, currentUser, resetDemoData } = useApp();
  const [draft, setDraft] = useState(restaurantConfig);
  const [resetOpen, setResetOpen] = useState(false);
  const [userModal, setUserModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [userDraft, setUserDraft] = useState(EMPTY_USER);
  const [userError, setUserError] = useState("");
  const canManageUsers = ["admin", "dueño"].includes(currentUser?.role);
  const isAdmin = currentUser?.role === "admin";
  const palette = [{ key: "primary", label: "Color principal" }, { key: "sidebar", label: "Color de barra lateral" }, { key: "button", label: "Color de botones" }, { key: "background", label: "Color de fondo" }];
  const swatches = ["#132A46", "#0D1F36", "#1E3A5F", "#1C9A6C", "#E1454C", "#E3A008", "#F4F6F9", "#0F172A", "#3B5772"];

  const openNewUser = () => { setEditingId(null); setUserDraft(EMPTY_USER); setUserError(""); setUserModal(true); };
  const openEditUser = (user) => {
    if (user.protected) return;
    setEditingId(user.id);
    setUserDraft({ ...user, password: "" });
    setUserError("");
    setUserModal(true);
  };

  const saveUser = () => {
    const name = userDraft.name.trim();
    const username = userDraft.username.trim();
    if (!name || !username || (!editingId && !userDraft.password.trim())) { setUserError("Completa nombre, usuario y contraseña."); return; }
    if (users.some((user) => user.username.toLowerCase() === username.toLowerCase() && user.id !== editingId)) { setUserError("Ese nombre de usuario ya existe."); return; }
    if (editingId) {
      setUsers((previous) => previous.map((user) => user.id === editingId ? { ...user, name, username, role: userDraft.role, status: userDraft.status, avatarColor: userDraft.avatarColor, ...(userDraft.password.trim() ? { password: userDraft.password } : {}) } : user));
    } else {
      setUsers((previous) => [...previous, { ...userDraft, id: uid("user"), name, username, protected: false }]);
    }
    setUserModal(false);
  };

  const handleLogoUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setUserError("Selecciona un archivo de imagen válido."); return; }
    if (file.size > 1024 * 1024) { setUserError("La imagen debe pesar menos de 1 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => setDraft((previous) => ({ ...previous, logoImage: String(reader.result || "") }));
    reader.readAsDataURL(file);
  };

  return (
    <div className="p-6 space-y-5 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: COLORS.text }}>Configuración del restaurante</h1>
        <p className="text-sm" style={{ color: COLORS.textMuted }}>Administración del negocio y de sus usuarios.</p>
      </div>
      <Card className="p-4 flex items-center gap-3" style={{ background: COLORS.greenSoft, borderColor: "transparent" }}>
        <Save size={16} style={{ color: COLORS.green }} />
        <p className="text-xs font-medium" style={{ color: COLORS.green }}>La información se guarda automáticamente en este navegador.</p>
      </Card>

      {isAdmin && <>
        <Card className="p-5">
          <h3 className="font-bold mb-4">Identidad del negocio</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <Input label="Nombre del restaurante" value={draft.name || ""} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
            <Input label="Iniciales de logo" value={draft.logoInitial || "GC"} maxLength={2} onChange={(event) => setDraft({ ...draft, logoInitial: event.target.value.toUpperCase() })} />
          </div>
          <div className="mt-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl border flex items-center justify-center overflow-hidden" style={{ borderColor: COLORS.border, background: COLORS.bg }}>
              {draft.logoImage ? <img src={draft.logoImage} alt="Vista previa del logotipo" className="w-full h-full object-cover" /> : <ImageIcon size={22} style={{ color: COLORS.textMuted }} />}
            </div>
            <label className="text-xs font-semibold" style={{ color: COLORS.text }}>Foto o logotipo
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="block mt-2 text-xs" />
            </label>
          </div>
          <p className="text-xs mt-2" style={{ color: COLORS.textMuted }}>Imagen JPG, PNG o WEBP de máximo 1 MB.</p>
          <Button variant="primary" className="mt-4" onClick={() => setRestaurantConfig(draft)}>Guardar identidad</Button>
        </Card>
        <Card className="p-5">
          <h3 className="font-bold mb-4 flex items-center gap-2"><Palette size={17} /> Paleta de colores</h3>
          <div className="space-y-4">
            {palette.map((entry) => <div key={entry.key}>
              <p className="text-xs font-semibold mb-2" style={{ color: COLORS.textMuted }}>{entry.label}</p>
              <div className="flex items-center gap-2 flex-wrap">
                {swatches.map((color) => <button key={color} aria-label={`${entry.label} ${color}`} onClick={() => setDraft({ ...draft, [entry.key]: color })} className="w-8 h-8 rounded-lg border-2" style={{ background: color, borderColor: draft[entry.key] === color ? COLORS.navy : "transparent" }} />)}
                <span className="text-xs font-mono px-2 py-1 rounded-md" style={{ background: COLORS.bg, color: COLORS.textMuted }}>{draft[entry.key]}</span>
              </div>
            </div>)}
          </div>
          <Button variant="primary" className="mt-4" onClick={() => setRestaurantConfig(draft)}>Aplicar paleta</Button>
        </Card>
      </>}

      <Card className="p-5">
        <h3 className="font-bold mb-2 flex items-center gap-2"><Bot size={17} /> Agente de IA</h3>
        <p className="text-xs" style={{ color: COLORS.textMuted }}>Las credenciales del proveedor deben configurarse en el backend mediante variables de entorno. No escribas claves privadas en el frontend.</p>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h3 className="font-bold flex items-center gap-2"><Shield size={17} /> Usuarios y permisos</h3>
          {canManageUsers && <Button variant="green" onClick={openNewUser}><UserPlus size={15} /> Agregar usuario</Button>}
        </div>
        <p className="text-xs mt-1 mb-4" style={{ color: COLORS.textMuted }}>Admin y Dueño pueden crear y administrar usuarios. El perfil Admin controla también la identidad visual; el perfil Dueño administra la operación del negocio.</p>
        {!canManageUsers ? <p className="text-sm py-4 text-center" style={{ color: COLORS.textMuted }}>No tienes permisos para administrar usuarios.</p> : <div className="space-y-2">
          {users.map((user) => <div key={user.id} className="flex items-center justify-between gap-3 p-3 rounded-xl" style={{ background: COLORS.bg }}>
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0" style={{ background: user.avatarColor }}>{user.name?.[0] || "U"}</div>
              <div className="min-w-0"><p className="text-sm font-semibold truncate">{user.name}</p><p className="text-xs" style={{ color: COLORS.textMuted }}>{user.username} · {user.role === "admin" ? "Administrador" : user.role === "dueño" ? "Dueño del negocio" : "Trabajador"}</p></div>
              <Badge tone={user.status === "activo" ? "green" : "neutral"}>{user.status}</Badge>
            </div>
            {!user.protected && <Button size="sm" variant="outline" onClick={() => openEditUser(user)}><Pencil size={13} /> Editar</Button>}
          </div>)}
        </div>}
      </Card>

      <Card className="p-5">
        <p className="text-xs font-bold mb-1" style={{ color: COLORS.textMuted }}>ZONA DE RIESGO</p>
        <p className="text-xs mb-3" style={{ color: COLORS.textMuted }}>Borra todos los datos guardados en este navegador y regresa a los datos de demostración originales.</p>
        <Button variant="red" size="sm" onClick={() => setResetOpen(true)}><RotateCcw size={14} /> Restablecer datos de demostración</Button>
      </Card>

      <Modal open={userModal} onClose={() => setUserModal(false)} title={editingId ? "Editar usuario" : "Agregar usuario"} footer={<><Button variant="ghost" onClick={() => setUserModal(false)}>Cancelar</Button><Button variant="primary" onClick={saveUser}>Guardar usuario</Button></>}>
        <div className="space-y-3">
          <Input label="Nombre completo" value={userDraft.name} onChange={(event) => setUserDraft({ ...userDraft, name: event.target.value })} />
          <Input label="Nombre de usuario para iniciar sesión" value={userDraft.username} onChange={(event) => setUserDraft({ ...userDraft, username: event.target.value })} />
          <Input label={editingId ? "Nueva contraseña (dejar vacía para conservarla)" : "Contraseña"} type="password" value={userDraft.password} onChange={(event) => setUserDraft({ ...userDraft, password: event.target.value })} />
          <label className="block text-xs font-semibold">Rol<select value={userDraft.role} onChange={(event) => setUserDraft({ ...userDraft, role: event.target.value })} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" style={{ borderColor: COLORS.border }}><option value="empleado">Trabajador</option><option value="dueño">Dueño del negocio</option></select></label>
          <label className="block text-xs font-semibold">Estado<select value={userDraft.status} onChange={(event) => setUserDraft({ ...userDraft, status: event.target.value })} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" style={{ borderColor: COLORS.border }}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></label>
          {userError && <p role="alert" className="text-xs font-semibold" style={{ color: COLORS.red }}>{userError}</p>}
        </div>
      </Modal>
      <Modal open={resetOpen} onClose={() => setResetOpen(false)} title="¿Restablecer todos los datos?" footer={<><Button variant="ghost" onClick={() => setResetOpen(false)}>Cancelar</Button><Button variant="red" onClick={resetDemoData}>Sí, restablecer</Button></>}>
        <p className="text-sm" style={{ color: COLORS.textMuted }}>Esta acción borrará mesas, pedidos, inventario, clientes, usuarios y configuración guardados en este navegador, y no se puede deshacer.</p>
      </Modal>
    </div>
  );
}
