/* MV — ViewModel de la pagina de detalle de un juego (V/juego.html).
   Lee el id de la URL (?id=...), busca el juego en Firestore junto con
   su oferta activa y lo deja en el observable `juego`. Si Firestore no
   responde (o el juego es del catálogo local), se apoya en
   GameRepository.obtenerTodos() para no dejar la pagina vacia.

   Tambien maneja:
   - Lista de deseos: users/{uid}/wishlist/{gameId} (requiere sesion).
   - Reseñas: games/{gameId}/reviews/{uid}, una por usuario (upsert).

   Requisitos en tu proyecto:
   - MV/mapeo-juegos.js : el mapeo compartido (se carga antes que este)
   - M/games.model.js   : getGameById(id)
   - M/offers.model.js  : getOfferForGame(gameId)
   - M/users.model.js   : getWishlistGameIds / addToWishlist / removeFromWishlist
   - M/reviews.model.js : getReviews / getMyReview / guardarResena / eliminarResena */

/* Fecha de una reseña: Timestamp de Firestore, Date o nada. */
function fechaResena(valor) {
  if (!valor) {
    return "";
  }
  const fecha = typeof valor.toDate === "function" ? valor.toDate()
    : (valor instanceof Date ? valor : null);
  if (!fecha) {
    return "";
  }
  return fecha.toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
}

class JuegoViewModel {
  constructor() {
    // ===== Juego =====
    this.juego = observable(null);
    this.cargando = observable(true);
    this.mensaje = observable("");

    this.hayJuego = computed(() => !!this.juego.get());
    this.noEncontrado = computed(() => !this.cargando.get() && !this.hayJuego.get());
    this.hayMensaje = computed(() => this.mensaje.get().length > 0);

    // ===== Lista de deseos =====
    this.enWishlist = observable(false);
    this.guardandoLista = observable(false);
    this.textoWishlist = computed(() =>
      this.enWishlist.get() ? "♥ En mi lista de deseos" : "♡ Lista de deseos");
    this.claseWishlist = computed(() =>
      "boton boton-fantasma boton-grande boton-lista" +
      (this.enWishlist.get() ? " boton-lista--activa" : ""));

    // ===== Reseñas =====
    this.resenas = observable([]);
    this.miResena = observable(null);
    this.calificacion = observable(5);
    this.comentario = observable("");
    this.enviando = observable(false);
    this.mensajeResena = observable("");

    // La sesion no cambia sin navegar (login es otra pagina), por eso
    // haySesion puede ser un computed simple sin dependencias reactivas.
    this.haySesion = computed(() => !!AuthRepository.usuarioActual());
    this.sinSesion = computed(() => !this.haySesion.get());
    this.tieneResena = computed(() => !!this.miResena.get());
    this.hayResenas = computed(() => this.resenas.get().length > 0);
    this.sinResenas = computed(() => this.resenas.get().length === 0);
    this.hayMensajeResena = computed(() => this.mensajeResena.get().length > 0);
    this.textoFormulario = computed(() =>
      this.tieneResena.get() ? "Edita tu reseña" : "Escribe una reseña");
    this.textoEnvio = computed(() =>
      this.enviando.get() ? "Guardando…" :
        (this.tieneResena.get() ? "Guardar cambios" : "Publicar reseña"));
    this.resumenResenas = computed(() => {
      const lista = this.resenas.get();
      if (lista.length === 0) {
        return "Aún no hay reseñas";
      }
      const suma = lista.reduce((total, r) => total + r.rating, 0);
      return (suma / lista.length).toFixed(1) + " ★ · " + lista.length +
        (lista.length === 1 ? " reseña" : " reseñas");
    });

    // Estrellas 1..5 del selector: cada una trae su clase calculada
    // segun la calificacion actual (mismo patron que los chips del catalogo).
    this.estrellas = [1, 2, 3, 4, 5].map((n) => ({
      n: n,
      etiqueta: n + (n === 1 ? " estrella" : " estrellas"),
      clase: computed(() => "estrella" + (n <= this.calificacion.get() ? " estrella--activa" : ""))
    }));

    this.id = new URLSearchParams(window.location.search).get("id") || "";
    this.cargar();
  }

