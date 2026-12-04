/* MV — ViewModel de la pagina de Cuenta (perfil del usuario con sesion).
   Muestra identidad, nivel/XP, datos, generos favoritos y bio, y permite
   editarlos con updateUserProfile (M/users.model.js). */

const GENEROS_CUENTA = [
  { valor: "Accion", etiqueta: "Acción" },
  { valor: "Aventura", etiqueta: "Aventura" },
  { valor: "Carreras", etiqueta: "Carreras" },
  { valor: "RPG", etiqueta: "RPG" },
  { valor: "Sandbox", etiqueta: "Sandbox" },
  { valor: "Shooter", etiqueta: "Shooter" },
  { valor: "Simulacion", etiqueta: "Simulación" }
];

/* Meta visual de la barra de experiencia. El proyecto no tiene una curva
   de progresion, asi que la barra solo representa el XP guardado (0-100). */
const XP_META_NIVEL = 100;
const BIO_MAX = 280;

function calcularEdadCuenta(fechaISO) {
  const partes = String(fechaISO || "").split("-");
  if (partes.length !== 3) {
    return null;
  }
  const anio = Number(partes[0]);
  const mes = Number(partes[1]);
  const dia = Number(partes[2]);
  if (!anio || !mes || !dia) {
    return null;
  }
  const nacimiento = new Date(anio, mes - 1, dia);
  if (isNaN(nacimiento.getTime())) {
    return null;
  }
  const hoy = new Date();
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const diferenciaMes = hoy.getMonth() - nacimiento.getMonth();
  if (diferenciaMes < 0 || (diferenciaMes === 0 && hoy.getDate() < nacimiento.getDate())) {
    edad--;
  }
  return edad >= 0 ? edad : null;
}

/* createdAt llega como Timestamp de Firestore al leer el perfil. */
function formatearMiembroDesde(valor) {
  if (!valor) {
    return "Sin especificar";
  }
  const fecha = typeof valor.toDate === "function" ? valor.toDate() : new Date(valor);
  if (isNaN(fecha.getTime())) {
    return "Sin especificar";
  }
  return new Intl.DateTimeFormat("es-MX", { month: "long", year: "numeric" }).format(fecha);
}

function normalizarBio(valor) {
  return String(valor || "").trim().slice(0, BIO_MAX);
}

function claveFotoPerfil(uid) {
  return "level_up_foto_perfil_" + String(uid || "anonimo");
}

function leerFotoPerfil(uid) {
  try {
    return localStorage.getItem(claveFotoPerfil(uid)) || "";
  } catch (error) {
    console.warn("No se pudo leer la foto de perfil local", error);
    return "";
  }
}

function comprimirFotoPerfil(archivo) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onerror = () => reject(new Error("No se pudo leer la imagen."));
    lector.onload = () => {
      const imagen = new Image();
      imagen.onerror = () => reject(new Error("El archivo no contiene una imagen válida."));
      imagen.onload = () => {
        const escala = Math.min(1, 512 / Math.max(imagen.width, imagen.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(imagen.width * escala));
        canvas.height = Math.max(1, Math.round(imagen.height * escala));
        const contexto = canvas.getContext("2d");
        if (!contexto) {
          reject(new Error("No se pudo procesar la imagen."));
          return;
        }
        contexto.fillStyle = "#101820";
        contexto.fillRect(0, 0, canvas.width, canvas.height);
        contexto.drawImage(imagen, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      imagen.src = lector.result;
    };
    lector.readAsDataURL(archivo);
  });
}

