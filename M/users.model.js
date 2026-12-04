import { db } from "./firebase-config.js";
import {
  collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

function userDoc(uid) {
  return doc(db, "users", uid);
}

export async function getUserById(uid) {
  const snap = await getDoc(userDoc(uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function getAllUsers() {
  const snap = await getDocs(collection(db, "users"));
  const usuarios = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  usuarios.sort((a, b) =>
    String(a.username || a.email || "").localeCompare(String(b.username || b.email || ""), "es")
  );
  return usuarios;
}

export async function setUserRole(uid, role) {
  if (role !== "user" && role !== "admin") {
    throw new Error("Rol no válido.");
  }
  await updateDoc(userDoc(uid), { role, updatedAt: serverTimestamp() });
}

export async function setUserActive(uid, isActive) {
  await updateDoc(userDoc(uid), { isActive: !!isActive, updatedAt: serverTimestamp() });
}

export async function createUserProfile(uid, datos = {}) {
  const username = (datos.username || "").trim();
  const perfil = {
    ...datos,
    username,
    displayName: datos.displayName || username,
    email: datos.email || "",
    photoURL: datos.photoURL || "",
    bio: datos.bio || "",
    birthDate: datos.birthDate || "",
    country: datos.country || "",
    termsAccepted: datos.termsAccepted === true,
    termsAcceptedAt: datos.termsAccepted ? serverTimestamp() : null,
    role: datos.role || "user",
    level: datos.level || 1,
    xp: datos.xp || 0,
    favoriteGenres: datos.favoriteGenres || [],
    isActive: datos.isActive !== false,
    createdAt: datos.createdAt || serverTimestamp(),
    updatedAt: serverTimestamp()
  };
  await setDoc(userDoc(uid), perfil, { merge: true });
  return getUserById(uid);
}

export async function updateUserProfile(uid, datos = {}) {
  await updateDoc(userDoc(uid), {
    ...datos,
    updatedAt: serverTimestamp()
  });
  return getUserById(uid);
}

/* ===== EXPERIENCIA (Fase E) =====
   Nivel = floor(xp / 100) + 1. Se lee el XP actual, se suman los puntos
   y se recalcula el nivel en la misma escritura. */
export async function sumarXp(uid, puntos) {
  const snap = await getDoc(userDoc(uid));
  if (!snap.exists()) return null;
  const xp = (Number(snap.data().xp) || 0) + Math.max(0, Number(puntos) || 0);
  const level = Math.floor(xp / 100) + 1;
  await updateDoc(userDoc(uid), { xp, level, updatedAt: serverTimestamp() });
  return { xp, level };
}

/* ===== LISTA DE DESEOS =====
   Subcolección users/{uid}/wishlist/{gameId}: el ID del documento es
   el gameId, así un juego no se puede repetir en la lista. */

// Leer: ids de los juegos en la lista de deseos del usuario.
export async function getWishlistGameIds(uid) {
  const snap = await getDocs(collection(db, "users", uid, "wishlist"));
  return snap.docs.map(d => d.id);
}

function fechaMillis(valor) {
  if (valor?.toMillis) return valor.toMillis();
  if (valor instanceof Date) return valor.getTime();
  return 0;
}

// Leer: la lista completa (título, portada, gameId) para el perfil.
// Sin orderBy: se ordena en JS por fecha de agregado, descendente.
export async function getWishlist(uid) {
  const snap = await getDocs(collection(db, "users", uid, "wishlist"));
  const items = snap.docs.map(d => ({ gameId: d.id, ...d.data() }));
  items.sort((a, b) => fechaMillis(b.addedAt) - fechaMillis(a.addedAt));
  return items;
}

// Agregar: guarda también título y portada para mostrar la lista
// sin tener que leer cada juego de Firestore.
export async function addToWishlist(uid, gameId, datos = {}) {
  await setDoc(doc(db, "users", uid, "wishlist", gameId), {
    gameId,
    title: datos.title || "",
    coverUrl: datos.coverUrl || "",
    addedAt: serverTimestamp()
  });
}

// Quitar: borra el documento del juego en la lista.
export async function removeFromWishlist(uid, gameId) {
  await deleteDoc(doc(db, "users", uid, "wishlist", gameId));
}
