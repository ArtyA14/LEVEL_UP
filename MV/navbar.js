/* MV — ViewModel de la barra de navegacion (se comparte en todas las paginas). */

class NavBarViewModel {
  constructor(paginaActual) {
    this.paginaActual = paginaActual;
    this.usuario = observable(AuthRepository.usuarioActual());

    this.haySesion = computed(() => !!this.usuario.get());
    this.sinSesion = computed(() => !this.usuario.get());
    this.nombreUsuario = computed(() => {
      const usuario = this.usuario.get();
      if (!usuario) {
        return "";
      }
      return usuario.displayName || usuario.username || usuario.email || "";
    });

    this.hayAdmin = computed(() => {
      const usuario = this.usuario.get();
      return !!usuario && usuario.role === "admin";
    });

    this.totalCarrito = observable(this.contarCarritoLocal());
    this.hayCarrito = computed(() => this.totalCarrito.get() > 0);
    this.actualizarCarrito = () => this.totalCarrito.set(this.contarCarritoLocal());
    window.addEventListener("storage", this.actualizarCarrito);
    window.addEventListener("level-up-carrito-actualizado", this.actualizarCarrito);

    this.claseCatalogo = computed(() => "nav-link" + (this.paginaActual === "catalogo" ? " activo" : ""));
    this.claseDeseos = computed(() => "nav-deseos" + (this.paginaActual === "deseos" ? " activo" : ""));
    this.claseComunidad = computed(() => "nav-link" + (this.paginaActual === "comunidad" ? " activo" : ""));
    this.claseAdmin = computed(() => "nav-link nav-link--admin" + (this.paginaActual === "admin" ? " activo" : ""));
  }

  contarCarritoLocal() {
    try {
      const items = JSON.parse(localStorage.getItem("level_up_carrito") || "[]");
      return Array.isArray(items)
        ? items.reduce((total, item) => total + Math.max(0, Number(item.cantidad) || 1), 0)
        : 0;
    } catch (error) {
      return 0;
    }
  }

  async cerrarSesion() {
    try {
      await AuthRepository.cerrarSesion();
    } catch (error) {
      console.error("No se pudo cerrar la sesión", error);
    }
    this.usuario.set(null);
    window.location.href = "index.html";
  }
}

function crearPlantillaNavbar() {
  return '' +
    '<nav class="nav">' +
      '<a class="nav-marca" href="index.html">LEVEL_UP</a>' +
      '<div class="nav-enlaces">' +
        '<a data-bind="class: claseCatalogo" href="catalogo.html">Catalogo</a>' +
        '<a data-bind="class: claseComunidad" href="comunidad.html">Comunidad</a>' +
        '<a data-bind="show: hayAdmin, class: claseAdmin" href="admin.html">Admin</a>' +
      '</div>' +
      '<div class="nav-cuenta">' +
        '<a class="nav-carrito" href="carrito.html" aria-label="Abrir carrito de compras">' +
          '<svg class="nav-carrito__icono" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
            '<path d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 8H6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path>' +
            '<circle cx="10" cy="20" r="1.3" fill="currentColor"></circle>' +
            '<circle cx="18" cy="20" r="1.3" fill="currentColor"></circle>' +
          '</svg>' +
          '<span>Carrito</span>' +
          '<span class="nav-carrito__contador" data-bind="show: hayCarrito, text: totalCarrito"></span>' +
        '</a>' +
        '<a data-bind="show: haySesion, class: claseDeseos" href="lista-deseos.html" aria-label="Abrir lista de deseos" title="Lista de deseos">' +
          '<svg class="nav-deseos__icono" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
            '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path>' +
          '</svg>' +
          '<span>Deseos</span>' +
        '</a>' +
        '<div class="nav-grupo" data-bind="show: sinSesion">' +
          '<a class="boton boton-suave" href="login.html">Iniciar sesion</a>' +
          '<a class="boton boton-primario" href="registro.html">Crear cuenta</a>' +
        '</div>' +
        '<div class="nav-grupo" data-bind="show: haySesion">' +
          '<a class="nav-usuario" href="cuenta.html">Hola, <span data-bind="text: nombreUsuario"></span></a>' +
          '<button class="boton boton-suave" data-bind="click: cerrarSesion">Salir</button>' +
        '</div>' +
      '</div>' +
    '</nav>';
}
