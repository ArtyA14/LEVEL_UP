/* MV — Página del carrito local. Las compras son simuladas para el proyecto. */

function formatearTotalCarrito(valor) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 2
  }).format(Number(valor) || 0);
}

class CarritoViewModel {
  constructor() {
    this.articulos = observable([]);
    this.cargando = observable(true);
    this.mensaje = observable("");
    this.error = observable("");

    this.hayArticulos = computed(() => this.articulos.get().length > 0);
    this.sinArticulos = computed(() => !this.cargando.get() && !this.hayArticulos.get());
    this.totalUnidades = computed(() => this.articulos.get()
      .reduce((total, item) => total + item.cantidad, 0));
    this.totalTexto = computed(() => formatearTotalCarrito(this.articulos.get()
      .reduce((total, item) => total + item.precio * item.cantidad, 0)));

    this.cargar();
  }

  async cargar() {
    this.cargando.set(true);
    try {
      const modelo = await import("../M/carrito.model.js");
      this.modelo = modelo;
      this.actualizarArticulos(modelo.obtenerCarrito());
    } catch (error) {
      console.error("No se pudo cargar el carrito", error);
      this.error.set("No se pudo leer el carrito de este navegador.");
    } finally {
      this.cargando.set(false);
    }
  }

  actualizarArticulos(items) {
    this.articulos.set(items.map((item) => {
      const id = item.gameId;
      return {
        gameId: id,
        titulo: item.titulo,
        precio: item.precio,
        precioTexto: formatearTotalCarrito(item.precio),
        portada: item.portada,
        cantidad: item.cantidad,
        subtotalTexto: formatearTotalCarrito(item.precio * item.cantidad),
        enlace: "juego.html?id=" + encodeURIComponent(id),
        aumentar: () => this.cambiarCantidad(id, item.cantidad + 1),
        disminuir: () => this.cambiarCantidad(id, item.cantidad - 1),
        quitar: () => this.quitar(id)
      };
    }));
  }

  async refrescar() {
    if (!this.modelo) {
      await this.cargar();
      return;
    }
    this.actualizarArticulos(this.modelo.obtenerCarrito());
  }

  async cambiarCantidad(gameId, cantidad) {
    try {
      const modelo = this.modelo || await import("../M/carrito.model.js");
      this.modelo = modelo;
      this.actualizarArticulos(modelo.cambiarCantidad(gameId, cantidad));
      this.error.set("");
    } catch (error) {
      console.error("No se pudo cambiar la cantidad", error);
      this.error.set("No se pudo actualizar el carrito. Revisa el almacenamiento del navegador.");
    }
  }

  async quitar(gameId) {
    try {
      const modelo = this.modelo || await import("../M/carrito.model.js");
      this.modelo = modelo;
      this.actualizarArticulos(modelo.quitarDelCarrito(gameId));
      this.error.set("");
    } catch (error) {
      console.error("No se pudo quitar el artículo", error);
      this.error.set("No se pudo quitar ese juego del carrito.");
    }
  }

  async vaciar() {
    try {
      const modelo = this.modelo || await import("../M/carrito.model.js");
      this.modelo = modelo;
      this.actualizarArticulos(modelo.vaciarCarrito());
      this.mensaje.set("");
      this.error.set("");
    } catch (error) {
      console.error("No se pudo vaciar el carrito", error);
      this.error.set("No se pudo vaciar el carrito.");
    }
  }

  continuarCompra() {
    if (!this.hayArticulos.get()) {
      return;
    }
    if (!AuthRepository.usuarioActual()) {
      window.location.href = "login.html";
      return;
    }
    window.location.href = "checkout.html";
  }
}

window.CarritoViewModel = CarritoViewModel;
