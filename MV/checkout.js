/* MV — Formulario de checkout para compra simulada.
   Los datos de tarjeta viven solo en memoria durante esta página y nunca
   se guardan en localStorage ni se envían a ningún servicio de pago. */

function formatoCheckout(valor) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 2
  }).format(Number(valor) || 0);
}

class CheckoutViewModel {
  constructor() {
    this.cargando = observable(true);
    this.articulos = observable([]);
    this.tipoPago = observable("");
    this.titular = observable("");
    this.numeroTarjeta = observable("");
    this.vencimiento = observable("");
    this.cvv = observable("");
    this.procesando = observable(false);
    this.completada = observable(false);
    this.error = observable("");
    this.mensajeFinal = observable("");

    this.hayArticulos = computed(() => this.articulos.get().length > 0);
    this.sinArticulos = computed(() =>
      !this.cargando.get() && !this.hayArticulos.get() && !this.completada.get());
    this.puedeMostrarFormulario = computed(() =>
      !this.cargando.get() && this.hayArticulos.get() && !this.completada.get());
    this.hayMetodo = computed(() => this.tipoPago.get() !== "");
    this.totalUnidades = computed(() => this.articulos.get()
      .reduce((total, item) => total + item.cantidad, 0));
    this.totalTexto = computed(() => formatoCheckout(this.articulos.get()
      .reduce((total, item) => total + item.precio * item.cantidad, 0)));
    this.nombrePago = computed(() => this.tipoPago.get() === "credito"
      ? "Tarjeta de crédito" : "Tarjeta de débito");
    this.formularioValido = computed(() => {
      const nombreValido = String(this.titular.get() || "").trim().length > 0;
      const digitosTarjeta = String(this.numeroTarjeta.get() || "").replace(/\D/g, "");
      const numeroValido = digitosTarjeta.length > 0;
      const vencimientoValido = String(this.vencimiento.get() || "").trim().length > 0;
      const cvv = String(this.cvv.get() || "").trim();
      const cvvValido = /^\d{1,4}$/.test(cvv);
      return this.hayMetodo.get() && nombreValido && numeroValido && vencimientoValido && cvvValido;
    });
    this.textoValidacion = computed(() => {
      if (!this.hayMetodo.get()) return "Selecciona crédito o débito.";
      if (!String(this.titular.get() || "").trim()) return "Completa el nombre del titular.";
      if (!String(this.numeroTarjeta.get() || "").replace(/\D/g, "")) return "Escribe el número de tarjeta de prueba.";
      if (!String(this.vencimiento.get() || "").trim()) return "Selecciona el vencimiento de prueba.";
      if (!/^\d{1,4}$/.test(String(this.cvv.get() || "").trim())) return "Escribe de 1 a 4 dígitos en el CVV de prueba.";
      return "";
    });
    this.mostrarAyudaValidacion = computed(() =>
      this.hayMetodo.get() && !this.formularioValido.get());
    this.noPuedeFinalizar = computed(() => !this.formularioValido.get() || this.procesando.get());
    this.textoFinalizar = computed(() => this.procesando.get()
      ? "Procesando…" : "Finalizar compra simulada");

    this.cargarCarrito();
  }

  async cargarCarrito() {
    this.cargando.set(true);
    try {
      const carrito = await import("../M/carrito.model.js");
      this.modeloCarrito = carrito;
      this.articulos.set(carrito.obtenerCarrito());
    } catch (error) {
      console.error("No se pudo cargar el carrito para el checkout", error);
      this.error.set("No se pudo leer el carrito. Regresa al carrito e inténtalo otra vez.");
    } finally {
      this.cargando.set(false);
    }
  }

  async finalizarCompra() {
    if (this.noPuedeFinalizar.get() || !this.hayArticulos.get()) {
      return;
    }
    if (!AuthRepository.usuarioActual()) {
      window.location.href = "login.html";
      return;
    }

    this.procesando.set(true);
    this.error.set("");
    try {
      const modelo = this.modeloCarrito || await import("../M/carrito.model.js");
      this.modeloCarrito = modelo;
      const articulos = modelo.obtenerCarrito();
      const unidades = modelo.contarArticulos(articulos);
      if (unidades === 0) {
        this.articulos.set([]);
        this.error.set("El carrito está vacío. Agrega un juego antes de continuar.");
        return;
      }

      // En la simulación no se procesa ni se conserva ningún dato de tarjeta.
      modelo.vaciarCarrito();
      const puntosXp = unidades * Experiencia.PUNTOS.compra;
      const xp = await Experiencia.otorgar(puntosXp, "compra simulada");
      this.articulos.set([]);
      this.titular.set("");
      this.numeroTarjeta.set("");
      this.vencimiento.set("");
      this.cvv.set("");
      this.mensajeFinal.set("Compra simulada completada para " + unidades +
        (unidades === 1 ? " juego." : " juegos.") +
        (xp ? " Ganaste " + puntosXp + " XP." : ""));
      this.completada.set(true);
    } catch (error) {
      console.error("No se pudo completar la compra simulada", error);
      this.error.set("No se pudo completar la simulación. Tu carrito se conserva.");
    } finally {
      this.procesando.set(false);
    }
  }
}

window.CheckoutViewModel = CheckoutViewModel;
