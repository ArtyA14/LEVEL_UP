/* MV — ViewModel de la pagina de Inicio (adaptado a tu proyecto).
   Las tarjetas de V/index.html son enlaces al detalle (juego.html?id=...)
   gracias al campo `enlace` que agrega MV/mapeo-juegos.js.
   Solo cambia la fuente de `destacados`: primero pone tus 4 juegos
   locales para que no se vea vacío, y luego los reemplaza con los
   juegos de Firestore, mapeados a tus campos en español.

   Tu motor (motor.js) vuelve a pintar la lista solo cuando el
   observable cambia, por eso `destacados` ahora es observable([]),
   no un arreglo normal. Si fuera un arreglo normal, el cambio
   después de cargar Firestore no se vería.

   Requisitos en tu proyecto:
   - M/firebase-config.js : el archivo completo, con `export const db`
   - M/games.model.js     : el modelo de Firestore (ya actualizado)
   - MV/mapeo-juegos.js   : el mapeo compartido (se carga antes que este)
*/

/* El mapeo de Firestore al modelo en espanol vive en MV/mapeo-juegos.js
   (compartido con MV/catalogo.js y MV/juego.js). Aqui solo se usa:
   MapeoJuegos.mapear(juego, oferta). Requiere que mapeo-juegos.js se
   cargue ANTES de este archivo en index.html. */

class InicioViewModel {
  constructor() {
    // 1. Observable vacío, para que el motor se suscriba y repinte al cambiar.
    this.destacados = observable([]);

    // 2. Respaldo inmediato: tus 4 juegos locales, por si Firestore tarda o falla.
    this.destacados.set(GameRepository.obtenerTodos().slice(0, 4));

    // 3. Cargar desde Firestore y reemplazar.
    this.cargarDesdeFirestore();
  }

  async cargarDesdeFirestore() {
    try {
      // import() dinámico: este archivo es un script clásico, no un módulo.
      // La ruta se resuelve desde V/index.html, por eso es ../M/...
      const juegosMod = await import("../M/games.model.js");
      const ofertasMod = await import("../M/offers.model.js");
      // Primero los marcados como destacados en el admin; si no hay,
      // se muestran los mejor calificados para no dejar el inicio vacío.
      let juegos = await juegosMod.getGames({ onlyFeatured: true, max: 4 });
      if (!juegos || juegos.length === 0) {
        juegos = await juegosMod.getGames({ max: 4 });
      }
      if (!juegos || juegos.length === 0) {
        return; // se quedan los locales
      }
      let ofertasPorJuego = {};
      try {
        const ofertas = await ofertasMod.getActiveOffers(20);
        ofertas.forEach((o) => { ofertasPorJuego[o.gameId] = o; });
      } catch (e) {
        console.warn("No se pudieron cargar las ofertas, se muestran sin descuento", e);
      }
      this.destacados.set(juegos.map((j) => MapeoJuegos.mapear(j, ofertasPorJuego[j.id])));
    } catch (error) {
      console.error("No se pudo cargar Destacados desde Firestore, se queda el catálogo local", error);
    }
  }
}

// Por si MV/app.js lo busca como global.
window.InicioViewModel = InicioViewModel;
