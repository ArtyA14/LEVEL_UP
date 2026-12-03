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
    this.totalJuegos = GameRepository.obtenerTodos().length;
    this.esAdmin = usuario.role === "admin";

    this.username = usuario.username || "";
    this.usuarioTexto = this.username ? "@" + this.username : "";
    this.tieneUsuario = this.usuarioTexto.length > 0;

    const nivel = Number(usuario.level);
    this.nivel = nivel > 0 ? nivel : 1;
    const xp = Number(usuario.xp);
    this.xp = xp > 0 ? xp : 0;
    this.xpTexto = new Intl.NumberFormat("es-MX").format(this.xp) + " XP";
    this.xpPorcentaje = Math.max(0, Math.min(XP_META_NIVEL, this.xp));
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
    this.seleccionados = observable(
      Array.isArray(usuario.favoriteGenres) ? usuario.favoriteGenres.slice() : []
    );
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
