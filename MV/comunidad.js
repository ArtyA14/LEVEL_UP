/* MV — ViewModel de la pagina de Comunidad (V/comunidad.html).
   Feed de publicaciones: crear post, dar/quitar "me gusta", abrir los
   comentarios de un post, comentar y borrar lo propio.

   Estados por post: los datos viven en cada item de `posts`, y lo que
   depende de la vista (si los comentarios están abiertos, el texto del
   botón de like) es un computed que se recalcula solo. Cuando algo
   cambia (like, contador), se reemplaza UN item con _actualizarPost()
   y el motor repinta la lista.

   Requisitos en tu proyecto:
   - M/posts.model.js : createPost, getAllPosts, darLike/quitarLike,
                        getComments/addComment/deleteComment */

/* Etiquetas de tipo: mismos valores que espera MV/admin.js. */
function etiquetaTipo(tipo) {
  const tipos = {
    discussion: "Discusión",
    question: "Pregunta",
    guide: "Guía",
    screenshot: "Captura"
  };
  return tipos[tipo] || tipo || "General";
}

/* Fecha de un post o comentario: Timestamp de Firestore, Date o nada. */
function fechaComunidad(valor) {
  if (!valor) {
    return "";
  }
  const fecha = typeof valor.toDate === "function" ? valor.toDate()
    : (valor instanceof Date ? valor : null);
  if (!fecha) {
    return "";
  }
  return fecha.toLocaleDateString("es-MX", {
    day: "2-digit", month: "short", year: "numeric"
  });
}

class ComunidadViewModel {
  constructor() {
    // ===== Feed =====
    this.posts = observable([]);
    this.cargando = observable(true);
    this.mensaje = observable("");          // avisos globales (like, borrar)
    this.accionEnProceso = observable(false); // evita doble clic en like
    this.idsLikes = [];                    // posts que ya tienen mi like

    // ===== Crear post =====
    this.titulo = observable("");
    this.contenido = observable("");
    this.tipo = observable("discussion");
    this.juegoSeleccionado = observable("");   // gameId o "" (Fase E)
    this.juegosDisponibles = observable([]);  // [{valor, etiqueta}]
    this.enviando = observable(false);
    this.mensajePublicar = observable("");

    // ===== Comentarios (uno abierto a la vez) =====
    this.postAbierto = observable(null);
    this.comentarios = observable([]);
    this.cargandoComentarios = observable(false);
    this.nuevoComentario = observable("");
    this.enviandoComentario = observable(false);
    this.mensajeComentarios = observable("");

    // ===== Computeds =====
    this.haySesion = computed(() => !!AuthRepository.usuarioActual());
    this.sinSesion = computed(() => !this.haySesion.get());
    this.hayPosts = computed(() => this.posts.get().length > 0);
    this.sinPosts = computed(() => !this.cargando.get() && this.posts.get().length === 0);
    this.hayComentarios = computed(() => this.comentarios.get().length > 0);
    this.sinComentarios = computed(() =>
      !this.cargandoComentarios.get() && this.comentarios.get().length === 0);
    this.hayMensaje = computed(() => this.mensaje.get().length > 0);
    this.hayMensajePublicar = computed(() => this.mensajePublicar.get().length > 0);
    this.hayMensajeComentarios = computed(() => this.mensajeComentarios.get().length > 0);
    this.resumenPosts = computed(() => {
      const n = this.posts.get().length;
      return n + (n === 1 ? " publicación" : " publicaciones");
    });
    this.textoEnvio = computed(() =>
      this.enviando.get() ? "Publicando…" : "Publicar");

    // Tipos de publicación (los mismos que usa el panel de admin).
    this.tipos = [
      { valor: "discussion", etiqueta: "Discusión" },
      { valor: "question", etiqueta: "Pregunta" },
      { valor: "guide", etiqueta: "Guía" },
      { valor: "screenshot", etiqueta: "Captura" }
    ];

    this.cargar();
    this.cargarJuegos();
  }

