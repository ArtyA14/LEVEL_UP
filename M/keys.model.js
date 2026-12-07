// M/keys.model.js — Model de las keys de juego.
// Cada juego guarda sus keys en la subcolección games/{gameId}/keys.
// Una key disponible es la que tiene used === false. En esta simulación
// las keys no se consumen al comprar: el admin las administra y el
// checkout solo muestra una.

import { db } from "./firebase-config.js";
import {
  collection, doc, getDocs, getCountFromServer, addDoc, deleteDoc,
  query, where, limit, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

function keysRef(gameId) {
  return collection(db, "games", gameId, "keys");
}

// Leer keys de un juego. Por defecto solo las disponibles.
export async function getKeys(gameId, { soloDisponibles = true, max = 100 } = {}) {
  const base = keysRef(gameId);
  const q = soloDisponibles
    ? query(base, where("used", "==", false), limit(max))
    : query(base, limit(max));
  const snap = await getDocs(q);
  const keys = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  keys.sort((a, b) => String(a.code || "").localeCompare(String(b.code || ""), "es"));
  return keys;
}

// Contar cuántas keys disponibles tiene un juego, sin descargar los documentos.
export async function getKeysCount(gameId) {
  const q = query(keysRef(gameId), where("used", "==", false));
  const snap = await getCountFromServer(q);
  return snap.data().count;
}

// Agregar una lista de códigos. Ignora vacíos y repetidos dentro del lote.
// Devuelve cuántas keys se agregaron.
export async function addKeys(gameId, codigos) {
  const limpios = [];
  const vistos = new Set();
  (Array.isArray(codigos) ? codigos : []).forEach((codigo) => {
    const texto = String(codigo || "").trim();
    if (!texto || vistos.has(texto)) {
      return;
    }
    vistos.add(texto);
    limpios.push(texto);
  });
  if (!limpios.length) {
    return 0;
  }

  const existentes = await getKeys(gameId, { soloDisponibles: false, max: 1000 });
  const yaEstan = new Set(existentes.map((key) => String(key.code || "").trim()));
  const nuevas = limpios.filter((codigo) => !yaEstan.has(codigo));

  await Promise.all(nuevas.map((codigo) => addDoc(keysRef(gameId), {
    code: codigo,
    used: false,
    usedBy: null,
    usedAt: null,
    createdAt: serverTimestamp()
  })));

  return nuevas.length;
}

// Borrar una key por su id de documento.
export async function deleteKey(gameId, keyId) {
  await deleteDoc(doc(db, "games", gameId, "keys", keyId));
}
