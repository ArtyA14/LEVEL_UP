/* MV/experiencia.js — Helper de XP compartido (Fase E).
   Otorga puntos en users/{uid} con M/users.model.js sumarXp y mantiene
   al dia la cache de sesion (AuthRepository.usuarioActual) para que el
   perfil muestre el nivel nuevo sin recargar la pagina.

   Puntos acordados:
   - Resena (nueva): +20    - Publicacion: +10
   - Comentario:     +5     - Compra simulada: +50
   Nivel = floor(xp / 100) + 1.

   Como se conecta: script clasico, DESPUES de MV/auth-bridge.js y
   ANTES del ViewModel de la pagina (V/juego.html, V/comunidad.html):
     <script src="../MV/experiencia.js"></script>

   Nunca lanza errores: si falta sesion o Firestore no responde, el XP
   no se otorga y solo se avisa por consola (la accion principal no
   debe fallar por esto). */

window.Experiencia = {
  PUNTOS: {
    resena: 20,
    post: 10,
    comentario: 5,
    compra: 50
  },

  // Otorga puntos si hay sesion. Devuelve { xp, level } o null.
  async otorgar(puntos, motivo) {
    const usuario = typeof AuthRepository !== "undefined" && AuthRepository
      ? AuthRepository.usuarioActual()
      : null;
    if (!usuario || !puntos) {
      return null;
    }
    try {
      const users = await import("../M/users.model.js");
      const resultado = await users.sumarXp(usuario.uid, puntos);
      if (resultado) {
        // Actualiza la cache de sesion: cuenta.html y el navbar leen de aqui.
        usuario.xp = resultado.xp;
        usuario.level = resultado.level;
      }
      return resultado;
    } catch (error) {
      console.warn("No se pudo otorgar XP (" + motivo + ")", error);
      return null;
    }
  },

  // Texto estandar para los mensajes: " (+20 XP)" o "" si no se otorgo.
  texto(puntos, otorgado) {
    return otorgado ? " (+" + puntos + " XP)" : "";
  }
};
