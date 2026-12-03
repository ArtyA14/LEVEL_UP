---
name: security-audit
description: Audita defensivamente aplicaciones y código propio para identificar riesgos verificables, incluyendo XSS, CSRF, validación, autorización, secretos y errores sensibles. Úsala antes de corregir vulnerabilidades o revisar cambios de seguridad.
---
# Security Audit — edición didáctica

## Objetivo
Detectar riesgos reales con evidencia del código y proponer la corrección mínima que reduzca el riesgo sin romper el comportamiento legítimo. Una posibilidad genérica no equivale a una vulnerabilidad confirmada.

## Alcance y procedimiento
1. Lee AGENTS.md si existe. Delimita los archivos, rutas y funciones de la aplicación propia o autorizada; identifica entradas controladas por usuarios, límites de confianza, almacenamiento y puntos sensibles.
2. Revisa únicamente los controles aplicables:
   - XSS: salida de datos no confiables en HTML, atributos, JavaScript o DOM; codificación contextual y APIs seguras.
   - CSRF: operaciones que cambian estado y utilizan credenciales automáticas del navegador; tokens y controles pertinentes al contexto.
   - Validación de entradas: tipos, rangos, longitud y valores permitidos en el servidor; inyecciones o rutas de archivos inseguras cuando existan.
   - Autenticación y autorización: permisos en el servidor para operaciones y recursos, no sólo ocultamiento en la interfaz.
   - Secretos y errores sensibles: credenciales en código, configuración, respuestas o registros; exposición de detalles internos.
   - Otros riesgos relevantes sólo cuando exista evidencia concreta y estén dentro del alcance.
3. Para cada hallazgo documenta entrada, recorrido hasta el punto sensible, impacto, precondiciones y evidencia (archivo y línea si es posible). Clasifica como confirmado, necesita validación o no es vulnerabilidad. Asigna prioridad razonada a los confirmados; no inventes severidad ni evidencia.
4. En Plan presenta diagnóstico y corrección mínima; no cambies archivos. Las comprobaciones activas deben ser locales, no destructivas y autorizadas; no uses datos reales ni reveles secretos. No pruebes sistemas de terceros ni publiques versiones vulnerables.
5. En Build, después de aprobación, corrige sólo hallazgos confirmados dentro del alcance. Conserva la funcionalidad y evita dependencias innecesarias. No desactives controles para que las pruebas pasen.
6. Repite las comprobaciones de seguridad y las pruebas de regresión pertinentes. Revisa el diff. Indica limitaciones de cobertura y pruebas no ejecutadas; no declares el sistema seguro en términos absolutos.

## Entrega breve
Para cada hallazgo: estado | prioridad | archivo y evidencia | impacto | corrección mínima | prueba de verificación.
Resume los controles revisados y los pendientes. Si no se confirman vulnerabilidades, indica «No se identificaron hallazgos confirmados dentro del alcance revisado» y explica los límites.