  // Juegos de la tienda para el menú desplegable al crear un post.
  // Intenta Firestore (juegos activos a la venta) y si no responde,
  // usa el catálogo local para no dejar el select vacío.
  async cargarJuegos() {
    const placeholder = [{ valor: "", etiqueta: "Selecciona un juego…" }];
    try {
      const juegosMod = await import("../M/games.model.js");
      const juegos = await juegosMod.getGames({ max: 100 });
      if (juegos.length === 0) {
        throw new Error("catálogo vacío");
      }
      this.juegosDisponibles.set(placeholder.concat(
        juegos.map((j) => ({ valor: String(j.id), etiqueta: j.title || "(sin título)" }))
      ));
    } catch (error) {
      console.warn("No se pudo cargar el catálogo de Firestore, se usa el local", error);
      this.juegosDisponibles.set(placeholder.concat(
        GameRepository.obtenerTodos().map((j) => ({
          valor: String(j.id),
          etiqueta: j.title || j.titulo || "(sin título)"
        }))
      ));
    }
  }

  async cargar() {
    await this.cargarPosts();
    if (this.haySesion.get()) {
      await this.cargarLikes();
    }
  }

  async cargarPosts() {
    try {
      const modelo = await import("../M/posts.model.js");
      const lista = await modelo.getAllPosts();
      const usuario = AuthRepository.usuarioActual();
      this.posts.set(lista.map((p) => this.normalizarPost(p, usuario)));
    } catch (error) {
      console.warn("No se pudieron cargar las publicaciones", error);
    } finally {
      this.cargando.set(false);
    }
  }

  async cargarLikes() {
    const usuario = AuthRepository.usuarioActual();
    if (!usuario) {
      return;
    }
    try {
      const modelo = await import("../M/posts.model.js");
      this.idsLikes = await modelo.getLikedPostIds(usuario.uid);
      this._aplicarLikes();
    } catch (error) {
      // Si las reglas no permiten la consulta, el feed igual funciona:
      // el estado real se consulta al hacer clic en "me gusta".
      console.warn("No se pudieron leer tus likes", error);
    }
  }

  normalizarPost(post, usuario) {
    const vm = this;
    const id = post.id;
    const autor = post.authorId || "";
    const juegoId = post.gameId ? String(post.gameId) : "";
    return {
      id: id,
      title: post.title || "(sin título)",
      content: post.content || "",
      authorId: autor,
      authorName: post.authorName || "Usuario",
      tipoTexto: etiquetaTipo(post.type),
      fecha: fechaComunidad(post.createdAt),
      likesCount: Number(post.likesCount) || 0,
      commentsCount: Number(post.commentsCount) || 0,
      meGusta: this.idsLikes.indexOf(id) !== -1,
      esMio: !!usuario && usuario.uid === autor,
      // Juego del que habla el post (Fase E): chip con enlace al detalle.
      hayJuego: juegoId.length > 0,
      juegoTitulo: post.gameTitle || "",
      juegoEnlace: juegoId ? "juego.html?id=" + encodeURIComponent(juegoId) : "",
      // --- dependen de la vista, se recalculan solos ---
      abierto: computed(() => vm.postAbierto.get() === id),
      claseLike: computed(() => {
        const actual = vm._buscar(id);
        return "boton boton-suave post-like" +
          (actual && actual.meGusta ? " post-like--activo" : "");
      }),
      textoLike: computed(() => {
        const actual = vm._buscar(id);
        return ((actual && actual.meGusta) ? "♥ " : "♡ ") +
          (actual ? actual.likesCount : 0);
      }),
      textoComentarios: computed(() => {
        const actual = vm._buscar(id);
        const n = actual ? actual.commentsCount : 0;
        return vm.postAbierto.get() === id
          ? "Ocultar comentarios (" + n + ")"
          : "💬 Comentarios (" + n + ")";
      })
    };
  }

  _buscar(id) {
    return this.posts.get().find((p) => p.id === id) || null;
  }

