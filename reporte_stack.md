# Reporte de Herramientas, Software y Stack Tecnológico — LEVEL_UP

**Proyecto:** LEVEL_UP — Tienda de Videojuegos Académica  
**Versión analizada:** FASE FINAL 1.0 REVISADO (commit `24fe518`)  
**Fecha del reporte:** 4 de diciembre de 2026  
**Enfoque:** inventario de herramientas, software, servicios y stack tecnológico (no es un listado de bugs)

---

## Tabla de contenidos

1. [Resumen ejecutivo](#1-resumen-ejecutivo)
2. [Ficha técnica del proyecto](#2-ficha-técnica-del-proyecto)
3. [Stack tecnológico por capas](#3-stack-tecnológico-por-capas)
4. [Herramientas y servicios externos](#4-herramientas-y-servicios-externos)
5. [Arquitectura MVVM y flujo de arranque](#5-arquitectura-mvvm-y-flujo-de-arranque)
6. [Modelo de datos en Firestore](#6-modelo-de-datos-en-firestore)
7. [Funcionalidades implementadas](#7-funcionalidades-implementadas)
8. [Decisiones técnicas acertadas](#8-decisiones-técnicas-acertadas)
9. [Oportunidades de mejora por área](#9-oportunidades-de-mejora-por-área)
10. [Hoja de ruta por etapas](#10-hoja-de-ruta-por-etapas)
11. [Guion y orden de demo para la presentación](#11-guion-y-orden-de-demo-para-la-presentación)
12. [Conclusiones](#12-conclusiones)
13. [Anexos](#13-anexos)

---

## 1. Resumen ejecutivo

Este reporte documenta el conjunto de herramientas, software, servicios y tecnologías que sustentan el proyecto **LEVEL_UP**, una tienda de videojuegos académica desarrollada con estándares web puros y backend serverless mediante Firebase. El objetivo es presentar, de forma clara y técnica, qué se usó, por qué se eligió y cómo se puede escalar el proyecto en el futuro.

El reporte se centra en el stack tecnológico vigente: el lenguaje de programación, el patrón de arquitectura, los servicios en la nube, las APIs del navegador, el sistema de diseño, el entorno de desarrollo y los procesos de control de versiones. También incluye las funcionalidades operativas, las decisiones técnicas que han demostrado ser acertadas y una hoja de ruta con mejoras prioritarias.

No se trata de una lista de errores ni de un catálogo de bugs, sino de un inventario de lo que sirve, lo que funciona y lo que se puede mejorar para llevar el proyecto de un MVP escolar a un portafolio profesional o una aplicación en producción.

### 1.1 Veredicto general

LEVEL_UP es un proyecto académico sólido, funcional y bien documentado. Su mayor fortaleza es que no depende de frameworks pesados ni de un backend propio: todo corre sobre tecnologías web estándar y servicios gestionados de Google. El resultado es una aplicación ligera, fácil de desplegar y sencilla de mantener, lista para demostrar en cualquier presentación académica o de portafolio.

| Dimensión | Evaluación | Comentario clave |
|---|---|---|
| Arquitectura | Muy bien | MVVM propio, separación M/V/MV real, motor de bindings funcional |
| Funcionalidad | Bien | Catálogo, ofertas, reseñas, wishlist, carrito, checkout, comunidad, XP y admin |
| Seguridad | Aceptable (MVP) | Firebase Auth real; reglas de Firestore pendientes de versionar |
| Rendimiento | Bien para demo | CSS eficiente; imágenes pesadas sin optimizar aún |
| Herramientas | Bien | Cero dependencias de frontend, servidor local sin instalación |
| Documentación | Muy bien | README y DOCUMENTACION.md detalladas y actualizadas |
| Procesos | Pendiente | Sin CI, sin tests automatizados, sin build tool |

---

## 2. Ficha técnica del proyecto

| Campo | Valor |
|---|---|
| Nombre del proyecto | LEVEL_UP |
| Tipo de aplicación | Tienda de videojuegos académica (MPA estática) |
| Arquitectura | MVVM propio (Modelo-Vista-ViewModel) |
| Lenguaje principal | JavaScript ES6+ (vanilla) |
| Lenguaje de estilos | CSS3 puro (variables CSS, Grid, Flexbox) |
| Lenguaje de marcado | HTML5 semántico |
| Autenticación | Firebase Authentication (SDK modular 10.12.2) |
| Base de datos | Cloud Firestore (NoSQL, documentos) |
| Persistencia local | localStorage (carrito y foto de perfil) |
| Motor de UI | MV/motor.js propio: observable, computed, efecto, data-bind |
| SDK de Firebase | Cargado por CDN desde gstatic.com |
| Tipografía | Google Fonts (Bricolage Grotesque, Instrument Sans) |
| Imágenes | Assets locales, jsDelivr y placehold.co (respaldo) |
| Número de páginas HTML | 13 (11 funcionales + 2 legales) |
| Archivos de modelo (M/) | 10 |
| Archivos de ViewModel (MV/) | 18 |
| Líneas de CSS | 3,095 |
| Líneas de JavaScript | ~4,696 |
| Peso de assets de imagen | ~8.1 MB |
| Idioma de la interfaz | Español |
| Entorno de desarrollo | VS Code + Live Server, Python http.server o npx serve |
| Control de versiones | Git + GitHub (rama main) |
| Build / bundler | No hay (cero dependencias de frontend) |
| Pruebas automatizadas | No hay |
| Integración continua | No hay |

---

## 3. Stack tecnológico por capas

### 3.1 Capa de Estructura (HTML5)

El proyecto usa HTML5 semántico con 13 páginas independientes (arquitectura MPA — Multiple Page Application). Cada página carga sus propios scripts y está identificada con un atributo `data-page` que permite aplicar estilos y lógica específicos por sección. Las páginas incluyen: inicio, catálogo, detalle de juego, login, registro, carrito, checkout, cuenta, comunidad, administración, onboarding, términos y privacidad.

- Semántica HTML5: `header`, `main`, `nav`, `section`, `article`, `figure` y `form`.
- Títulos por página: cada HTML tiene su propio `<title>` y su identificador de sección.
- Accesibilidad: atributos `lang="es"`, `viewport`, `aria-label`, `aria-live` y roles en controles clave.
- Sin frameworks de interfaz: todo el marcado es HTML puro escrito a mano.

### 3.2 Capa de Presentación (CSS3)

La hoja de estilos `V/estilos.css` contiene 3,095 líneas y define un sistema de diseño propio basado en tokens (variables CSS). No usa Bootstrap, Tailwind ni ningún framework de utilidades.

| Técnica CSS | Uso en el proyecto |
|---|---|
| Variables CSS (tokens) | `--fondo`, `--acento`, `--texto`, `--radio`, `--sombra`, `--transicion`, entre otros (313 usos de `var()`) |
| Diseño oscuro (dark mode) | `color-scheme: dark` con paleta estilo Steam |
| Grid responsive | `repeat(auto-fill, minmax(...))` en catálogo y secciones de tarjetas |
| Tipografía fluida | `clamp()` para tamaños de fuente y espaciado sin JavaScript |
| Proporciones fijas | `aspect-ratio: 3/4` en portadas y tarjetas de juego |
| Efecto vidrio | `backdrop-filter: blur()` en navbar y overlays |
| Navbar fija | `position: sticky` en la barra de navegación |
| Accesibilidad de movimiento | `prefers-reduced-motion` para respetar preferencias del sistema |
| Estados de foco | `focus-visible` para navegación por teclado |
| Responsive | 10 media queries con breakpoints en 900, 860, 820, 720 y 560 px |

### 3.3 Capa de Lógica (JavaScript ES6+)

El proyecto utiliza JavaScript vanilla sin dependencias de frontend. Se mezclan scripts clásicos (`<script src=...>`) y módulos ES importados dinámicamente con `import()`. No hay transpilador (Babel, TypeScript) ni bundler (Webpack, Vite).

- Motor MVVM propio: `MV/motor.js` implementa `observable`, `computed`, `efecto` y el sistema de bindings `data-bind`.
- ViewModels por página: cada pantalla tiene su propia clase de ViewModel que maneja estado y acciones.
- Modelos de dominio: archivos en `M/` encapsulan el acceso a Firestore, Auth y `localStorage`.
- Carga bajo demanda: `import()` dinámico evita descargar Firebase en páginas que no lo necesitan.
- APIs nativas del navegador: `URLSearchParams`, `localStorage`, `FileReader`, `Canvas 2D`, `Intl`, `fetch` (mediante Firebase SDK).

---

## 4. Herramientas y servicios externos

### 4.1 Firebase Authentication

Servicio gestionado de Google para autenticación de usuarios. Se usa con el SDK modular de Firebase JavaScript versión 10.12.2.

| Función de Firebase Auth | Uso en LEVEL_UP |
|---|---|
| `createUserWithEmailAndPassword` | Registro de nuevas cuentas con email y contraseña |
| `signInWithEmailAndPassword` | Inicio de sesión de usuarios existentes |
| `signOut` | Cierre de sesión y limpieza de estado |
| `onAuthStateChanged` | Escucha de cambios de sesión; restaura la sesión al recargar |
| `sendPasswordResetEmail` | Recuperación de contraseña por correo electrónico |
| `updateProfile` | Actualización de nombre de usuario y foto de perfil |

**Decisión acertada:** el puente `MV/auth-bridge.js` espera a que Firebase restaure la sesión antes de crear los ViewModels, evitando el problema clásico de que el usuario vea el login al recargar la página aunque ya tenga sesión activa.

### 4.2 Cloud Firestore

Base de datos NoSQL de Google gestionada en la nube. Almacena los documentos principales del proyecto en colecciones y subcolecciones.

| Colección / Subcolección | Contenido principal |
|---|---|
| `games/{gameId}` | Juegos de la tienda: título, precio, géneros, plataformas, portada, calificación, estado activo/inactivo |
| `games/{gameId}/reviews/{uid}` | Reseñas de usuarios (una por usuario y juego, ID = UID) |
| `offers/{offerId}` | Ofertas y descuentos: precios, fechas de inicio y fin, estado activo |
| `users/{uid}` | Perfiles de usuario: nombre, email, rol, nivel, XP, géneros favoritos, país, biografía |
| `users/{uid}/wishlist/{gameId}` | Lista de deseos de cada usuario (una entrada por juego) |
| `posts/{postId}` | Publicaciones de la comunidad: título, contenido, autor, juego relacionado, contadores |
| `posts/{postId}/comments/{commentId}` | Comentarios de los posts |
| `posts/{postId}/likes/{uid}` | Likes de los usuarios a los posts (ID = UID, idempotente) |
| `stats/global` y `stats/daily-*` | Contadores y métricas para el panel de administración |

- Uso de `serverTimestamp()` para fechas consistentes entre cliente y servidor.
- IDs deterministas (UID como ID de documento) que hacen operaciones idempotentes.
- Incrementadores atómicos con `increment()` para contadores de likes y comentarios.
- Borrado lógico de juegos (`isActive: false`) que preserva historial de reseñas.

### 4.3 SDK de Firebase (CDN)

El SDK se carga directamente desde `https://www.gstatic.com/firebasejs/10.12.2/` mediante `import()` dinámico. No requiere `npm install` ni un proceso de build.

- `firebase-app.js`: inicialización de la aplicación Firebase.
- `firebase-auth.js`: funcionalidades de autenticación.
- `firebase-firestore.js`: lectura y escritura en la base de datos.
- Versión fijada (10.12.2): evita cambios inesperados por actualizaciones automáticas.

### 4.4 Imágenes y recursos visuales

| Servicio / Recurso | Rol en el proyecto |
|---|---|
| `V/assets/` | 13 portadas locales de juegos (600 × 900 px, ~8.1 MB total) |
| jsDelivr CDN | Portadas externas servidas desde repositorio GitHub (`BASE_IMAGENES` en `M/modelo.js`) |
| placehold.co | Imagen de respaldo automática si una portada no carga |
| Google Fonts | Bricolage Grotesque (títulos) e Instrument Sans (texto de cuerpo) |

El motor MVVM incluye un binding `respaldo` que escucha el evento `error` de las imágenes y sustituye la URL por una imagen de placeholder automáticamente. Esto garantiza que la tienda nunca muestre imágenes rotas, incluso si falla el CDN o una portada local.

### 4.5 Entorno de desarrollo

| Herramienta | Cómo se usa |
|---|---|
| VS Code + Live Server | Extensión de Visual Studio Code para levantar un servidor local con recarga automática |
| Python `http.server` | Alternativa sin extensiones: `python3 -m http.server 5500` |
| `npx serve` | Alternativa si se dispone de Node.js |
| Git + GitHub | Control de versiones con historial por fases y commits descriptivos |
| OpenCode + skills | Asistencia de IA con skills especializadas (frontend-design, ponytail-workshop, security-audit, web-design-guidelines) |

**Requisito clave documentado en el README:** las páginas no deben abrirse con doble clic (`file://`), porque los `import()` de los módulos necesitan protocolo `http://` o `https://`. Un servidor local es obligatorio para ejecutar el proyecto correctamente.

---

## 5. Arquitectura MVVM y flujo de arranque

### 5.1 Patrón MVVM propio

LEVEL_UP implementa su propio motor MVVM en `MV/motor.js` en lugar de usar un framework como React, Vue o Angular. El patrón separa claramente las responsabilidades:

| Capa | Responsabilidad | Archivos clave |
|---|---|---|
| Modelo (M/) | Datos y almacenamiento: Firestore, Auth, localStorage | `auth.model.js`, `users.model.js`, `games.model.js`, `reviews.model.js`, `posts.model.js`, `offers.model.js`, `stats.model.js`, `carrito.model.js`, `modelo.js` |
| Vista (V/) | HTML semántico con bindings declarativos `data-bind` | `index.html`, `catalogo.html`, `juego.html`, `admin.html`, entre otros |
| ViewModel (MV/) | Estado de pantalla, lógica de interacción y acciones del usuario | `app.js`, `auth-bridge.js`, `motor.js`, `catalogo.js`, `juego.js`, `carrito.js`, `checkout.js`, `comunidad.js`, `cuenta.js`, `admin.js`, `login.js`, `registro.js`, `onboarding.js`, `inicio.js`, `navbar.js`, `mapeo-juegos.js`, `experiencia.js` |

### 5.2 Motor de bindings (motor.js)

El motor implementa cuatro primitivas de reactividad:

| Primitiva | Función |
|---|---|
| `observable(valor)` | Valor reactivo con métodos `get()` y `set()`. Notifica a los dependientes al cambiar. |
| `computed(fn)` | Valor derivado que se recalcula automáticamente cuando cambian sus dependencias. |
| `efecto(fn)` | Ejecuta una función y la reejecuta cada vez que cambian los observables que usa. |
| `data-bind` | Atributo HTML declarativo que vincula el DOM con el estado del ViewModel. |

El sistema soporta las directivas: `text`, `show`, `value`, `each`, `click`, `submit`, `class`, `src`, `href`, `alt`, `disabled`, `checked`, `style`, `html`, `aria-valuenow` y `aria-label`. En total hay más de 450 bindings activos en las 13 páginas HTML.

### 5.3 Flujo de arranque

1. Cada HTML carga los scripts base: `M/modelo.js`, `MV/motor.js`, `MV/navbar.js` y `MV/auth-bridge.js`.
2. `auth-bridge.js` crea `window.AuthListo`, importa `M/auth.model.js` y espera a que Firebase restaure la sesión (`esperarSesion`).
3. `MV/app.js` escucha `DOMContentLoaded`, espera `AuthListo` y luego crea el navbar y el ViewModel de la página actual.
4. El ViewModel carga datos de Firestore mediante `import()` dinámico y actualiza los observables.
5. El motor repinta automáticamente las zonas vinculadas con `data-bind` cuando el estado cambia.

Este diseño resuelve correctamente el problema de la sesión asíncrona de Firebase y garantiza que el usuario nunca se quede en un estado intermedio entre autenticado y no autenticado.

---

## 6. Modelo de datos en Firestore

El proyecto modela sus datos en Cloud Firestore siguiendo un esquema de documentos y subcolecciones.

| Entidad | Campos principales |
|---|---|
| Juego (`games/{id}`) | `title`, `slug`, `description`, `price`, `genres[]`, `platforms[]`, `coverUrl`, `releaseDate`, `ratingAvg`, `ratingCount`, `reviewCount`, `ownersCount`, `isFeatured`, `isActive`, `createdAt`, `updatedAt` |
| Reseña (`reviews/{uid}`) | `userId`, `userName`, `rating` (1-5), `comment`, `createdAt`, `updatedAt` |
| Oferta (`offers/{id}`) | `gameId`, `gameTitle`, `coverUrl`, `oldPrice`, `newPrice`, `discountPercent`, `startDate`, `endDate`, `isActive` |
| Usuario (`users/{uid}`) | `username`, `displayName`, `email`, `photoURL`, `bio`, `birthDate`, `country`, `role`, `level`, `xp`, `favoriteGenres`, `isActive`, `createdAt`, `updatedAt` |
| Wishlist (`wishlist/{gameId}`) | `gameId`, `title`, `coverUrl`, `price`, `addedAt` |
| Post (`posts/{id}`) | `title`, `content`, `type`, `gameId`, `gameTitle`, `authorId`, `authorName`, `likesCount`, `commentsCount`, `createdAt` |
| Comentario (`comments/{id}`) | `authorId`, `authorName`, `content`, `createdAt` |
| Like (`likes/{uid}`) | Datos mínimos del like, ID = UID del usuario |
| Stats global / diaria | Contadores de juegos, usuarios, reseñas, posts, compras e ingresos |

### 6.1 Decisiones de modelado destacadas

- **IDs deterministas:** una reseña por usuario y juego, un like por usuario, un ítem de wishlist por juego. Esto evita duplicados sin lógica adicional.
- **Denormalización controlada:** los posts y ofertas guardan copias de título y portada del juego para lecturas rápidas sin joins.
- **Contadores denormalizados en posts:** `likesCount` y `commentsCount` evitan consultas N+1 al renderizar el feed.
- **`serverTimestamp()` en escritura:** todas las fechas de creación y actualización vienen del servidor, no del reloj del cliente.
- **Borrado lógico:** los juegos no se eliminan físicamente, se marcan como inactivos (`isActive: false`).

---

## 7. Funcionalidades implementadas

El proyecto cuenta con flujos completos de punta a punta. Cada uno está implementado con su respectivo ViewModel, modelo y vistas HTML.

| Funcionalidad | Descripción | Estado |
|---|---|---|
| Registro de usuario | Formulario con validación de email, contraseña, edad mínima (13 años) y aceptación de términos. Crea cuenta en Firebase Auth y perfil en Firestore. | Operativo |
| Inicio de sesión | Autenticación con Firebase Auth, restauración de sesión al recargar y traducción de errores al español. | Operativo |
| Recuperación de contraseña | Envío de correo de restablecimiento mediante `sendPasswordResetEmail`. | Operativo |
| Cierre de sesión | `signOut` de Firebase y limpieza de estado de la aplicación. | Operativo |
| Catálogo de juegos | Listado de juegos con búsqueda reactiva, filtros por plataforma y género, chips de filtro y ordenamiento. | Operativo |
| Ofertas y descuentos | Lista de ofertas activas con precio original tachado, porcentaje de descuento y destacado de mayor descuento. | Operativo |
| Detalle de juego | Vista individual por `?id=` con portada, descripción, precio, reseñas, botón de compra y wishlist. | Operativo |
| Reseñas | Una reseña por usuario y juego, calificación de 1 a 5 estrellas, comentario mínimo de 10 caracteres, edición y borrado propio. | Operativo |
| Wishlist | Agregar y quitar juegos de la lista de deseos, persistida en Firestore por usuario. | Operativo |
| Carrito de compras | Carrito en `localStorage` con cantidades, subtotales, total y sincronización entre pestañas mediante evento `storage`. | Operativo |
| Checkout simulado | Formulario de pago con tarjeta de prueba, validación de formato y vigencia, botón bloqueado hasta que todo es válido, sin almacenar datos de tarjeta. | Operativo |
| Gamificación (XP y niveles) | Sistema de experiencia por acciones: reseña (+20), post (+10), comentario (+5), compra (+50 por unidad). Nivel = `floor(xp/100) + 1`. | Operativo |
| Comunidad | Feed de posts con título, contenido, tipo y juego relacionado. Like/unlike con contador, comentarios con contador, borrado de post y comentario propio. | Operativo |
| Panel de administración | Dashboard con métricas, CRUD de juegos y ofertas, gestión de usuarios (rol y ban/desban), moderación de posts y borrado lógico. | Operativo |
| Onboarding de géneros | Selección de géneros favoritos guardada en el perfil del usuario para futuras recomendaciones. | Operativo |
| Perfil de usuario | Edición de país, biografía, géneros y foto de perfil (comprimida a 512 px mediante Canvas y guardada en `localStorage`). | Operativo |
| Páginas legales | Términos y condiciones y política de privacidad con datos de contacto. | Operativo |

---

## 8. Decisiones técnicas acertadas

El proyecto tomó varias decisiones de diseño que han demostrado ser adecuadas para su alcance y que vale la pena destacar:

1. **Cero dependencias de frontend.** No hay React, Vue, Angular, jQuery ni Bootstrap. Esto reduce el tamaño del bundle, elimina problemas de versiones y hace que el proyecto sea fácil de entender y mantener.
2. **Motor MVVM propio.** Implementar `observable`, `computed`, `efecto` y `data-bind` desde cero demuestra comprensión profunda de reactividad y arquitectura de interfaces.
3. **Puente de autenticación.** Esperar a que Firebase restaure la sesión antes de renderizar las ViewModels evita parpadeos y redirecciones incorrectas.
4. **Fallback del catálogo.** Si Firestore no está disponible, la tienda usa una semilla local de 13 juegos y nunca se queda vacía.
5. **Imágenes con respaldo.** El binding `respaldo` sustituye automáticamente imágenes fallidas por placeholders, evitando huecos visuales.
6. **IDs deterministas en Firestore.** Usar el UID como ID de documento para reseñas y likes hace las operaciones idempotentes y seguras contra duplicados.
7. **`serverTimestamp()` y `increment()`.** Uso correcto de primitivas de Firestore para fechas consistentes y contadores atómicos.
8. **Borrado lógico.** Marcar juegos como inactivos en lugar de eliminarlos preserva el historial de reseñas asociadas.
9. **Checkout honesto.** El pago es explícitamente simulado y no se almacenan datos de tarjeta, lo cual es seguro y transparente.
10. **Documentación completa.** `README.md` y `DOCUMENTACION.md` explican arquitectura, archivos, cómo agregar juegos y cómo probar el proyecto.
11. **Sistema de diseño con tokens.** Variables CSS permiten retematizar toda la aplicación cambiando pocos valores en `:root`.
12. **Accesibilidad desde el diseño.** `focus-visible`, `prefers-reduced-motion`, `aria-live` y labels no son parches posteriores, están integrados desde el inicio.

---

## 9. Oportunidades de mejora por área

Estas son mejoras sugeridas para evolucionar el proyecto de MVP académico a portafolio profesional o aplicación lista para producción. Se presentan por área de impacto.

### 9.1 Tooling y procesos de desarrollo

- Agregar `package.json` con scripts de desarrollo (`dev`, `lint`, `test`, `build`).
- Introducir Vite como servidor de desarrollo y bundler para producción.
- Configurar ESLint y Prettier para estilo de código uniforme.
- Agregar pruebas unitarias con Vitest y pruebas de extremo a extremo con Playwright (login, catálogo, carrito, checkout).
- Configurar GitHub Actions para ejecutar lint y pruebas en cada push.
- Agregar `.gitattributes` y `.editorconfig` para normalizar saltos de línea (CRLF/LF).
- Agregar `.gitignore` y `LICENSE` al repositorio.

### 9.2 Backend y seguridad

- Versionar reglas de Firestore (`firestore.rules`) y desplegarlas con Firebase CLI.
- Bloquear campos sensibles (`role`, `xp`, `isActive`) en reglas de Firestore para evitar escalada de privilegios desde el cliente.
- Forzar `role: "user"` al crear perfiles, sin confiar en lo que envía el cliente.
- Activar Firebase App Check para proteger el backend de clientes no autorizados.
- Agregar verificación de correo electrónico tras el registro.
- Usar mensaje genérico en recuperación de contraseña para evitar enumeración de cuentas.

### 9.3 Base de datos y datos

- Escuchar cambios en tiempo real con `onSnapshot` para catálogo y feed.
- Habilitar persistencia offline con `enableIndexedDbPersistence`.
- Paginar consultas con `limit()` y `startAfter()` en catálogo, feed de comunidad y listado de usuarios.
- Actualizar agregados de calificación (`ratingAvg`, `ratingCount`) en transacción o Cloud Function al crear/editar/borrar reseñas.
- Crear colecciones de órdenes (`orders`) y biblioteca (`users/{uid}/library`) para registrar compras reales.
- Usar transacciones para otorgar XP y evitar pérdida de experiencia por acciones concurrentes.

### 9.4 Experiencia de usuario y rendimiento

- Convertir portadas a WebP/AVIF y generar versiones pequeñas (300 × 450 px) para tarjetas.
- Agregar `loading="lazy"` y `decoding="async"` a imágenes fuera del viewport.
- Añadir `width` y `height` a imágenes para evitar layout shift.
- Mover Google Fonts a `<link rel=preconnect>` para acelerar la primera pintura.
- Implementar skip link al contenido principal para usuarios de teclado.
- Añadir `meta description` y Open Graph por página para compartir en redes.
- Unificar países y géneros en un módulo de constantes para evitar duplicación en HTML y JS.
- Usar `favoriteGenres` para una sección de recomendaciones personalizadas.

### 9.5 Despliegue y observabilidad

- Publicar en Firebase Hosting con HTTPS y CDN global.
- Configurar Firebase Analytics para medir visitas, juegos vistos y compras simuladas.
- Integrar Sentry o similar para capturar errores en producción.
- Separar entornos de desarrollo y producción con proyectos de Firebase distintos.
- Considerar PWA con service worker para modo offline e instalación como aplicación.

---

## 10. Hoja de ruta por etapas

### 10.1 Etapa 1 — Consolidar el MVP (inmediata)

- Versionar y desplegar reglas de Firestore.
- Bloquear campos sensibles en reglas y en `updateUserProfile`.
- Sembrar datos de stats para que el dashboard del admin no aparezca vacío.
- Corregir el comportamiento del carrito si falla el otorgamiento de XP.
- Filtrar géneros sobre el array completo, no solo el primer género.

### 10.2 Etapa 2 — Profesionalizar el repositorio (corta)

- Agregar `package.json`, ESLint, Prettier y `.gitattributes`.
- Agregar pruebas con Vitest y Playwright.
- Configurar CI con GitHub Actions.
- Migrar a Vite para desarrollo y build de producción.

### 10.3 Etapa 3 — Datos reales y backend (media)

- Crear órdenes y biblioteca de juegos comprados.
- Actualizar ratings y contadores de forma transaccional.
- Paginar catálogo y comunidad.
- Activar persistencia offline y escucha en tiempo real.

### 10.4 Etapa 4 — Producto y portafolio (larga)

- Migrar fotos de perfil a Firebase Storage.
- Optimizar imágenes a WebP con lazy loading.
- Desplegar en Firebase Hosting con dominio propio.
- Agregar Analytics, Sentry y entornos separados.
- Evaluar PWA y notificaciones push.

---

## 11. Guion y orden de demo para la presentación

Orden sugerido para demostrar el proyecto en una exposición académica o de portafolio:

| Paso | Pantalla | Qué mostrar |
|---|---|---|
| 1 | Inicio | Catálogo con ofertas destacadas y diseño oscuro estilo Steam. |
| 2 | Catálogo | Búsqueda reactiva, filtros por plataforma y género, chips de filtro. |
| 3 | Detalle de juego | Portada, descripción, precio, reseñas y botón de compra. |
| 4 | Reseñas | Publicar una reseña, calificar y editar/borrar la propia. |
| 5 | Wishlist | Agregar un juego a favoritos y quitarlo. |
| 6 | Carrito | Agregar unidades, ver subtotal y total, sincronizar entre pestañas. |
| 7 | Checkout | Llenar formulario de tarjeta de prueba, validaciones y confirmación de compra simulada. |
| 8 | Comunidad | Crear un post, dar like, comentar y ver contadores actualizados. |
| 9 | Cuenta | Ver nivel, XP, biografía, géneros y cambiar foto de perfil. |
| 10 | Admin | Dashboard, CRUD de juegos y ofertas, gestión de usuarios y moderación de posts. |

**Mensaje clave para la presentación:** LEVEL_UP está construido con estándares web puros, sin frameworks de frontend, con un motor MVVM propio y backend serverless en Firebase. Está listo para demostrar y tiene una hoja de ruta clara para evolucionar a producción.

---

## 12. Conclusiones

LEVEL_UP demuestra que no se necesita un ecosistema complejo para construir una aplicación web funcional y atractiva. Con HTML, CSS y JavaScript vanilla, más los servicios gestionados de Firebase, el proyecto entrega catálogo, autenticación, base de datos, carrito, comunidad, gamificación y panel de administración en un paquete ligero y mantenible.

El mayor mérito técnico no es la cantidad de funciones, sino cómo están construidas: separación real de responsabilidades, motor de reactividad propio, carga bajo demanda de módulos, IDs deterministas en la base de datos y accesibilidad integrada desde el diseño.

Para convertirlo en un proyecto de portafolio profesional, el siguiente paso no es reescribirlo, sino agregar una capa de profesionalización: reglas de Firestore versionadas, pruebas automatizadas, CI, optimización de imágenes y despliegue en Firebase Hosting. Con esos cambios, LEVEL_UP pasará de ser un excelente proyecto académico a una aplicación sólida lista para usuarios reales.

---

## 13. Anexos

### 13.1 Comandos para ejecutar el proyecto

**Opción A — VS Code + Live Server:**

1. Abrir la carpeta del proyecto en VS Code.
2. Instalar la extensión Live Server.
3. Clic derecho sobre `V/index.html` y elegir **Open with Live Server**.
4. URL resultante: `http://127.0.0.1:5500/V/index.html`

**Opción B — Python (sin instalar nada extra):**

```bash
python3 -m http.server 5500
```
Abrir el navegador en: `http://localhost:5500/V/index.html`

**Opción C — Node.js:**

```bash
npx serve .
```

### 13.2 Mapa de archivos principales

| Carpeta | Contenido |
|---|---|
| `M/` | Modelos de datos: auth, users, games, reviews, posts, offers, stats, carrito, modelo y firebase-config. |
| `MV/` | ViewModels y motor MVVM: motor, app, auth-bridge, navbar, catalogo, juego, carrito, checkout, comunidad, cuenta, admin, login, registro, onboarding, inicio, mapeo-juegos, experiencia. |
| `V/` | Vistas HTML y estilos: 13 páginas, `estilos.css` y carpeta `assets` con 13 portadas. |
| `README.md` | Documentación principal del proyecto. |
| `DOCUMENTACION.md` | Guía detallada para colaboradores. |

### 13.3 Glosario

| Término | Significado en este reporte |
|---|---|
| MVVM | Modelo-Vista-ViewModel, patrón de arquitectura que separa datos, interfaz y lógica de presentación. |
| MPA | Multiple Page Application, aplicación con varias páginas HTML independientes en lugar de una sola aplicación de página única (SPA). |
| Firestore | Base de datos NoSQL gestionada de Google, parte de Firebase. |
| SDK modular | Versión del SDK de Firebase que permite importar solo las funciones necesarias, reduciendo el tamaño del bundle. |
| localStorage | Almacenamiento local del navegador que persiste datos entre sesiones. |
| serverTimestamp | Función de Firestore que escribe la hora del servidor en lugar del reloj del cliente. |
| data-bind | Atributo HTML propio del motor MVVM que vincula el estado del ViewModel con el DOM. |
| CDN | Content Delivery Network, red de servidores que distribuye archivos estáticos (imágenes, fuentes, SDK). |
