// M/reviews.model.js — Model: reseñas de juegos, solo Firestore, nada de HTML.
// Estructura: games/{gameId}/reviews/{uid}
// Una reseña por usuario por juego (el ID del documento es el UID):
// "editar" es un upsert y así no se pueden duplicar reseñas.

import { db } from "./firebase-config.js";
import {
  collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc, query, limit,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

function reviewsRef(gameId) {
  return collection(db, "games", gameId, "reviews");
}

function fechaMillis(valor) {
  if (valor?.toMillis) return valor.toMillis();
  if (valor instanceof Date) return valor.getTime();
  return 0;
}

// Leer: todas las reseñas de un juego. Sin orderBy en la consulta para
// no pedir índice compuesto: se ordenan en JS por fecha descendente.
export async function getReviews(gameId, max = 100) {
  const snap = await getDocs(query(reviewsRef(gameId), limit(max)));
  const resenas = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  resenas.sort((a, b) => fechaMillis(b.createdAt) - fechaMillis(a.createdAt));
  return resenas;
}

// Leer: la reseña del usuario en este juego (o null si no ha reseñado).
export async function getMyReview(gameId, uid) {
  const snap = await getDoc(doc(db, "games", gameId, "reviews", uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// Guardar: crea o actualiza la reseña del usuario (upsert, doc ID = uid).
export async function guardarResena(gameId, uid, { userName, rating, comment }) {
  const ref = doc(db, "games", gameId, "reviews", uid);
  const snap = await getDoc(ref);
  const datos = {
    userId: uid,
    userName: userName || "",
    rating: Math.max(1, Math.min(5, Number(rating) || 0)),
    comment: String(comment || "").trim(),
    updatedAt: serverTimestamp()
  };
  if (snap.exists()) {
    await updateDoc(ref, datos);
  } else {
    await setDoc(ref, { ...datos, createdAt: serverTimestamp() });
  }
}

// Borrar: solo la reseña del propio usuario (o la que permitan las reglas).
export async function eliminarResena(gameId, uid) {
  await deleteDoc(doc(db, "games", gameId, "reviews", uid));
}
