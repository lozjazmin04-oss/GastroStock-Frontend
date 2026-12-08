import { useEffect, useRef, useState } from "react";

const STORAGE_PREFIX = "gastrostock:";

/**
 * usePersistentState funciona exactamente como useState, pero guarda el
 * valor en localStorage bajo la clave dada y lo recupera al montar.
 *
 * Esto es lo que hace que la información (mesas, pedidos, inventario,
 * configuración, etc.) sobreviva a un refresh del navegador mientras
 * no exista un backend real. Cuando se conecte la base de datos, este
 * hook se reemplaza por llamadas a la API sin cambiar la forma en que
 * los componentes leen/escriben el estado.
 */
export function usePersistentState(key, initialValue) {
  const fullKey = STORAGE_PREFIX + key;
  const [state, setState] = useState(() => {
    try {
      const raw = window.localStorage.getItem(fullKey);
      return raw !== null ? JSON.parse(raw) : initialValue;
    } catch (err) {
      console.warn(`No se pudo leer "${fullKey}" de localStorage`, err);
      return initialValue;
    }
  });

  const isFirstRun = useRef(true);
  useEffect(() => {
    try {
      window.localStorage.setItem(fullKey, JSON.stringify(state));
    } catch (err) {
      console.warn(`No se pudo guardar "${fullKey}" en localStorage`, err);
    }
  }, [fullKey, state]);

  return [state, setState];
}

// Borra todas las claves de GastroStock guardadas en este navegador.
// Se usa desde Configuración -> "Restablecer datos de demostración".
export function clearPersistentStorage() {
  Object.keys(window.localStorage)
    .filter((k) => k.startsWith(STORAGE_PREFIX))
    .forEach((k) => window.localStorage.removeItem(k));
}
