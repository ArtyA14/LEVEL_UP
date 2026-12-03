---
name: ponytail-workshop
description: Revisa código y planes para evitar sobreingeniería, duplicación y dependencias innecesarias. Úsala para simplificar cambios o elegir la solución mínima que satisfaga los requisitos sin perder funcionalidad.
---
# Ponytail Workshop

## Objetivo
Resolver el problema con la menor complejidad necesaria, conservando la funcionalidad, seguridad, legibilidad y convenciones del proyecto. Menos código no es un objetivo por sí mismo.

## Procedimiento
1. Lee AGENTS.md si existe y comprende el requisito, el código relacionado y sus restricciones. Inspecciona únicamente archivos pertinentes.
2. Identifica duplicación real, abstracciones prematuras, dependencias evitables, configuración redundante y funcionalidades no solicitadas.
3. Prefiere reutilizar componentes existentes, capacidades nativas del lenguaje y soluciones directas. Compara alternativas sólo si aportan valor. Conserva las abstracciones que ya tienen una justificación.
4. Propón cambios pequeños y reversibles. Indica qué conservar, qué simplificar, por qué y cómo verificar que no cambia el comportamiento requerido. No inventes problemas para justificar cambios.
5. En modo Plan no escribas archivos ni ejecutes acciones que modifiquen el proyecto. En Build implementa únicamente el alcance aprobado; evita refactorizaciones ajenas al requisito.
6. Ejecuta las pruebas pertinentes cuando sea posible, revisa el diff y declara qué fue verificado y qué sigue pendiente. No afirmes haber probado algo que no ejecutaste.

## Límites
- No incorporar frameworks, paquetes o patrones nuevos sin una necesidad demostrable y aprobación.
- No eliminar validaciones, controles de seguridad, accesibilidad, manejo de errores o pruebas útiles para reducir líneas.
- No reemplazar toda la arquitectura ni cambiar contratos, datos o interfaces públicas sin autorización.
- No generar listados extensos, análisis de carpetas irrelevantes ni archivos adicionales innecesarios.

## Entrega breve
- Diagnóstico: hallazgos concretos con archivo y ubicación cuando aplique.
- Propuesta: cambios mínimos, justificación y pruebas.
- Si se implementó: archivos modificados, resultados de pruebas y pendientes.
- Si no existe una mejora justificada, responde: «No hace falta cambiar nada», explicando brevemente por qué.
