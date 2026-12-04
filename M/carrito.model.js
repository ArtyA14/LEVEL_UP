/* M — Carrito local. No requiere Firestore ni procesa pagos reales. */

const CARRITO_LOCAL_KEY = "level_up_carrito";

function normalizarArticulo(item) {
  const cantidad = Math.max(1, Math.floor(Number(item.cantidad) || 1));
  const precio = Math.max(0, Number(item.precio) || 0);
  return {
    gameId: String(item.gameId || item.id || ""),
    titulo: String(item.titulo || "Juego"),
    precio: precio,
    portada: String(item.portada || ""),
    cantidad: cantidad
  };
}

export function obtenerCarrito() {
  try {
    const guardado = localStorage.getItem(CARRITO_LOCAL_KEY);
    const items = guardado ? JSON.parse(guardado) : [];
    return Array.isArray(items) ? items.filter((item) => item && (item.gameId || item.id)).map(normalizarArticulo) : [];
  } catch (error) {
    console.warn("No se pudo leer el carrito local", error);
    return [];
  }
}

export function guardarCarrito(items) {
  const limpios = Array.isArray(items)
    ? items.filter((item) => item && (item.gameId || item.id)).map(normalizarArticulo)
    : [];
  localStorage.setItem(CARRITO_LOCAL_KEY, JSON.stringify(limpios));
  window.dispatchEvent(new Event("level-up-carrito-actualizado"));
  return limpios;
}

export function agregarAlCarrito(juego) {
  if (!juego || juego.id === undefined || juego.id === null) {
    throw new Error("No se pudo identificar el juego.");
  }
  const items = obtenerCarrito();
  const id = String(juego.id);
  const existente = items.find((item) => item.gameId === id);
  if (existente) {
    existente.cantidad += 1;
  } else {
    items.push(normalizarArticulo({
      gameId: id,
      titulo: juego.titulo,
      precio: juego.precio,
      portada: juego.imagen || juego.portada,
      cantidad: 1
    }));
  }
  guardarCarrito(items);
  return items;
}

export function cambiarCantidad(gameId, cantidad) {
  const id = String(gameId);
  const nuevaCantidad = Math.floor(Number(cantidad) || 0);
  const items = obtenerCarrito()
    .map((item) => item.gameId === id ? { ...item, cantidad: nuevaCantidad } : item)
    .filter((item) => item.cantidad > 0);
  return guardarCarrito(items);
}

export function quitarDelCarrito(gameId) {
  const id = String(gameId);
  return guardarCarrito(obtenerCarrito().filter((item) => item.gameId !== id));
}

export function vaciarCarrito() {
  return guardarCarrito([]);
}

export function contarArticulos(items = obtenerCarrito()) {
  return items.reduce((total, item) => total + item.cantidad, 0);
}

export function obtenerTotal(items = obtenerCarrito()) {
  return items.reduce((total, item) => total + item.precio * item.cantidad, 0);
}
