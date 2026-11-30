# Ensayo de defensa — sin modificar el PPT

## Reparto sugerido, 12–15 minutos

- **Sergio, 3 minutos:** problema, alcance, arquitectura Angular → Spring Boot → PostgreSQL, autenticación JWT y distinción entre guard de interfaz y autorización del servidor.
- **Melissa, 3 minutos:** crear sede y estacionamiento, capacidad/estado, accesos automáticos, validación y conflicto al intentar eliminar una sede con dependencias.
- **Ricardo, 4 minutos:** ingreso, aforo, rechazo de placa duplicada, salida e historial filtrado. Mostrar diferencia entre OPERADOR y CONSULTA.
- **Equipo, 2–5 minutos:** resultados de pruebas, persistencia, decisiones técnicas y preguntas.

## Demo en orden

1. ADMIN crea una sede y un estacionamiento activo de capacidad 5.
2. Mostrar sus accesos de entrada y salida.
3. OPERADOR registra una placa: ocupados 1, disponibles 4.
4. Repetir ingreso y mostrar conflicto sin aumentar el aforo.
5. Registrar salida y buscar la placa en historial.
6. Recargar y comprobar que conserva sesión.
7. CONSULTA revisa aforo; escribir `/sedes` y comprobar redirección.
8. Mostrar resultados Newman: 401 sin token y 403 por rol insuficiente.
9. Mostrar las evidencias de reinicio; no hace falta reiniciar todo en plena exposición.

## Respuestas breves

**¿Por qué JWT y guard?** El guard controla la navegación. El servidor verifica identidad y permisos de cada petición; un botón oculto no es seguridad suficiente.

**¿Qué significa gestionar accesos?** Configurar los puntos de entrada y salida del estacionamiento. No significa administrar cuentas de usuario.

**¿Cómo evitan duplicar un movimiento?** Cada operación lleva un UUID; un reintento conserva ese identificador y no debe incrementar el aforo de nuevo.

**¿Para qué la transacción?** Los cambios relacionados se confirman juntos o se revierten ante un fallo. El control del aforo utiliza bloqueo para coordinar operaciones concurrentes.

**¿Para qué JPQL?** Para consultar el historial con filtros del dominio usando entidades y parámetros, en lugar de concatenar entradas del usuario en SQL.

**¿Una respuesta 401 prueba que no hay inyección SQL?** No. Prueba que ese intento de login fue rechazado. La protección se evalúa revisando consultas parametrizadas y casos relevantes, no solo un payload.

**¿Funciona con sensores?** No están integrados. El alcance actual usa movimientos registrados por usuarios autorizados.

**¿Dónde está desplegado?** La entrega se demuestra localmente con Docker y Angular. El checklist permite una demo reproducible; no afirmar hosting público.

**¿Todas las pruebas son reales?** Hay 58 comprobaciones con API simulada; además hay suite Java, recorridos HTTP con PostgreSQL y 32 peticiones Newman con 38 aserciones. Cada grupo tiene un propósito distinto.

## Antes de exponer

Verificar puertos, cuentas del entorno elegido y datos demo. Abrir las capturas como respaldo. Cada integrante debe ejecutar al menos una vez su recorrido y explicar el archivo donde reside su regla de negocio. No mostrar `.env`, tokens o contraseñas del entorno habitual.