  _actualizarPost(id, cambios) {
    this.posts.set(this.posts.get().map((p) =>
      p.id === id ? Object.assign({}, p, cambios) : p));
  }

  _aplicarLikes() {
    this.posts.set(this.posts.get().map((p) =>
      Object.assign({}, p, { meGusta: this.idsLikes.indexOf(p.id) !== -1 })));
  }

  /* ===== Crear post ===== */

  async crearPost() {
    const usuario = AuthRepository.usuarioActual();
    if (!usuario) {
      window.location.href = "login.html";
      return;
    }
    const titulo = this.titulo.get().trim();
    const contenido = this.contenido.get().trim();
    if (titulo.length < 5) {
      this.mensajePublicar.set("El título debe tener al menos 5 caracteres.");
      return;
    }
    if (contenido.length < 10) {
      this.mensajePublicar.set("La publicación debe tener al menos 10 caracteres.");
      return;
    }
    const juegoId = String(this.juegoSeleccionado.get() || "");
    if (!juegoId) {
      this.mensajePublicar.set("Selecciona el juego del que quieres hablar.");
      return;
    }
    if (this.enviando.get()) {
      return;
    }
    const juegoOpcion = this.juegosDisponibles.get()
      .find((opcion) => opcion.valor === juegoId);
    this.enviando.set(true);
    this.mensajePublicar.set("");
    try {
      const modelo = await import("../M/posts.model.js");
      await modelo.createPost({
        authorId: usuario.uid,
        authorName: usuario.displayName || usuario.username || usuario.email || "Usuario",
        title: titulo,
        content: contenido,
        type: this.tipo.get(),
        gameId: juegoId,
        gameTitle: juegoOpcion ? juegoOpcion.etiqueta : ""
      });
      this.titulo.set("");
      this.contenido.set("");
      this.tipo.set("discussion");
      this.juegoSeleccionado.set("");
      // XP de publicar (+10): no debe impedir ver el post si falla.
      const otorgado = await Experiencia.otorgar(Experiencia.PUNTOS.post, "post");
      this.mensajePublicar.set(
        "¡Publicación creada!" + Experiencia.texto(Experiencia.PUNTOS.post, !!otorgado)
      );
      await this.cargarPosts();
      if (this.haySesion.get()) {
        await this.cargarLikes();
      }
    } catch (error) {
      console.error("No se pudo crear la publicación", error);
      this.mensajePublicar.set("No se pudo crear la publicación.");
    } finally {
      this.enviando.set(false);
    }
  }

  async borrarPost(post) {
    if (!post) {
      return;
    }
    if (!window.confirm("¿Borrar la publicación \"" + post.title + "\"?")) {
      return;
    }
    try {
      const modelo = await import("../M/posts.model.js");
      await modelo.deletePost(post.id);
      if (this.postAbierto.get() === post.id) {
        this.postAbierto.set(null);
        this.comentarios.set([]);
      }
      this.posts.set(this.posts.get().filter((p) => p.id !== post.id));
      this.mensaje.set("Publicación borrada.");
    } catch (error) {
      console.error("No se pudo borrar la publicación", error);
      this.mensaje.set("No se pudo borrar la publicación.");
    }
  }

  /* ===== Likes ===== */

  async alternarLike(post) {
    if (!post || this.accionEnProceso.get()) {
      return;
    }
    const usuario = AuthRepository.usuarioActual();
    if (!usuario) {
      window.location.href = "login.html";
      return;
    }
    this.accionEnProceso.set(true);
    try {
      const modelo = await import("../M/posts.model.js");
      // Se consulta el estado real del like en este click: así funciona
      // aunque la carga inicial del feed no haya podido leer los likes.
      const yaDio = await modelo.hayLike(post.id, usuario.uid);
      if (yaDio) {
        await modelo.quitarLike(post.id, usuario.uid);
        this.idsLikes = this.idsLikes.filter((x) => x !== post.id);
        this._actualizarPost(post.id, {
          likesCount: Math.max(0, post.likesCount - 1),
          meGusta: false
        });
      } else {
        await modelo.darLike(post.id, usuario.uid);
        this.idsLikes.push(post.id);
        this._actualizarPost(post.id, {
          likesCount: post.likesCount + 1,
          meGusta: true
        });
      }
    } catch (error) {
      console.error("No se pudo actualizar el me gusta", error);
      this.mensaje.set("No se pudo actualizar tu \"me gusta\".");
    } finally {
      this.accionEnProceso.set(false);
    }
  }

