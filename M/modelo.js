/* M — Model
   Responsabilidad: los DATOS y el almacenamiento.
   Aqui viven los juegos, los usuarios y el guardado en localStorage.
   Este archivo NO toca el HTML: solo entrega y guarda informacion. */

(function () {
  const CLAVE_USUARIOS = "levelup.usuarios";
  const CLAVE_SESION = "levelup.sesion";

  /* ===== PORTADAS =====
     El catálogo local usa las imágenes de V/assets y las referencia como
     "assets/archivo.png" (la ruta se resuelve desde las páginas de V/).
     BASE_IMAGENES queda para portadas externas servidas por URL.
     Formato de la URL:  https://cdn.jsdelivr.net/gh/USUARIO/REPO@RAMA/CARPETA/archivo
     Si cambias de repositorio, solo edita BASE_IMAGENES. */
  const BASE_IMAGENES = "https://cdn.jsdelivr.net/gh/ArtyA14/level-up-imagenes@main/portadas/";

  function portada(archivo) {
    return BASE_IMAGENES + archivo;
  }

  /* Respaldo por si una portada del repositorio no carga. */
  function respaldo(texto) {
    return "https://placehold.co/300x420/1e1e2e/c7c9ff?text=" + encodeURIComponent(texto);
  }

  /* ===== CATALOGO =====
     Agrega, quita o edita juegos en esta lista.
     Campos: id, titulo, plataforma, genero, precio, imagen, descripcion.
     - precio: numero en pesos mexicanos (MXN).
     - imagen: ruta local dentro de V/ (ej. "assets/the-witcher-3.png")
       o una URL completa. */
  const JUEGOS_SEMILLA = [
    {
      id: 1,
      titulo: "The Witcher 3: Wild hunt - Remastered",
      plataforma: "PC, Xbox Series X/S, Playstation 5 y Nintendo Switch 2",
      genero: "RPG",
      precio: 999.00,
      descuento: 50,
      imagen: "assets/the-witcher-3.png",
      descripcion: "Revive la extrordinaira aventura de Gerald de rivia en el nuevo remaster."
    },
    {
      id: 2,
      titulo: "Battlefield 6",
      plataforma: "PC, Xbox Series X/S y Playstation 5",
      genero: "Shooter",
      precio: 1099.00,
      descuento: 20,
      imagen: "assets/battlefield-6.png",
      descripcion: "Combate en la guerra moderna con vehiculos, armas y mapas enormes."
    },
    {
      id: 3,
      titulo: "Cyberpunk 2077",
      plataforma: "PC, Xbox Series X/S, Playstation 5 y Nintendo Switch 2",
      genero: "Accion",
      precio: 899.00,
      descuento: 35,
      imagen: "assets/cyberpunk-2077.png",
      descripcion: "Rol de accion en una ciudad futurista llena de misiones e historias."
    },
    {
      id: 4,
      titulo: "Starfox",
      plataforma: "Nintendo Switch 2",
      genero: "Accion",
      precio: 1399.00,
      imagen: "assets/star-fox.png",
      descripcion: "Aventura espacial con vehiculos y combates en el espacio y planetas."
    },
    {
      id: 5,
      titulo: "Hollow Knight",
      plataforma: "PC, Xbox Series X/S, Playstation 5 y Nintendo Switch 2",
      genero: "Aventura",
      precio: 299.00,
      descuento: 40,
      imagen: "assets/hollow-knight.png",
      descripcion: "Metroidvania dibujado a mano con exploracion y jefes memorables."
    },
    {
      id: 6,
      titulo: "Assetto Corsa Competizione",
      plataforma: "PC, Xbox Series X/S y Playstation 5",
      genero: "Simulacion",
      precio: 1199.00,
      imagen: "assets/asseto-corsa-competizione.png",
      descripcion: "Compite con autos y circuitos reales con un realismo extremo."
    },
    {
      id: 7,
      titulo: "Helldivers 2",
      plataforma: "PC, Xbox Series X/S y Playstation 5",
      genero: "Shooter",
      precio: 799.00,
      descuento: 25,
      imagen: "assets/helldivers-2.jpg",
      descripcion: "Aventura de accion epica defendiendo la Supertierra."
    },
    {
      id: 8,
      titulo: "Marvel's Spider-Man 2",
      plataforma: "PC y Playstation 5",
      genero: "Accion",
      precio: 1399.00,
      descuento: 15,
      imagen: "assets/spider-man-2.png",
      descripcion: "Balanceate por la ciudad y vive una aventura de superheroes."
    },
    {
      id: 9,
      titulo: "Forza Horizon 6",
      plataforma: "PC, Xbox Series X/S y Playstation 5",
      genero: "Carreras",
      precio: 999.00,
      descuento: 20,
      imagen: "assets/forza-horizon-6.png",
      descripcion: "Carreras de mundo abierto en japon con cientos de autos y eventos."
    },
    {
      id: 10,
      titulo: "Halo Campeing Evolved",
      plataforma: "PC, Xbox Series X/S y Playstation 5",
      genero: "Shooter",
      precio: 999.00,
      descuento: 30,
      imagen: "assets/halo-campeing-evolved.png",
      descripcion: "Regresa al anillo en donde todo comenzo hace un cuarto de siglo."
    },
    {
      id: 11,
      titulo: "Minecraft",
      plataforma: "PC, Xbox Series X/S, Playstation 5 y Nintendo Switch 2",
      genero: "Sandbox",
      precio: 999.00,
      imagen: "assets/minecraft.jpg",
      descripcion: "Construye, explora y sobrevive en un mundo hecho de bloques."
    },
    {
      id: 12,
      titulo: "Warhammer 40000 Space Marine 2",
      plataforma: "PC, Xbox Series X/S y Playstation 5",
      genero: "Shooter",
      precio: 899.00,
      descuento: 35,
      imagen: "assets/space-marine-2.png",
      descripcion: "En el milenio 40,000 solamente existe la guerra."
    },
    {
      id: 13,
      titulo: "Ride 6",
      plataforma: "PC, Xbox Series X/S y Playstation 5",
      genero: "Simulacion",
      precio: 1199.00,
      descuento: 25,
      imagen: "assets/ride-6.jpg",
      descripcion: "Monta una infinidad de motocicliedas en asfalto o tierra."
    }

  ];

  /* Agrega a cada juego su precio ya formateado en pesos mexicanos,
     su descuento (si tiene) y una imagen de respaldo para el HTML. */
  function formatearPrecio(valor) {
    return "$" + Number(valor).toLocaleString("es-MX", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + " MXN";
  }

  function normalizar(juego) {
    const descuento = Math.max(0, Math.min(90, Number(juego.descuento) || 0));
    const precio = Number(juego.precio);
    const precioOriginal = descuento > 0 ? Math.round(precio / (1 - descuento / 100)) : precio;

    return Object.assign({}, juego, {
      descuento: descuento,
      tieneDescuento: descuento > 0,
      descuentoTexto: "-" + descuento + "%",
      precioTexto: formatearPrecio(precio),
      precioOriginalTexto: formatearPrecio(precioOriginal),
      plataformaCorta: String(juego.plataforma || "").split(",")[0].trim(),
      imagenRespaldo: respaldo(juego.titulo),
      // Enlace al detalle del juego (V/juego.html). Mapea con el campo
      // `enlace` que genera MV/mapeo-juegos.js para los juegos de Firestore.
      enlace: "juego.html?id=" + encodeURIComponent(String(juego.id))
    });
  }

  function leer(clave, porDefecto) {
    try {
      const crudo = localStorage.getItem(clave);
      return crudo ? JSON.parse(crudo) : porDefecto;
    } catch (error) {
      return porDefecto;
    }
  }

  function escribir(clave, valor) {
    localStorage.setItem(clave, JSON.stringify(valor));
  }

  const GameRepository = {
    obtenerTodos() {
      return JUEGOS_SEMILLA.map(normalizar);
    }
  };

  const AuthRepository = {
    obtenerUsuarios() {
      return leer(CLAVE_USUARIOS, []);
    },

    registrar(nombre, email, password) {
      nombre = (nombre || "").trim();
      email = (email || "").trim().toLowerCase();
      if (!nombre || !email || !password) {
        throw new Error("Completa todos los campos.");
      }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        throw new Error("El correo no es valido.");
      }
      if (password.length < 6) {
        throw new Error("La contrasena debe tener al menos 6 caracteres.");
      }
      const usuarios = this.obtenerUsuarios();
      if (usuarios.some(function (u) { return u.email === email; })) {
        throw new Error("Ese correo ya esta registrado.");
      }
      const usuario = { id: Date.now(), nombre: nombre, email: email, password: password };
      usuarios.push(usuario);
      escribir(CLAVE_USUARIOS, usuarios);
      escribir(CLAVE_SESION, email);
      return usuario;
    },

    iniciarSesion(email, password) {
      email = (email || "").trim().toLowerCase();
      const usuario = this.obtenerUsuarios().find(function (u) {
        return u.email === email && u.password === password;
      });
      if (!usuario) {
        throw new Error("Correo o contrasena incorrectos.");
      }
      escribir(CLAVE_SESION, usuario.email);
      return usuario;
    },

    cerrarSesion() {
      localStorage.removeItem(CLAVE_SESION);
    },

    usuarioActual() {
      const email = leer(CLAVE_SESION, null);
      if (!email) {
        return null;
      }
      return this.obtenerUsuarios().find(function (u) { return u.email === email; }) || null;
    }
  };

  /* Se publican para que los ViewModels puedan usarlos. */
  window.GameRepository = GameRepository;
  window.AuthRepository = AuthRepository;
})();
