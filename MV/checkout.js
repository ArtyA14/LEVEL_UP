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

function validarVencimientoTarjeta(valor) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(valor || ""));
  if (!match) return false;
  const anio = Number(match[1]);
  const mes = Number(match[2]);
  const hoy = new Date();
  return mes >= 1 && mes <= 12 &&
    (anio > hoy.getFullYear() || (anio === hoy.getFullYear() && mes >= hoy.getMonth() + 1));
}

class CheckoutViewModel {
  constructor() {
    // app.js espera a que Firebase restaure la sesión antes de crear el VM,
    // así que aquí usuarioActual() ya es confiable.
    if (typeof AuthRepository === "undefined" || !AuthRepository.usuarioActual()) {
      window.location.href = "login.html";
      return;
    }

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
      const nombreValido = String(this.titular.get() || "").trim().length >= 3;
      const digitosTarjeta = String(this.numeroTarjeta.get() || "").replace(/\D/g, "");
      const numeroValido = digitosTarjeta.length >= 13 && digitosTarjeta.length <= 19;
      const vencimientoValido = validarVencimientoTarjeta(this.vencimiento.get());
      const cvvValido = /^\d{3,4}$/.test(String(this.cvv.get() || "").trim());
      return this.hayMetodo.get() && nombreValido && numeroValido && vencimientoValido && cvvValido;
    });
    this.textoValidacion = computed(() => {
      if (!this.hayMetodo.get()) return "Selecciona crédito o débito.";
      if (String(this.titular.get() || "").trim().length < 3) {
        return "Escribe el nombre del titular (mínimo 3 caracteres).";
      }
      const digitos = String(this.numeroTarjeta.get() || "").replace(/\D/g, "");
      if (digitos.length < 13 || digitos.length > 19) {
        return "El número de prueba debe tener entre 13 y 19 dígitos.";
      }
      if (!validarVencimientoTarjeta(this.vencimiento.get())) {
        return "Selecciona un vencimiento vigente.";
      }
      if (!/^\d{3,4}$/.test(String(this.cvv.get() || "").trim())) {
        return "El CVV de prueba debe tener 3 o 4 dígitos.";
      }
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
      // Primero se otorga el XP y solo después se vacía el carrito: si
      // Firestore falla, el usuario conserva sus artículos para reintentar.
      const puntosXp = unidades * Experiencia.PUNTOS.compra;
      const xp = await Experiencia.otorgar(puntosXp, "compra simulada");
      modelo.vaciarCarrito();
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
      this.error.set("No se pudo completar la simulación. Revisa tu carrito e inténtalo de nuevo.");
    } finally {
      this.procesando.set(false);
    }
  }
}

window.CheckoutViewModel = CheckoutViewModel;
