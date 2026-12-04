# LEVEL_UP

Tienda en línea de videojuegos desarrollada como proyecto académico con **HTML, CSS y JavaScript puro**. Incluye catálogo, ofertas, reseñas, comunidad, carrito local, checkout simulado, perfiles con experiencia (XP) y un panel de administración.

El proyecto usa **Firebase** para autenticación y datos (Firebase Auth + Cloud Firestore), y **localStorage** para el carrito y la foto de perfil. No requiere `npm`, bundler ni proceso de compilación.

> **Aviso:** las compras son simuladas. No se procesan pagos reales y los datos de tarjeta nunca se guardan ni se envían a un servicio de pagos.

---

## Contenido

- [Funcionalidades](#funcionalidades)
- [Tecnologías](#tecnologías)
- [Arquitectura MVVM](#arquitectura-mvvm)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Requisitos](#requisitos)
- [Cómo ejecutar el proyecto](#cómo-ejecutar-el-proyecto)
- [Configuración de Firebase](#configuración-de-firebase)
- [Persistencia de datos](#persistencia-de-datos)
- [Flujo rápido de uso](#flujo-rápido-de-uso)
- [Seguridad y limitaciones](#seguridad-y-limitaciones)
- [Documentación](#documentación)
- [Créditos](#créditos)

---

## Funcionalidades

### Catálogo y tienda

- **Inicio** con juegos destacados y ofertas.
- **Catálogo** con buscador por nombre y filtros por plataforma y género.
- **Ofertas** con precio original tachado, precio rebajado y porcentaje de descuento.
- **Ficha de juego** con descripción, precio, plataformas, géneros, reseñas y lista de deseos.
- Portadas locales en `V/assets/` y respaldo con imágenes externas si una portada falla.

### Cuenta y progresión

- Registro e inicio de sesión con **Firebase Auth** (correo y contraseña).
- Recuperación de contraseña por correo.
- Onboarding posterior al registro para elegir géneros favoritos.
- Perfil con nombre, país, fecha de nacimiento, biografía y géneros favoritos; el país, la bio y los géneros se pueden editar.
- **Foto de perfil local**, comprimida a JPEG (máximo 512 px) y guardada por usuario en el navegador.
- Nivel y XP: `nivel = floor(xp / 100) + 1`.
- Lista de deseos sincronizada con Firestore.

### Comunidad y reseñas

- Reseñas de 1 a 5 estrellas, con una reseña por usuario y juego.
- Publicaciones de la comunidad con título, texto y juego relacionado.
- Comentarios y "me gusta" en las publicaciones.
- Moderación de publicaciones desde el panel de administración.

### Carrito y checkout simulado

- Carrito persistente en `localStorage` (`level_up_carrito`).
- Contador visible en la barra de navegación.
- Cambio de cantidades, eliminación de artículos, vaciado y total en MXN.
- Página de checkout separada (`V/checkout.html`).
- Selección de **tarjeta de crédito o débito** y formulario condicional.
- Validación de nombre del titular, número de prueba (13 a 19 dígitos), vencimiento vigente y CVV (3 o 4 dígitos).
- Botón final bloqueado hasta que el método y todos los campos sean válidos.
- Al finalizar: se otorgan **50 XP por unidad**, se vacía el carrito y se muestra una confirmación.
- Los datos de tarjeta viven solo en memoria durante la página; no se guardan ni se envían.

### Administración

Disponible solo para usuarios con `role: "admin"`:

- **Dashboard** con métricas globales y diarias.
- **Juegos**: crear, editar, desactivar y reactivar.
- **Ofertas**: crear, editar, desactivar y reactivar.
- **Usuarios**: cambiar rol y activar/desactivar cuentas. Las cuentas desactivadas no pueden iniciar sesión.
- **Comunidad**: eliminar publicaciones.

---

## Tecnologías

| Tecnología | Uso |
|------------|-----|
| HTML5 | Estructura de las páginas en `V/`. |
| CSS3 | Estilos y diseño en `V/estilos.css`. |
| JavaScript (ES6+) | Lógica, módulos y ViewModels. |
| MVVM propio | `observable`, `computed`, `efecto` y directivas `data-bind` en `MV/motor.js`. |
| Firebase Auth 10.12.2 | Registro, inicio de sesión y recuperación de contraseña. |
| Cloud Firestore 10.12.2 | Juegos, ofertas, usuarios, reseñas, comunidad y métricas. |
| `localStorage` | Carrito y foto de perfil local. |

Firebase se carga desde el CDN oficial (`www.gstatic.com/firebasejs/10.12.2/...`) mediante módulos ES; no hay dependencias instaladas en el repositorio.

---

## Arquitectura MVVM

El código se divide en tres carpetas:

```text
V/    View       HTML y CSS (lo que se ve)
MV/   ViewModel  Estado, validaciones y acciones de cada pantalla
M/    Model      Datos: Firestore, Firebase Auth y localStorage
```

Flujo:

```text
[ View ]  <-->  [ ViewModel ]  <-->  [ Model ]
 HTML/CSS        estado + lógica        Firestore / Auth / localStorage
```

- La vista solo declara bindings con `data-bind`; no contiene lógica de negocio.
- `MV/app.js` lee `data-page` del `<body>`, inyecta la barra de navegación y conecta la página con su ViewModel.
- `MV/auth-bridge.js` reemplaza el `AuthRepository` legado por la versión de Firebase y expone `window.AuthListo`. `MV/app.js` espera esa promesa antes de crear los ViewModels, para que los guards de sesión funcionen al recargar.
- `MV/mapeo-juegos.js` traduce los campos en inglés de Firestore (`title`, `coverUrl`, `platforms`, etc.) al modelo en español que usan las vistas (`titulo`, `imagen`, `plataforma`, etc.).

---

## Estructura del proyecto

```text
LEVEL_UP/
├── README.md               <- este archivo
├── DOCUMENTACION.md        <- guía detallada para colaboradores
├── V/                      <- View: páginas, estilos e imágenes
│   ├── index.html
│   ├── catalogo.html
│   ├── juego.html
│   ├── carrito.html
│   ├── checkout.html
│   ├── comunidad.html
│   ├── login.html
│   ├── registro.html
│   ├── onboarding.html
│   ├── cuenta.html
│   ├── admin.html
│   ├── terminos.html
│   ├── privacidad.html
│   ├── estilos.css
│   └── assets/             <- portadas locales
├── MV/                     <- ViewModel: lógica de pantalla y motor MVVM
│   ├── motor.js            <- observable, computed, efecto y data-bind
│   ├── app.js              <- arranque y registro de páginas
│   ├── navbar.js
│   ├── auth-bridge.js
│   ├── inicio.js
│   ├── catalogo.js
│   ├── mapeo-juegos.js
│   ├── juego.js
│   ├── carrito.js
│   ├── checkout.js
│   ├── comunidad.js
│   ├── experiencia.js
│   ├── login.js
│   ├── registro.js
│   ├── onboarding.js
│   ├── cuenta.js
│   └── admin.js
└── M/                      <- Model: datos y servicios
    ├── modelo.js           <- catálogo local de respaldo y repositorios legados
    ├── firebase-config.js  <- inicialización de Firebase
    ├── auth.model.js       <- Firebase Auth
    ├── users.model.js      <- perfiles, XP y lista de deseos
    ├── games.model.js      <- juegos en Firestore
    ├── offers.model.js     <- ofertas en Firestore
    ├── reviews.model.js    <- reseñas en Firestore
    ├── posts.model.js      <- publicaciones, comentarios y likes
    ├── stats.model.js      <- métricas del panel admin
    └── carrito.model.js    <- carrito local en localStorage
```

> `MV/auth.js` es un archivo legado que ya no se carga desde ninguna página. El login y el registro actuales viven en `MV/login.js` y `MV/registro.js`.

---

## Requisitos

- Un navegador moderno con soporte para módulos ES (Chrome, Edge, Firefox o Safari recientes).
- Conexión a internet para Firebase, el CDN de Firebase y las imágenes externas de respaldo.
- Un servidor HTTP local para abrir las páginas. **No abras los HTML con doble clic** (`file://`): los `import()` de los modelos necesitan `http://` o `https://`.

No necesitas instalar Node.js ni npm para usar la aplicación. Solo son opcionales para levantar un servidor local.

---

## Cómo ejecutar el proyecto

### Opción A: VS Code + Live Server

1. Abre la carpeta raíz del proyecto en VS Code.
2. Instala la extensión **Live Server** si no la tienes.
3. Haz clic derecho sobre `V/index.html` y elige **Open with Live Server**.
4. Se abrirá una URL similar a `http://127.0.0.1:5500/V/index.html`.

### Opción B: Python

Desde la raíz del proyecto:

```bash
python3 -m http.server 5500
```

Luego abre:

```text
http://localhost:5500/V/index.html
```

### Opción C: Node.js

Desde la raíz del proyecto:

```bash
npx serve .
```

Y entra a la ruta que indique la herramienta, agregando `/V/index.html`.

> Si cambias el puerto, agrega ese origen en Firebase Console → Authentication → Settings → Authorized domains cuando sea necesario.

---

## Configuración de Firebase

La configuración actual está en `M/firebase-config.js` y apunta al proyecto **LEVEL-UP** (`level-up-41f05`).

### 1. Authentication

En Firebase Console → **Authentication** → **Sign-in method**, habilita:

- **Email/Password**.

### 2. Cloud Firestore

Crea una base de datos de Firestore en modo producción o prueba, según tu entorno.

### 3. Reglas de seguridad

El repositorio **no incluye** `firestore.rules`. Las reglas se configuran directamente en Firebase Console → **Firestore Database** → **Rules**.

Recomendaciones mínimas:

- Lectura pública de `games`, `offers`, reseñas y publicaciones.
- Escritura de juegos y ofertas solo para administradores.
- Perfiles y listas de deseos accesibles solo para su dueño (y el admin).
- Reseñas, publicaciones, comentarios y likes: se crean con sesión iniciada y solo los puede borrar su autor (o el admin).
- Contadores de `stats`: lectura solo para el admin.
- Nunca dejes `allow read, write: if true` en un entorno real.

### 4. Rol de administrador

El panel `/V/admin.html` comprueba que el perfil tenga `role: "admin"`. Para habilitarlo, edita el documento del usuario en Firestore:

```text
users/{uid}
  role: "admin"
```

La aplicación no permite autoasignarse el rol desde la interfaz.

### 5. Datos iniciales

- El catálogo local de respaldo (`JUEGOS_SEMILLA` en `M/modelo.js`) tiene 13 juegos y se usa si Firestore no responde o está vacío.
- Para que el catálogo y las ofertas sean persistentes, créalos desde el panel de administración o cárgalos manualmente en Firestore.
- El dashboard lee `stats/global` y `stats/daily-YYYY-MM-DD`; el proyecto **no actualiza esos contadores automáticamente**, así que deben mantenerse aparte si quieres ver métricas reales.

---

## Persistencia de datos

| Dónde | Qué se guarda |
|-------|---------------|
| Firestore `users/{uid}` | Perfil, rol, nivel, XP, biografía, géneros favoritos y estado de la cuenta. |
| Firestore `users/{uid}/wishlist/{gameId}` | Lista de deseos. |
| Firestore `games/{gameId}` | Juegos del catálogo. |
| Firestore `games/{gameId}/reviews/{uid}` | Una reseña por usuario y juego. |
| Firestore `offers/{offerId}` | Ofertas y vigencias. |
| Firestore `posts/{postId}` | Publicaciones, con subcolecciones `comments` y `likes/{uid}`. |
| Firestore `stats/*` | Métricas leídas por el panel de administración. |
| `localStorage` `level_up_carrito` | Carrito local con cantidades y precios. |
| `localStorage` `level_up_foto_perfil_<uid>` | Foto de perfil en JPEG (data URL). |

Notas:

- El carrito guarda el **precio del momento en que se agregó** cada juego. Si una oferta cambia después, el carrito no recalcula el precio automáticamente.
- El carrito y la foto de perfil son locales al navegador: no se sincronizan entre dispositivos.
- No se guardan datos de tarjeta en ningún lado.

---

## Flujo rápido de uso

1. Abre `V/index.html` desde un servidor local.
2. Crea una cuenta en **Registro** y elige tus géneros favoritos en el onboarding.
3. Explora el catálogo, usa los filtros y abre la ficha de un juego.
4. Agrega juegos al carrito y ajusta las cantidades.
5. Pulsa **Finalizar compra simulada** y completa el checkout.
6. Elige crédito o débito, llena los datos de prueba y finaliza la compra.
7. Revisa tu perfil en **Mi cuenta** para ver el XP y la foto.
8. Si tu usuario tiene `role: "admin"`, entra a **Admin** para gestionar el catálogo y la comunidad.

Datos de prueba sugeridos para el checkout:

```text
Número: 4111 1111 1111 1111
Vencimiento: 12/2030
CVV: 123
```

---

## Seguridad y limitaciones

- **Proyecto académico:** las compras, cobros y envíos son simulados.
- La `apiKey` de Firebase Web es pública por diseño. La seguridad real depende de **Firebase Auth** y de las **reglas de Firestore** configuradas en la consola.
- El panel de administración se protege en el cliente, pero esa protección **no sustituye** las reglas de Firestore. Cualquier persona con la configuración de Firebase podría intentar escribir directamente si las reglas lo permiten.
- El dashboard de estadísticas es de solo lectura; no hay procesos que actualicen `stats/*` dentro del proyecto.
- Queda código legado de autenticación local en `M/modelo.js` que guarda contraseñas en texto plano. **No se usa en el flujo actual** (el login real es Firebase Auth) y no debe reactivarse en producción.
- No hay pruebas automatizadas ni proceso de build.
- No se incluye una licencia explícita. Las portadas, marcas y nombres de videojuegos pertenecen a sus respectivos titulares y se usan con fines académicos.

---

## Documentación

La guía detallada para colaboradores está en [`DOCUMENTACION.md`](DOCUMENTACION.md). Ahí se explican:

- El patrón MVVM con más detalle.
- Qué hace cada archivo.
- Cómo agregar juegos, plataformas o géneros.
- Cómo cambiar las portadas y los estilos.
- Cómo funcionan el login y las colecciones de Firestore.
- Cómo probar la aplicación paso a paso.

---

## Créditos

Proyecto académico de tienda de videojuegos **LEVEL_UP**.

- Desarrollo: equipo del proyecto.
- Backend: Firebase (Authentication + Cloud Firestore).
- Portadas y marcas: pertenecen a sus respectivos titulares; se usan únicamente con fines educativos.
