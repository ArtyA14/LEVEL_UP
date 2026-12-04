/* MV — ViewModel del Catalogo (adaptado a tu proyecto).
   Las tarjetas de V/catalogo.html enlazan al detalle (juego.html?id=...)
   con `href: enlace`; el campo `enlace` lo agrega MV/mapeo-juegos.js.
   Solo cambia la fuente de `todos`: primero tus juegos locales,
   y luego los de Firestore, mapeados a tus campos en español.

   Cambio clave: en tu versión original `todos` era un arreglo
   normal, y los computed (`resultados`, `destacado`, `generos`)
   no se volvían a calcular si `todos` cambiaba. Por eso ahora
   `todos` es un observable, y todos los computed leen
   `this.todos.get()`. Cuando Firestore llega, el motor repinta
   el destacado, los filtros, los chips y los resultados.

   Requisitos en tu proyecto:
   - M/firebase-config.js : el archivo completo, con `export const db`
   - M/games.model.js     : el modelo de Firestore
   - M/offers.model.js    : el modelo de ofertas (nuevo, cópialo también)
   - MV/mapeo-juegos.js   : el mapeo compartido (se carga antes que este)
   Con ofertas, el destacado vuelve a ser el de mayor descuento
   (The Witcher 3, -50%), y cada tarjeta muestra su precio original
   tachado y su descuento.
*/

/* El mapeo de Firestore al modelo en espanol vive en MV/mapeo-juegos.js
   (compartido con MV/inicio.js y MV/juego.js). Aqui solo se usa:
   MapeoJuegos.mapear(juego, oferta). Requiere que mapeo-juegos.js se
   cargue ANTES de este archivo en catalogo.html. */

class CatalogoViewModel {
  constructor() {
    // 1. Observable, para que los computed se recalculen al cambiar.
    this.todos = observable(GameRepository.obtenerTodos());

    this.query = observable("");
    this.plataforma = observable("Todas");
    this.genero = observable("Todos");
    this.mensaje = observable("");

    this.plataformas = ["Todas", "PC", "Playstation 5", "Xbox Series X/S", "Nintendo Switch 1", "Nintendo Switch 2"];

    // 2. Géneros y chips ahora son computed, porque dependen de `todos`.
    this.generos = computed(() => ["Todos"].concat(this._valoresUnicos("genero")));

    this.chipsGenero = computed(() => this.generos.get().map((nombre) => ({
      nombre: nombre,
      clase: computed(() => "filtro-chip" + (this.genero.get() === nombre ? " filtro-chip--activo" : ""))
    })));

    this.destacado = computed(() => this._elegirDestacado());
    this.hayDestacado = computed(() => !!this.destacado.get());
    this.resultados = computed(() => this._filtrar());
    this.resumen = computed(() => this.resultados.get().length + " juegos encontrados");
    this.sinResultados = computed(() => this.resultados.get().length === 0);
    this.hayMensaje = computed(() => this.mensaje.get().length > 0);

    // 3. Cargar desde Firestore y reemplazar los locales.
    this.cargarDesdeFirestore();
  }

  async cargarDesdeFirestore() {
    try {
      const juegosMod = await import("../M/games.model.js");
      const ofertasMod = await import("../M/offers.model.js");
      const juegos = await juegosMod.getGames({ max: 100 });
      if (!juegos || juegos.length === 0) {
        return; // se quedan los locales
      }
      // Ofertas activas (ya filtradas por fecha en getActiveOffers).
      // Si falla, se sigue sin ofertas, con descuento 0.
      let ofertasPorJuego = {};
      try {
        const ofertas = await ofertasMod.getActiveOffers(20);
        ofertas.forEach((o) => { ofertasPorJuego[o.gameId] = o; });
      } catch (e) {
        console.warn("No se pudieron cargar las ofertas, se muestran sin descuento", e);
      }
      this.todos.set(juegos.map((j) => MapeoJuegos.mapear(j, ofertasPorJuego[j.id])));
    } catch (error) {
      console.error("No se pudo cargar el catálogo desde Firestore, se queda el catálogo local", error);
    }
  }

  _elegirDestacado() {
    const todos = this.todos.get();
    return todos.reduce((mejor, juego) => {
      if (!juego.tieneDescuento) {
        return mejor;
      }
      return !mejor || juego.descuento > mejor.descuento ? juego : mejor;
    }, null) || todos[0];
  }

  _valoresUnicos(campo) {
    const vistos = [];
    this.todos.get().forEach((juego) => {
      if (vistos.indexOf(juego[campo]) === -1) {
        vistos.push(juego[campo]);
      }
    });
    return vistos;
  }

  _filtrar() {
    const texto = this.query.get().trim().toLowerCase();
    const plataforma = this.plataforma.get();
    const genero = this.genero.get();

    return this.todos.get().filter((juego) => {
      const titulo = String(juego.titulo || "").toLowerCase();
      const plataformas = String(juego.plataforma || "");
      return (texto === "" || titulo.indexOf(texto) !== -1) &&
        (plataforma === "Todas" || plataformas.indexOf(plataforma) !== -1) &&
        (genero === "Todos" || juego.genero === genero);
    });
  }

  limpiar() {
    this.query.set("");
    this.plataforma.set("Todas");
    this.genero.set("Todos");
  }

  elegirGenero(chip) {
    const nombre = chip && chip.nombre ? chip.nombre : "Todos";
    const repetido = this.genero.get() === nombre && nombre !== "Todos";
    this.genero.set(repetido ? "Todos" : nombre);
  }

  comprarDestacado() {
    const juego = this.destacado.get();
    if (juego) {
      this.comprar(juego);
    }
  }

  async comprar(juego) {
    if (!juego) {
      return;
    }
    try {
      const carrito = await import("../M/carrito.model.js");
      carrito.agregarAlCarrito(juego);
      this.mensaje.set("Agregado al carrito: " + juego.titulo + ".");
    } catch (error) {
      console.error("No se pudo agregar el juego al carrito", error);
      this.mensaje.set("No se pudo agregar el juego. Revisa el almacenamiento del navegador.");
    }
  }
}

// Por si MV/app.js lo busca como global.
window.CatalogoViewModel = CatalogoViewModel;
