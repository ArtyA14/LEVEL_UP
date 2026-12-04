// M/firebase-config.js — Configuración de Firebase del proyecto LEVEL_UP.
// Proyecto: LEVEL-UP (level-up-41f05).
//
// La apiKey de Firebase Web es pública por diseño. La seguridad real depende
// de Firebase Auth y de las reglas de Firestore configuradas en la consola.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDZ1yMxOqQw7LSalyPqTe1q1SYEydsimTY",
  authDomain: "level-up-41f05.firebaseapp.com",
  projectId: "level-up-41f05",
  storageBucket: "level-up-41f05.firebasestorage.app",
  messagingSenderId: "801450563792",
  appId: "1:801450563792:web:68ce0cc4522e6f1354a6d5",
  measurementId: "G-L6B0EZ28CS"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