class CuentaViewModel {
  constructor() {
    const usuario = AuthRepository.usuarioActual();

    if (!usuario) {
      window.location.href = "login.html";
      return;
    }

    this.usuario = usuario;
    const nombre = usuario.displayName || usuario.username || usuario.email || "";
    this.nombre = nombre;
    this.email = usuario.email || "";
    this.inicial = (nombre || "?").charAt(0).toUpperCase();
    this.totalJuegos = observable(GameRepository.obtenerTodos().length);
    this.esAdmin = usuario.role === "admin";
    this.cargarTotalJuegos();

    this.username = usuario.username || "";
    this.usuarioTexto = this.username ? "@" + this.username : "";
    this.tieneUsuario = this.usuarioTexto.length > 0;

    const xp = Number(usuario.xp);
    this.xp = xp > 0 ? xp : 0;
    // Nivel = floor(xp/100)+1 (misma formula que M/users.model.js sumarXp).
    this.nivel = Math.floor(this.xp / XP_META_NIVEL) + 1;
    this.xpTexto = new Intl.NumberFormat("es-MX").format(this.xp) + " XP";
    // La barra muestra el avance DENTRO del nivel actual (0-100).
    this.xpPorcentaje = this.xp % XP_META_NIVEL;
    this.estiloXp = "width: " + this.xpPorcentaje + "%";

    this.miembroDesde = formatearMiembroDesde(usuario.createdAt);

    this.paisGuardado = observable(usuario.country || "");
    this.generosGuardados = observable(
      Array.isArray(usuario.favoriteGenres) ? usuario.favoriteGenres.slice() : []
    );
    this.bioGuardada = observable(normalizarBio(usuario.bio));

    this.paisTexto = computed(() => this.paisGuardado.get() || "Sin especificar");
    this.edadTexto = computed(() => {
      const edad = calcularEdadCuenta(this.usuario.birthDate);
      return edad === null ? "Sin especificar" : edad + " años";
    });
    this.generosVisibles = computed(() => GENEROS_CUENTA
      .filter((genero) => this.generosGuardados.get().indexOf(genero.valor) !== -1)
      .map((genero) => ({ etiqueta: genero.etiqueta })));
    this.sinGeneros = computed(() => this.generosVisibles.get().length === 0);
    this.bioTexto = computed(() => this.bioGuardada.get() || "Todavía no has escrito una bio.");

    this.editando = observable(false);
    this.guardando = observable(false);
    this.error = observable("");
    this.textoGuardar = computed(() => this.guardando.get() ? "Guardando…" : "Guardar cambios");
    this.paisEdicion = observable(usuario.country || "");
    this.bioEdicion = observable(normalizarBio(usuario.bio));
    this.fotoUrl = observable(leerFotoPerfil(usuario.uid));
    this.tieneFoto = computed(() => this.fotoUrl.get().length > 0);
    this.sinFoto = computed(() => !this.tieneFoto.get());
    this.mensajeFoto = observable("");
    this.seleccionados = observable(
      Array.isArray(usuario.favoriteGenres) ? usuario.favoriteGenres.slice() : []
    );

    // ===== Sobre ti: edicion rapida de la bio (Fase E) =====
    this.editandoBio = observable(false);
    this.guardandoBio = observable(false);
    this.bioNueva = observable(normalizarBio(usuario.bio));
    this.errorBio = observable("");
    this.sinEdicionBio = computed(() => !this.editandoBio.get());
    this.textoGuardarBio = computed(() =>
      this.guardandoBio.get() ? "Guardando…" : "Guardar bio");

    // ===== Lista de deseos (Fase E) =====
    this.verWishlist = observable(false);
    this.cargandoWishlist = observable(false);
    this.wishlist = observable([]);
    this.errorWishlist = observable("");
    this.hayWishlist = computed(() => this.wishlist.get().length > 0);
    this.sinWishlist = computed(() =>
      !this.cargandoWishlist.get() && this.wishlist.get().length === 0);
    this.textoWishlist = computed(() =>
      this.verWishlist.get() ? "Ocultar lista de deseos" : "Ver lista de deseos");
    this.chips = computed(() => GENEROS_CUENTA.map((genero) => {
      const vm = this;
      return {
        valor: genero.valor,
        etiqueta: genero.etiqueta,
        clase: computed(() =>
          "filtro-chip" + (vm.seleccionados.get().indexOf(genero.valor) !== -1 ? " filtro-chip--activo" : "")
        ),
        alternar: function () {
          vm.alternar(genero.valor);
        }
      };
    }));

    const entradaFoto = document.getElementById("entradaFotoPerfil");
    if (entradaFoto) {
      entradaFoto.addEventListener("change", (evento) => this.guardarFoto(evento));
    }
  }

  // El catálogo local es solo respaldo; el número real de la tienda vive
  // en Firestore. Si la consulta falla, se conserva el conteo local.
  async cargarTotalJuegos() {
    try {
      const juegos = await import("../M/games.model.js");
      const lista = await juegos.getGames({ max: 100 });
      if (lista.length > 0) {
        this.totalJuegos.set(lista.length);
      }
    } catch (error) {
      console.warn("No se pudo contar el catálogo de Firestore", error);
    }
  }

  abrirEdicion() {
    this.error.set("");
    this.paisEdicion.set(this.usuario.country || "");
    this.bioEdicion.set(normalizarBio(this.usuario.bio));
    this.seleccionados.set(
      Array.isArray(this.usuario.favoriteGenres) ? this.usuario.favoriteGenres.slice() : []
    );
    this.editando.set(true);
  }

  cancelar() {
    this.error.set("");
    this.editando.set(false);
  }

  alternar(valor) {
    const actuales = this.seleccionados.get();
    const repetido = actuales.indexOf(valor) !== -1;
    this.seleccionados.set(
      repetido
        ? actuales.filter((genero) => genero !== valor)
        : actuales.concat(valor)
    );
  }

  async guardar() {
    this.error.set("");
    this.guardando.set(true);
    try {
      const users = await import("../M/users.model.js");
      const permitidos = GENEROS_CUENTA.map((genero) => genero.valor);
      const pais = String(this.paisEdicion.get() || "").trim();
      const favoritos = this.seleccionados.get().filter((genero) => permitidos.indexOf(genero) !== -1);
      const bio = normalizarBio(this.bioEdicion.get());
      await users.updateUserProfile(this.usuario.uid, {
        country: pais,
        favoriteGenres: favoritos,
        bio: bio
      });
      // Mantiene la cache de sesion (AuthRepository.usuarioActual) al dia.
      this.usuario.country = pais;
      this.usuario.favoriteGenres = favoritos;
      this.usuario.bio = bio;
      this.paisGuardado.set(pais);
      this.generosGuardados.set(favoritos);
      this.bioGuardada.set(bio);
      this.editando.set(false);
    } catch (e) {
      this.error.set("No se pudieron guardar los cambios. Inténtalo de nuevo.");
    } finally {
      this.guardando.set(false);
    }
  }