  async cargar() {
    if (!this.id) {
      this.cargando.set(false);
      return;
    }

    // 1) Intento principal: Firestore (juego + oferta activa).
    try {
      const juegosMod = await import("../M/games.model.js");
      const ofertasMod = await import("../M/offers.model.js");
      const juego = await juegosMod.getGameById(this.id);
      if (juego) {
        let oferta = null;
        try {
          oferta = await ofertasMod.getOfferForGame(this.id);
        } catch (e) {
          console.warn("No se pudo cargar la oferta del juego, se muestra sin descuento", e);
        }
        this.mostrar(MapeoJuegos.mapear(juego, oferta));
        return;
      }
      // Si Firestore respondió pero el juego no existe, aún así se
      // intenta el respaldo local (por si el id es del catálogo semilla).
    } catch (error) {
      console.warn("No se pudo cargar el juego desde Firestore, se intenta el catálogo local", error);
    }

    // 2) Respaldo: catálogo local de M/modelo.js (ids numéricos).
    const local = GameRepository.obtenerTodos().find((g) => String(g.id) === String(this.id));
    if (local) {
      this.mostrar(local);
      return;
    }
    this.cargando.set(false);
  }

  mostrar(juego) {
    this.juego.set(juego);
    this.cargando.set(false);
    if (juego && juego.titulo) {
      document.title = juego.titulo + " — LEVEL_UP";
    }
    // Cargas paralelas: cada una avisa por su cuenta si falla.
    this.cargarResenas();
    this.cargarMiResena();
    this.verificarWishlist();
  }

