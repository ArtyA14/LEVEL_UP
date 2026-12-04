// M/posts.model.js — Model: publicaciones de la comunidad, solo Firestore.
// Estructura: posts/{postId}
//   - El post guarda contadores (likesCount, commentsCount) para no
//     hacer una consulta por tarjeta (evita el N+1).
//   - Subcolección comments: posts/{postId}/comments/{commentId}.
//   - Subcolección likes: posts/{postId}/likes/{uid} (doc ID = uid, así
//     un usuario solo puede dar "me gusta" una vez).

import { db } from "./firebase-config.js";
import {
  collection, doc, getDocs, getDoc, addDoc, setDoc, updateDoc, deleteDoc,
  query, limit, where, collectionGroup, increment, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const postsRef = collection(db, "posts");

function fechaMillis(valor) {
  if (valor?.toMillis) return valor.toMillis();
  if (valor instanceof Date) return valor.getTime();
  return 0;
}

// Leer: lista de publicaciones, más recientes primero.
export async function getAllPosts(max = 100) {
  const snap = await getDocs(query(postsRef, limit(max)));
  const posts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  posts.sort((a, b) => fechaMillis(b.createdAt) - fechaMillis(a.createdAt));
  return posts;
}

// Crear: solo quien tiene sesión (también hay que ponerlo en las Reglas).
// gameId/gameTitle: juego del que habla la publicación (Fase E).
export async function createPost({ authorId, authorName, title, content, type, gameId, gameTitle }) {
  const ref = await addDoc(postsRef, {
    title: String(title || "").trim(),
    content: String(content || "").trim(),
    type: type || "discussion",
    gameId: gameId || "",
    gameTitle: gameTitle || "",
    authorId: authorId || "",
    authorName: authorName || "",
    likesCount: 0,
    commentsCount: 0,
    createdAt: serverTimestamp()
  });
  return ref.id;
}

// Borrar: el autor (o admin) según las reglas; ya existe en el panel admin.
export async function deletePost(postId) {
  await deleteDoc(doc(db, "posts", postId));
}

/* ===== LIKES =====
   Doc likes/{uid} + contador likesCount en el post. */

// ¿Este usuario ya dio me gusta en este post? (una sola lectura)
export async function hayLike(postId, uid) {
  const snap = await getDoc(doc(db, "posts", postId, "likes", uid));
  return snap.exists();
}

// Todos los posts que le gustan al usuario, en UNA sola consulta
// (collectionGroup "likes" filtrado por uid) para pintar el feed.
export async function getLikedPostIds(uid, max = 200) {
  const q = query(collectionGroup(db, "likes"), where("userId", "==", uid), limit(max));
  const snap = await getDocs(q);
  return snap.docs
    .map(d => (d.ref.parent && d.ref.parent.parent ? d.ref.parent.parent.id : null))
    .filter(Boolean);
}

export async function darLike(postId, uid) {
  await setDoc(doc(db, "posts", postId, "likes", uid), {
    userId: uid,
    createdAt: serverTimestamp()
  });
  await updateDoc(doc(db, "posts", postId), { likesCount: increment(1) });
}

export async function quitarLike(postId, uid) {
  await deleteDoc(doc(db, "posts", postId, "likes", uid));
  await updateDoc(doc(db, "posts", postId), { likesCount: increment(-1) });
}

/* ===== COMENTARIOS =====
   Subcolección posts/{postId}/comments. */

export async function getComments(postId, max = 100) {
  const snap = await getDocs(query(collection(db, "posts", postId, "comments"), limit(max)));
  const comentarios = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  comentarios.sort((a, b) => fechaMillis(a.createdAt) - fechaMillis(b.createdAt));
  return comentarios;
}

export async function addComment(postId, { authorId, authorName, content }) {
  const ref = await addDoc(collection(db, "posts", postId, "comments"), {
    content: String(content || "").trim(),
    authorId: authorId || "",
    authorName: authorName || "",
    createdAt: serverTimestamp()
  });
  await updateDoc(doc(db, "posts", postId), { commentsCount: increment(1) });
  return ref.id;
}

export async function deleteComment(postId, commentId) {
  await deleteDoc(doc(db, "posts", postId, "comments", commentId));
  await updateDoc(doc(db, "posts", postId), { commentsCount: increment(-1) });
}
