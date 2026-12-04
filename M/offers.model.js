// M/offers.model.js — Model: solo habla con Firestore, nada de HTML aquí.
// Descuentos: offers/{offerId}
// El precio base siempre queda en games; la oferta es temporal y se activa
// o desactiva sin tocar el juego.

import { db } from "./firebase-config.js";
import {
  collection, doc, getDocs, getDoc, addDoc, updateDoc,
  query, where, limit, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const offersRef = collection(db, "offers");

function aFecha(valor) {
  if (!valor) return null;
  if (typeof valor.toDate === "function") return valor.toDate();
  if (valor instanceof Date) return valor;
  const fecha = new Date(valor);
  return isNaN(fecha.getTime()) ? null : fecha;
}

// Una oferta está vigente si ya comenzó y todavía no termina.
// Las fechas pueden venir como Timestamp de Firestore o como Date.
function ofertaVigente(oferta, ahora = new Date()) {
  const inicio = aFecha(oferta.startDate);
  const fin = aFecha(oferta.endDate);
  if (inicio && inicio > ahora) return false;
  if (fin && fin < ahora) return false;
  return true;
}

// Leer: ofertas activas y vigentes. El filtro de fechas se hace en JS
// (no en la consulta) para no necesitar un índice compuesto en Firestore.
export async function getActiveOffers(max = 20) {
  const q = query(offersRef, where("isActive", "==", true), limit(max));
  const snap = await getDocs(q);
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .filter(o => ofertaVigente(o))
    .sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
}

// Leer: la mejor oferta vigente de un juego, si tiene alguna.
// Se revisan todas las ofertas activas del juego porque puede haber
// varias y la primera no necesariamente es la vigente o la mejor.
export async function getOfferForGame(gameId) {
  const q = query(
    offersRef,
    where("gameId", "==", gameId),
    where("isActive", "==", true)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .filter(o => ofertaVigente(o))
    .sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0))[0] || null;
}

export async function getAllOffers() {
  const snap = await getDocs(offersRef);
  const ofertas = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  ofertas.sort((a, b) => {
    const fa = a.createdAt?.toMillis?.() ?? 0;
    const fb = b.createdAt?.toMillis?.() ?? 0;
    return fb - fa;
  });
  return ofertas;
}

// Crear: solo admin (también hay que ponerlo en las Reglas).
// startDate y endDate son objetos Date de JS.
export async function createOffer({ gameId, gameTitle = "", coverUrl = "", oldPrice, newPrice, startDate, endDate }) {
  if (newPrice >= oldPrice) {
    throw new Error("El precio con descuento debe ser menor que el precio base.");
  }
  const discountPercent = Math.round((1 - newPrice / oldPrice) * 100);
  const ref = await addDoc(offersRef, {
    gameId, gameTitle, coverUrl, oldPrice, newPrice, discountPercent,
    startDate, endDate,
    isActive: true,
    createdAt: serverTimestamp()
  });
  return ref.id;
}

// Actualizar y desactivar: solo admin
export async function updateOffer(id, data) {
  await updateDoc(doc(db, "offers", id), data);
}

export async function deactivateOffer(id) {
  await updateDoc(doc(db, "offers", id), { isActive: false });
}

export async function reactivarOffer(id) {
  await updateDoc(doc(db, "offers", id), { isActive: true });
}

// Helper sin Firestore: precio que se muestra en la vista.
// Devuelve { price, oldPrice, discountPercent } o solo { price } si no hay oferta.
export function getEffectivePrice(game, offer) {
  if (!offer) return { price: game.price };
  return {
    price: offer.newPrice,
    oldPrice: offer.oldPrice,
    discountPercent: offer.discountPercent
  };
}