  async comprar() {
    const juego = this.juego.get();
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

  /* ===== Lista de deseos ===== */

  async verificarWishlist() {
    const usuario = AuthRepository.usuarioActual();
    if (!usuario || !this.id) {
      return;
    }
    try {
      const users = await import("../M/users.model.js");
      const ids = await users.getWishlistGameIds(usuario.uid);
      this.enWishlist.set(ids.indexOf(String(this.id)) !== -1);
    } catch (error) {
      console.warn("No se pudo leer la lista de deseos", error);
    }
  }

  async alternarWishlist() {
    const juego = this.juego.get();
    if (!juego || this.guardandoLista.get()) {
      return;
    }
    const usuario = AuthRepository.usuarioActual();
    if (!usuario) {
      window.location.href = "login.html";
      return;
    }
    this.guardandoLista.set(true);
    const dentro = this.enWishlist.get();
    try {
      const users = await import("../M/users.model.js");
      if (dentro) {
        await users.removeFromWishlist(usuario.uid, String(juego.id));
        this.enWishlist.set(false);
        this.mensaje.set("Quitado de tu lista de deseos.");
      } else {
        await users.addToWishlist(usuario.uid, String(juego.id), {
          title: juego.titulo,
          coverUrl: juego.imagen
        });
        this.enWishlist.set(true);
        this.mensaje.set("Agregado a tu lista de deseos.");
      }
    } catch (error) {
      console.error("No se pudo actualizar la lista de deseos", error);
      this.mensaje.set("No se pudo actualizar tu lista de deseos.");
    } finally {
      this.guardandoLista.set(false);
    }
  }

  /* ===== Reseñas ===== */

  normalizarResena(resena) {
    const usuario = AuthRepository.usuarioActual();
    const rating = Math.max(1, Math.min(5, Number(resena.rating) || 0));
    const autor = resena.userId || resena.id;
    const nombre = resena.userName || "Usuario";
    return {
      id: resena.id,
      userId: autor,
      userName: nombre,
      inicial: (String(nombre).trim()[0] || "?").toUpperCase(),
      rating: rating,
      estrellasTexto: "★★★★★".slice(0, rating) + "☆☆☆☆☆".slice(0, 5 - rating),
      comment: resena.comment || "",
      fecha: fechaResena(resena.createdAt),
      esMia: !!usuario && usuario.uid === autor
    };
  }

  async cargarResenas() {
    if (!this.id) {
      return;
    }
    try {
      const reviews = await import("../M/reviews.model.js");
      const lista = await reviews.getReviews(this.id);
      this.resenas.set(lista.map((r) => this.normalizarResena(r)));
    } catch (error) {
      console.warn("No se pudieron cargar las reseñas", error);
    }
  }

  async cargarMiResena() {
    const usuario = AuthRepository.usuarioActual();
    if (!usuario || !this.id) {
      return;
    }
    try {
      const reviews = await import("../M/reviews.model.js");
      const mia = await reviews.getMyReview(this.id, usuario.uid);
      if (mia) {
        this.miResena.set(this.normalizarResena(mia));
        this.calificacion.set(Math.max(1, Math.min(5, Number(mia.rating) || 5)));
        this.comentario.set(mia.comment || "");
      }
    } catch (error) {
      console.warn("No se pudo leer tu reseña", error);
    }
  }

  elegirEstrella(estrella) {
    if (estrella && estrella.n) {
      this.calificacion.set(estrella.n);
      this.mensajeResena.set("");
    }
  }

  async enviarResena() {
    const usuario = AuthRepository.usuarioActual();
    if (!usuario) {
      window.location.href = "login.html";
      return;
    }
    const rating = Number(this.calificacion.get()) || 0;
    const comentario = this.comentario.get().trim();
    if (rating < 1 || rating > 5) {
      this.mensajeResena.set("Elige una calificación de 1 a 5 estrellas.");
      return;
    }
    if (comentario.length < 10) {
      this.mensajeResena.set("Tu reseña debe tener al menos 10 caracteres.");
      return;
    }
    if (this.enviando.get()) {
      return;
    }
    const eraNueva = !this.tieneResena.get();
    this.enviando.set(true);
    this.mensajeResena.set("");
    try {
      const reviews = await import("../M/reviews.model.js");
      const nombre = usuario.displayName || usuario.username || usuario.email || "Usuario";
      await reviews.guardarResena(this.id, usuario.uid, {
        userName: nombre,
        rating: rating,
        comment: comentario
      });
      await this.cargarResenas();
      await this.cargarMiResena();
      // XP solo al PUBLICAR reseña nueva (+20); editar no vuelve a dar XP.
      let xpTexto = "";
      if (eraNueva) {
        const otorgado = await Experiencia.otorgar(Experiencia.PUNTOS.resena, "reseña");
        xpTexto = Experiencia.texto(Experiencia.PUNTOS.resena, !!otorgado);
      }
      this.mensajeResena.set((eraNueva
        ? "¡Reseña publicada! Gracias por compartirla."
        : "Reseña actualizada.") + xpTexto);
    } catch (error) {
      console.error("No se pudo guardar la reseña", error);
      this.mensajeResena.set("No se pudo guardar la reseña. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      this.enviando.set(false);
    }
  }

  editarResena() {
    const mia = this.miResena.get();
    if (!mia) {
      return;
    }
    this.calificacion.set(mia.rating);
    this.comentario.set(mia.comment);
    this.mensajeResena.set("");
    const formulario = document.querySelector(".resena-form");
    if (formulario && typeof formulario.scrollIntoView === "function") {
      formulario.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  async eliminarResena() {
    const usuario = AuthRepository.usuarioActual();
    if (!usuario || !this.id) {
      return;
    }
    if (!window.confirm("¿Borrar tu reseña de este juego?")) {
      return;
    }
    try {
      const reviews = await import("../M/reviews.model.js");
      await reviews.eliminarResena(this.id, usuario.uid);
      this.miResena.set(null);
      this.calificacion.set(5);
      this.comentario.set("");
      this.mensajeResena.set("Reseña borrada.");
      await this.cargarResenas();
    } catch (error) {
      console.error("No se pudo borrar la reseña", error);
      this.mensajeResena.set("No se pudo borrar la reseña.");
    }
  }
}

// Por si MV/app.js lo busca como global.
window.JuegoViewModel = JuegoViewModel;