  /* ===== Comentarios ===== */

  async toggleComentarios(post) {
    if (!post) {
      return;
    }
    if (this.postAbierto.get() === post.id) {
      this.postAbierto.set(null);
      return;
    }
    this.postAbierto.set(post.id);
    this.nuevoComentario.set("");
    this.mensajeComentarios.set("");
    await this._cargarComentarios(post.id);
  }

  async _cargarComentarios(postId) {
    this.comentarios.set([]);
    this.cargandoComentarios.set(true);
    try {
      const modelo = await import("../M/posts.model.js");
      const lista = await modelo.getComments(postId);
      const usuario = AuthRepository.usuarioActual();
      this.comentarios.set(lista.map((c) => ({
        id: c.id,
        content: c.content || "",
        authorId: c.authorId || "",
        authorName: c.authorName || "Usuario",
        inicial: (String(c.authorName || "U").trim()[0] || "U").toUpperCase(),
        fecha: fechaComunidad(c.createdAt),
        esMio: !!usuario && usuario.uid === (c.authorId || "")
      })));
    } catch (error) {
      console.warn("No se pudieron cargar los comentarios", error);
      this.mensajeComentarios.set("No se pudieron cargar los comentarios.");
    } finally {
      this.cargandoComentarios.set(false);
    }
  }

  async agregarComentario(post) {
    const usuario = AuthRepository.usuarioActual();
    if (!usuario) {
      window.location.href = "login.html";
      return;
    }
    if (!post) {
      return;
    }
    const texto = this.nuevoComentario.get().trim();
    if (texto.length < 2) {
      this.mensajeComentarios.set("Escribe un comentario más largo.");
      return;
    }
    if (this.enviandoComentario.get()) {
      return;
    }
    this.enviandoComentario.set(true);
    this.mensajeComentarios.set("");
    try {
      const modelo = await import("../M/posts.model.js");
      await modelo.addComment(post.id, {
        authorId: usuario.uid,
        authorName: usuario.displayName || usuario.username || usuario.email || "Usuario",
        content: texto
      });
      this.nuevoComentario.set("");
      this._actualizarPost(post.id, { commentsCount: post.commentsCount + 1 });
      await this._cargarComentarios(post.id);
      // XP de comentario (+5): solo aviso, no interrumpe la carga.
      const otorgado = await Experiencia.otorgar(Experiencia.PUNTOS.comentario, "comentario");
      if (otorgado) {
        this.mensajeComentarios.set(
          "Comentario publicado." + Experiencia.texto(Experiencia.PUNTOS.comentario, true)
        );
      }
    } catch (error) {
      console.error("No se pudo enviar el comentario", error);
      this.mensajeComentarios.set("No se pudo enviar el comentario.");
    } finally {
      this.enviandoComentario.set(false);
    }
  }

  async borrarComentario(comentario) {
    const postId = this.postAbierto.get();
    if (!postId || !comentario) {
      return;
    }
    if (!window.confirm("¿Borrar este comentario?")) {
      return;
    }
    try {
      const modelo = await import("../M/posts.model.js");
      await modelo.deleteComment(postId, comentario.id);
      const post = this._buscar(postId);
      if (post) {
        this._actualizarPost(postId, {
          commentsCount: Math.max(0, post.commentsCount - 1)
        });
      }
      await this._cargarComentarios(postId);
    } catch (error) {
      console.error("No se pudo borrar el comentario", error);
      this.mensajeComentarios.set("No se pudo borrar el comentario.");
    }
  }
}

// Por si MV/app.js lo busca como global.
window.ComunidadViewModel = ComunidadViewModel;
