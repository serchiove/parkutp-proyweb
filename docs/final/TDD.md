# Evidencia histórica de TDD

## Caso: listar sedes al iniciar

La prueba `deberiaRetornarListaVaciaAlIniciar` espera una lista no nula y de tamaño cero. El caso puede explicarse como el contrato inicial del servicio antes de agregar registros.

1. **RED documentado:** [captura histórica](../../parkutp/evidencias/tdd/01-red-service.jpeg). Muestra clases e imports sin resolver, incluyendo JUnit, y el servicio todavía inexistente. Es evidencia de una fase incompleta, no una salida de Maven que demuestre un fallo de aserción por lógica de negocio. El commit `1768c15` se llama “test RED inicial”, pero contiene el archivo del test vacío: su mensaje no basta para demostrar el ciclo.
2. **GREEN documentado:** `d671125` incorpora repositorio, servicio por constructor y la prueba de lista vacía. `80973b2` organiza el test y agrega contrato HTTP. La [captura GREEN](../../parkutp/evidencias/tdd/02-green-service.jpeg) muestra resultados aprobados. El segundo test de esa captura valida un objeto Sede; no debe presentarse como una segunda prueba de lógica de Service.
3. **Refactorización observable:** en `70c422c`, la búsqueda deja de recorrer `obtenerTodas().stream()` dentro del servicio y delega en `sedeRepository.obtenerPorId(id)`. Esto concentra la búsqueda en el repositorio. El mismo commit agrega PUT y DELETE, así que no es un commit exclusivamente de refactorización ni prueba por sí mismo que la suite permaneció verde en ese instante.

Las imágenes RED/GREEN se incorporaron al repositorio en `848a7bf`. El historial también conserva `5e57094` y `5df7c5c` con ampliaciones de pruebas y CRUD.

## Cómo explicarlo sin exagerar

“Definimos el comportamiento esperado de la lista de sedes y construimos el servicio y repositorio para cumplirlo. Conservamos capturas de la fase incompleta y de pruebas aprobadas. Después delegamos la búsqueda por identificador al repositorio. Nuestro historial permite mostrar esa evolución, aunque no registra una ejecución automatizada de cada transición.”

## Diferencia con la verificación final

Hoy se verificaron 72 pruebas Java, con cero errores, fallos u omisiones. Eso demuestra el resultado de la suite actual, pero no convierte retrospectivamente todo el desarrollo en TDD. Para una exigencia estricta de dos pruebas Service y dos MockMvc del APF1, mostrar el código histórico concreto y reconocer que una prueba de getters no sustituye una prueba de negocio.