  /* ===== Sobre ti: edicion rapida de la bio (Fase E) ===== */

  abrirEdicionBio() {
    this.errorBio.set("");
    this.bioNueva.set(this.bioGuardada.get());
    this.editandoBio.set(true);
  }

  cancelarEdicionBio() {
    this.editandoBio.set(false);
    this.errorBio.set("");
  }

  async guardarBio() {
    const bio = normalizarBio(this.bioNueva.get());
    if (this.guardandoBio.get()) {
      return;
    }
    this.guardandoBio.set(true);
    this.errorBio.set("");
    try {
      const users = await import("../M/users.model.js");
      await users.updateUserProfile(this.usuario.uid, { bio: bio });
      this.usuario.bio = bio;          // cache de sesion al dia
      this.bioGuardada.set(bio);
      this.editandoBio.set(false);
    } catch (e) {
      this.errorBio.set("No se pudo guardar la bio. Inténtalo de nuevo.");
    } finally {
      this.guardandoBio.set(false);
    }
  }

  /* ===== Foto de perfil local ===== */

  abrirSelectorFoto() {
    this.mensajeFoto.set("");
    const entrada = document.getElementById("entradaFotoPerfil");
    if (entrada) {
      entrada.click();
    }
  }

  async guardarFoto(evento) {
    const entrada = evento && evento.currentTarget;
    const archivo = entrada && entrada.files ? entrada.files[0] : null;
    if (!archivo) {
      return;
    }
    this.mensajeFoto.set("");
    if (!archivo.type || !archivo.type.startsWith("image/")) {
      this.mensajeFoto.set("Selecciona un archivo de imagen.");
      entrada.value = "";
      return;
    }
    if (archivo.size > 8 * 1024 * 1024) {
      this.mensajeFoto.set("La imagen debe pesar menos de 8 MB.");
      entrada.value = "";
      return;
    }

    try {
      const foto = await comprimirFotoPerfil(archivo);
      localStorage.setItem(claveFotoPerfil(this.usuario.uid), foto);
      this.fotoUrl.set(foto);
      this.mensajeFoto.set("Foto actualizada y guardada en este navegador.");
    } catch (error) {
      console.error("No se pudo guardar la foto local", error);
      this.mensajeFoto.set("No se pudo guardar la foto. Prueba con otra imagen.");
    } finally {
      entrada.value = "";
    }
  }

  /* ===== Lista de deseos (Fase E) ===== */

  alternarWishlist() {
    const ver = !this.verWishlist.get();
    this.verWishlist.set(ver);
    if (ver && this.wishlist.get().length === 0) {
      this.cargarWishlist();
    }
  }

  async cargarWishlist() {
    this.cargandoWishlist.set(true);
    this.errorWishlist.set("");
    try {
      const users = await import("../M/users.model.js");
      const juegos = await users.getWishlist(this.usuario.uid);
      const local = typeof GameRepository !== "undefined" && GameRepository
        ? GameRepository.obtenerTodos()
        : [];
      this.wishlist.set(juegos.map((j) => {
        // Trata de enriquecer con el catalogo local (portada y titulo).
        const info = local.find((g) => String(g.id) === String(j.gameId)) || {};
        const titulo = j.title || info.title || info.titulo || "Juego";
        const portada = j.coverUrl || j.image || info.image || info.imagen || "";
        return {
          gameId: String(j.gameId),
          titulo: titulo,
          portada: portada,
          enlace: "juego.html?id=" + encodeURIComponent(String(j.gameId)),
          quitar: () => this.quitarDeWishlist(String(j.gameId), titulo)
        };
      }));
    } catch (e) {
      console.error("No se pudo cargar la lista de deseos", e);
      this.errorWishlist.set("No se pudo cargar tu lista de deseos.");
    } finally {
      this.cargandoWishlist.set(false);
    }
  }

  async quitarDeWishlist(gameId, titulo) {
    try {
      const users = await import("../M/users.model.js");
      await users.removeFromWishlist(this.usuario.uid, gameId);
      this.wishlist.set(
        this.wishlist.get().filter((j) => j.gameId !== gameId)
      );
      this.errorWishlist.set("");
      void titulo;
    } catch (e) {
      console.error("No se pudo quitar el juego", e);
      this.errorWishlist.set("No se pudo quitar el juego de tu lista.");
    }
  }

  async cerrarSesion() {
    try {
      await AuthRepository.cerrarSesion();
    } catch (error) {
      console.error("No se pudo cerrar la sesión", error);
    }
    window.location.href = "index.html";
  }
}

// Por si MV/app.js lo busca como global.
window.CuentaViewModel = CuentaViewModel;
