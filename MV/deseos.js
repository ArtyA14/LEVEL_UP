/* MV — ViewModel independiente para la lista de deseos del usuario. */
class DeseosViewModel {
  constructor() {
    this.usuario = typeof AuthRepository !== "undefined"
      ? AuthRepository.usuarioActual()
      : null;

    if (!this.usuario) {
      window.location.href = "login.html";
      return;
    }

    this.cargandoWishlist = observable(false);
    this.wishlist = observable([]);
    this.errorWishlist = observable("");
    this.hayWishlist = computed(() => this.wishlist.get().length > 0);
    this.sinWishlist = computed(() =>
      !this.cargandoWishlist.get() &&
      this.wishlist.get().length === 0 &&
      this.errorWishlist.get().length === 0
    );
    this.hayErrorWishlist = computed(() => this.errorWishlist.get().length > 0);

    this.cargarWishlist();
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

      this.wishlist.set(juegos.map((juego) => {
        const info = local.find((item) => String(item.id) === String(juego.gameId)) || {};
        const titulo = juego.title || info.title || info.titulo || "Juego";
        const portada = juego.coverUrl || juego.image || info.image || info.imagen || "";
        return {
          gameId: String(juego.gameId),
          titulo: titulo,
          portada: portada,
          enlace: "juego.html?id=" + encodeURIComponent(String(juego.gameId)),
          quitar: () => this.quitarDeWishlist(String(juego.gameId))
        };
      }));
    } catch (error) {
      console.error("No se pudo cargar la lista de deseos", error);
      this.errorWishlist.set("No se pudo cargar tu lista de deseos.");
    } finally {
      this.cargandoWishlist.set(false);
    }
  }

  async quitarDeWishlist(gameId) {
    try {
      const users = await import("../M/users.model.js");
      await users.removeFromWishlist(this.usuario.uid, gameId);
      this.wishlist.set(this.wishlist.get().filter((juego) => juego.gameId !== gameId));
      this.errorWishlist.set("");
    } catch (error) {
      console.error("No se pudo quitar el juego", error);
      this.errorWishlist.set("No se pudo quitar el juego de tu lista.");
    }
  }
}

window.DeseosViewModel = DeseosViewModel;
