# Cierre técnico — Semana 18

Revisión del 29 de noviembre de 2026 (hora de Perú), sobre `cb702a6` y los ajustes locales de pruebas de esta revisión. El PPT queda pendiente por indicación de Sergio.

## Resultados ejecutados

| Verificación | Resultado | Evidencia |
|---|---|---|
| Java 21 / Maven / PostgreSQL | 72 pruebas; 0 fallos, 0 errores, 0 omitidas | [Informe por clase](evidencias/pruebas-java.txt) |
| Angular con API simulada | 58 comprobaciones: 14 administración, 4 formularios, 25 operación y 15 roles | `frontend/tests/`, capturas de Melissa y Ricardo |
| Angular con API real: operación | 14 comprobaciones aprobadas | [Resultados](../ricardo/evidencias/api-real/resultados.json) |
| Angular con API real: administración | Crear, editar, conflicto 409 y eliminar registros propios: correcto | [Capturas](../melissa/evidencias/api-real/) |
| Rutas y permisos con API real | 25 comprobaciones aprobadas | [Resultados](evidencias/roles-api-real.json) |
| JavaScript de la interfaz anterior | 10 pruebas aprobadas | `node --test parkutp/scripts/operacion.test.cjs` |
| Postman / Newman: Seguridad | 10 peticiones, 10 aserciones, 0 fallos | [Salida](evidencias/postman-seguridad.txt) |
| Postman / Newman: APF2 | 16 peticiones, 19 aserciones, 0 fallos | [Salida](evidencias/postman-apf2.txt) |
| Postman / Newman: Operación | 6 peticiones, 9 aserciones, 0 fallos | [Salida](evidencias/postman-operacion.txt) |
| Persistencia tras reiniciar PostgreSQL y Spring Boot | Estacionamiento #1, ocupación e historial idénticos | [Antes](evidencias/persistencia-antes.json), [después](evidencias/persistencia-despues.json), [comparación](evidencias/persistencia.txt) |
| Auditoría npm | 0 vulnerabilidades reportadas en dependencias de producción y desarrollo | [Informe](evidencias/npm-audit.json) |
| Instalación limpia del frontend | `npm ci` y build correctos en copia sin `node_modules`, `dist` ni caché Angular | Verificación local en `.verification/frontend`, fuera del repositorio |

Las colecciones se ejecutaron con Newman, no mediante el botón Run de la aplicación Postman. Los informes no contienen tokens ni credenciales. Las pruebas simuladas no se presentan como pruebas de PostgreSQL. Los números de pruebas de distintas capas no deben sumarse para afirmar cobertura funcional independiente.

## Entorno utilizado

Se crearon la red Docker `parkutp-final-review`, el contenedor `parkutp-final-db` y dos bases nuevas: `parkutp_test` para Java (sus pruebas borran tablas) y `parkutp_review` para los recorridos HTTP. El contenedor `parkutp-final-app` utiliza la segunda base y escucha únicamente en `127.0.0.1:8081`. No se utilizó el volumen de trabajo `parkutp_postgres_data`.

El backend se construyó desde el Dockerfile del repositorio con Java 21. Esto evita depender del Java 17 configurado actualmente en el PATH del equipo. Los recorridos Angular sirvieron la compilación real en `localhost:4200` y cerraron ese servidor al terminar.

También se copió el frontend a un directorio de verificación externo al repositorio, sin dependencias ni cachés, y se ejecutaron `npm ci` y `npm run build` correctamente. La construcción Docker reutilizó capas válidas de caché: no se afirma una reconstrucción sin caché ni una instalación en un segundo equipo.

## Cambios de esta revisión

- Se actualizó una prueba antigua de Melissa: esperaba entrar a Sedes en modo lectura; ahora exige redirección para OPERADOR y CONSULTA.
- Se agregó `npm.cmd run test:roles:api`, que verifica permisos HTTP y URLs administrativas con sesiones reales.
- Se regeneraron capturas funcionales y se conservaron informes de Newman y persistencia.
- Se identificaron y documentaron las evidencias TDD históricas, con sus límites.

## Permisos comprobados

ADMIN administra sedes, estacionamientos y accesos. OPERADOR registra movimientos. CONSULTA revisa aforo e historial sin registrar movimientos. Sedes y Estacionamientos son pantallas exclusivas de ADMIN: ocultar el menú y comprobar el rol en las rutas son medidas de interfaz; la API valida las escrituras de forma independiente.

Los GET de sedes, estacionamientos y accesos continúan permitidos a usuarios autenticados de los tres roles, porque suministran información de consulta y selectores. Bloquear una pantalla administrativa no implica bloquear esos datos necesarios para operar.

![CONSULTA redirigido al historial](evidencias/rol-consulta-ruta-bloqueada.png)

## Cierre del checklist

| Punto | Situación |
|---|---|
| Backend, JPA, JPQL, transacciones y JWT | Implementados; suite Java e integración real aprobadas |
| Frontend, formularios, CRUD y errores | Implementados y verificados |
| Postman vigente | Colecciones existentes ejecutadas con Newman; guía para importación incluida |
| Demo reproducible | Dockerfile, README y [guía de reproducción](REPRODUCIR.md); no se requiere hosting según el checklist |
| Persistencia | Comprobada después de reiniciar ambos servicios |
| TDD | Evidencia histórica localizada; ver [explicación y límites](TDD.md) |
| Defensa y PPT | PPT aplazado por el usuario; [guía de ensayo](DEFENSA.md) disponible |

## Límites

Persisten cuatro advertencias de presupuesto CSS; no impiden compilar. La auditoría npm no es una auditoría integral de seguridad y no cubre dependencias Maven. No se afirma despliegue público, prueba de carga, cobertura porcentual, integración con sensores ni recuperación ante pérdida del volumen. Reiniciar servicios preserva datos, pero no equivale a probar backup y restauración. El ensayo oral queda a cargo del equipo.
