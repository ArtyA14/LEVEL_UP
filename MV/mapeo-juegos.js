/* MV — Mapeo compartido de juegos.
   Traduce un juego de Firestore (campos en ingles) al modelo en espanol
   que usan las vistas, junto con su oferta activa (si tiene).
   Lo comparten MV/inicio.js, MV/catalogo.js y MV/juego.js para no
   duplicar la funcion en tres archivos.
   Script clasico (no modulo): expone window.MapeoJuegos. */

function formatearPrecioComun(valor) {
  return "$" + Number(valor).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + " MXN";
}

function respaldoComun(texto) {
  return "https://placehold.co/300x420/1e1e2e/c7c9ff?text=" + encodeURIComponent(texto);
}

/* releaseDate puede venir como string "AAAA-MM-DD" (lo escribe el admin
   desde un input date) o como Timestamp de Firestore. Devuelve texto
   legible en espanol; si no se puede interpretar, regresa el texto tal cual. */
function fechaLegible(valor) {
  if (!valor) {
    return "";
  }
  if (typeof valor.toDate === "function") {
    return valor.toDate().toLocaleDateString("es-MX", {
      day: "2-digit", month: "long", year: "numeric"
    });
  }
  const texto = String(valor);
  const partes = texto.split("-");
  if (partes.length === 3) {
    const fecha = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
    if (!isNaN(fecha.getTime())) {
      return fecha.toLocaleDateString("es-MX", {
        day: "2-digit", month: "long", year: "numeric"
      });
    }
  }
  return texto;
}

/* Firestore (ingles) -> tu modelo (espanol).
   Firestore: title, coverUrl, platforms[], genres[], price...
   Tu vista:  titulo, imagen, plataforma, genero, precio, precioTexto...
   El descuento NO está en el juego, está en `offers`: si hay una
   oferta activa para este juego, se usa su discountPercent y su
   oldPrice como precio original. Sin oferta, descuento es 0.
   `enlace` sirve para que las tarjetas lleven al detalle (juego.html?id=...). */
function mapearJuegoFirestore(juego, oferta) {
  const precio = oferta ? Number(oferta.newPrice) || Number(juego.price) || 0 : Number(juego.price) || 0;
  const precioOriginal = oferta ? Number(oferta.oldPrice) || precio : precio;
  const descuento = oferta ? Number(oferta.discountPercent) || 0 : 0;
  const plataformas = Array.isArray(juego.platforms) ? juego.platforms : ["PC"];
  const generos = Array.isArray(juego.genres) ? juego.genres : [];
  const desarrollador = juego.developer || "";
  const distribuidor = juego.publisher || "";
  const fecha = fechaLegible(juego.releaseDate);
  return {
    id: juego.id,
    titulo: juego.title,
    enlace: "juego.html?id=" + encodeURIComponent(String(juego.id)),
    plataforma: plataformas.join(", "),
    plataformaCorta: plataformas.join(", "),
    genero: generos[0] || "",
    generos: generos,
    generosTexto: generos.join(" · "),
    hayGeneros: generos.length > 1,
    precio: precio,
    descuento: descuento,
    tieneDescuento: descuento > 0,
    descuentoTexto: "-" + descuento + "%",
    precioTexto: precio === 0 ? "Gratis" : formatearPrecioComun(precio),
    precioOriginalTexto: formatearPrecioComun(precioOriginal),
    imagen: juego.coverUrl || "",
    imagenRespaldo: respaldoComun(juego.title || "LEVEL_UP"),
    descripcion: juego.description || juego.shortDescription || "",
    desarrollador: desarrollador,
    distribuidor: distribuidor,
    fechaLanzamiento: fecha,
    hayDesarrollador: !!desarrollador,
    hayFecha: !!fecha,
    hayFicha: !!(desarrollador || distribuidor || fecha),
    ratingAvg: juego.ratingAvg ?? 0,
    ratingCount: juego.ratingCount ?? 0,
    reviewCount: juego.reviewCount ?? 0,
    ownersCount: juego.ownersCount ?? 0
  };
}

window.MapeoJuegos = {
  formatearPrecio: formatearPrecioComun,
  respaldo: respaldoComun,
  fechaLegible: fechaLegible,
  mapear: mapearJuegoFirestore
};
