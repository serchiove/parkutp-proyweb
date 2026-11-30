<div align="center">

<img src="frontend/public/parkutp-symbol.svg" width="96" alt="Símbolo de ParkUTP" />

# ParkUTP

### Gestión de estacionamientos universitarios

**Desarrollo Web Integrado · Entrega final — Semana 18**

Angular · Spring Boot · PostgreSQL

**Sergio · Melissa · Ricardo**

[Explorar las pantallas](#pantallas) · [Ejecutar el proyecto](#inicio-local) · [Revisar las pruebas](#pruebas-y-evidencias)

</div>

---

ParkUTP permite administrar sedes y estacionamientos, registrar ingresos y salidas y consultar el aforo y el historial desde una interfaz web con permisos por rol.

La aplicación conecta **Angular con una API REST de Spring Boot y PostgreSQL**. Los registros mostrados son datos de demostración: no representan capacidades ni movimientos institucionales reales.

**Revisión técnica del 29/11/2026:** 72 pruebas Java, 58 comprobaciones del frontend con API simulada, recorridos con PostgreSQL real y 32 solicitudes Postman/Newman con 38 aserciones aprobadas. [Cierre y límites](docs/final/CIERRE-SEMANA18.md) · [Reproducir la revisión](docs/final/REPRODUCIR.md) · [Preparar la defensa](docs/final/DEFENSA.md).

![Operación y disponibilidad del estacionamiento](docs/ricardo/evidencias/api-real/02-ingreso-aforo.png)

*Registro de un ingreso desde Angular y actualización del aforo con la API real.*

## Contenido

- [Funciones y alcance](#funciones-y-alcance)
- [Pantallas](#pantallas)
- [Usuarios y permisos](#usuarios-y-permisos)
- [Arquitectura](#arquitectura)
- [Inicio local](#inicio-local)
- [Pruebas y evidencias](#pruebas-y-evidencias)
- [Recorrido para la demostración](#recorrido-para-la-demostración)
- [Solución de problemas](#solución-de-problemas)
- [Documentación y equipo](#documentación-y-equipo)

## Funciones y alcance

| Módulo | Funciones |
|:---|:---|
| **Sedes** | Crear, listar y editar sedes; confirmar la eliminación y mostrar restricciones por dependencias. |
| **Estacionamientos** | Administrar sede, nombre, capacidad y estado. El backend genera los accesos iniciales de entrada y salida. |
| **Accesos** | Crear, consultar, editar y eliminar accesos cuando las reglas de negocio lo permiten. |
| **Operación** | Registrar entradas y salidas, consultar ocupados y disponibles y actualizar el aforo. |
| **Historial** | Buscar movimientos por fecha de Perú, placa completa o parcial y tipo de movimiento. |
| **Autenticación** | Iniciar sesión con JWT, aplicar permisos y conservar la sesión al recargar la pestaña. |
| **Formularios** | Validar entradas, mostrar errores y avisar sobre cambios sin guardar en Sedes y Estacionamientos. |

El aforo se actualiza al seleccionar un estacionamiento, registrar un movimiento o solicitar una actualización. Los reintentos de movimientos utilizan un UUID para evitar duplicar la operación.

**Fuera del alcance actual:** reservas, cuentas de estudiantes, sensores y barreras físicas, recuperación de contraseñas y administración de usuarios.

## Pantallas

Las capturas siguientes pertenecen a los recorridos documentados contra la API real. Los nombres y cantidades corresponden a registros de prueba.

### Administración de estacionamientos

![Administración de estacionamientos](docs/melissa/evidencias/api-real/01-estacionamiento-editado.png)

*Capacidad y estado editados desde Angular. El listado refleja la respuesta del backend.*

<details>
<summary><strong>Ver Sedes y protección de registros relacionados</strong></summary>

![Sede con estacionamientos asociados](docs/melissa/evidencias/api-real/02-sede-con-zona-409.png)

La API impide eliminar una sede que tiene estacionamientos asociados y la interfaz muestra el motivo.

</details>

<details>
<summary><strong>Ver gestión de accesos</strong></summary>

![Gestión de accesos](docs/ricardo/evidencias/api-real/01-accesos-crud.png)

El administrador configura los accesos del estacionamiento. Los accesos utilizados por movimientos conservan su integridad referencial.

</details>

### Historial de movimientos

![Historial filtrado](docs/ricardo/evidencias/api-real/04-historial-filtrado.png)

*Filtros combinados por fecha, placa y tipo de movimiento.*

<details>
<summary><strong>Ver la interfaz del rol CONSULTA</strong></summary>

![Vista de consulta](docs/ricardo/evidencias/api-real/06-rol-consulta.png)

La vista permite consultar aforo sin mostrar controles para registrar movimientos. El backend también comprueba los permisos.

</details>

## Usuarios y permisos

| Acción | ADMIN | OPERADOR | CONSULTA |
|:---|:---:|:---:|:---:|
| Administrar sedes y estacionamientos | Sí | No | No |
| Abrir las pantallas Sedes y Estacionamientos por URL | Sí | No | No |
| Administrar accesos | Sí | No | No |
| Registrar ingresos y salidas | Sí | Sí | No |
| Consultar accesos, aforo e historial | Sí | Sí | Sí |

Las cuentas de demostración son `admin`, `operador` y `consulta`. La contraseña se configura localmente mediante `DEMO_PASSWORD` y no se publica en el repositorio.

Las rutas administrativas comprueban el rol también al escribir la URL o regresar desde el login. Un usuario sin permiso vuelve a su pantalla inicial. Los datos de estacionamientos siguen disponibles para los selectores de aforo e historial; el backend restringe las escrituras a ADMIN y los movimientos a ADMIN u OPERADOR.

La sesión se conserva en `sessionStorage`: **recargar la pestaña mantiene el acceso**. Cerrar sesión o recibir una respuesta 401 de la API elimina la sesión almacenada. La API valida el JWT y decide los permisos efectivos.

## Arquitectura

| Capa | Tecnología | Responsabilidad |
|:---|:---|:---|
| Interfaz | Angular 22, TypeScript y SCSS | Rutas, formularios, navegación por rol y consumo HTTP. |
| API | Java 21 y Spring Boot 3.2.5 | Reglas de negocio, validaciones y endpoints REST. |
| Seguridad | Spring Security y JWT | Autenticación y autorización. |
| Persistencia | JPA/Hibernate y PostgreSQL | Entidades, consultas y transacciones. |
| Entorno local | Docker Compose | Angular, backend y PostgreSQL con volumen persistente. |
| Pruebas de interfaz | Playwright | Recorridos con API simulada y real. |

```text
parkutp-proyweb/
├── frontend/                 Angular y recorridos Playwright
│   └── src/app/
│       ├── core/             Sesión, guard, interceptor y API
│       ├── layout/           Menú y estructura compartida
│       └── features/         Administración y operación
├── parkutp/                  Backend Spring Boot
│   ├── src/                  Código y pruebas Java
│   ├── scripts/              Inicio y configuración local
│   └── docs/                 Documentación técnica
├── docs/                     Guías y evidencias del equipo
├── compose.yaml              Servicios de Docker
└── README.md                 Guía principal del proyecto
```

Angular es la interfaz principal de la entrega. El backend también conserva las vistas JSP/JSF de los avances anteriores.

## Inicio local

### Requisitos

- Git y Docker Desktop iniciado.
- Node.js compatible con Angular 22 y npm si se ejecuta Angular o sus pruebas fuera de Docker; el entorno local se verificó con Node 24.
- Microsoft Edge para los recorridos de pruebas en Windows.
- Java 21 si se ejecuta el backend fuera de Docker.

### 1. Abrir el proyecto

En PowerShell, para la copia del Escritorio:

```powershell
cd "$env:USERPROFILE\Desktop\parkutp-proyweb"
```

Para una instalación nueva, clonar primero:

```powershell
cd "$env:USERPROFILE\Desktop"
git clone https://github.com/serchiove/parkutp-proyweb.git
cd parkutp-proyweb
```

### 2. Configurar las credenciales

Solo cuando todavía no exista `.env`:

```powershell
powershell -ExecutionPolicy Bypass -File parkutp/scripts/Configurar-Docker.ps1
```

El script solicita la contraseña demo y genera la configuración local. `.env` está excluido de Git.

| Variable | Uso |
|:---|:---|
| `WEB_PORT` | Puerto publicado del backend. Mantén `8081` para usar la configuración actual de Angular y Postman. |
| `DB_PASSWORD` | Contraseña de PostgreSQL. |
| `JWT_SECRET` | Clave de firma de tokens. |
| `DEMO_PASSWORD` | Contraseña inicial de las cuentas de demostración. |
| `CORS_ORIGENES` | Orígenes desde los que el navegador puede llamar a la API. Para usar ambas direcciones locales, incluye `http://localhost:4200,http://127.0.0.1:4200`. |

Si actualizaste una instalación anterior, conserva sus credenciales. Revisa la línea `CORS_ORIGENES` del `.env` existente y agrega `http://127.0.0.1:4200` si falta. El valor del `.env` tiene prioridad sobre el valor predeterminado de Compose.

### 3. Iniciar Angular, backend y base de datos

```powershell
docker compose up -d --build --wait
docker compose ps
```

La primera ejecución construye las imágenes y crea los tres contenedores del grupo `parkutp`. Después, en Docker Desktop → **Containers**, los botones **Start** y **Stop** de la fila del grupo permiten encender o apagar todo el proyecto. Esperar a que los servicios estén saludables antes de iniciar sesión.

El 30/11/2026 se verificó este arranque con los tres servicios saludables y se comprobó el inicio de sesión y la recarga de la pantalla de Operación desde ambas direcciones de Angular.

### 4. Trabajar en las interfaces

Abrir http://localhost:4200 y editar los archivos de `frontend/src` o `frontend/public` desde VS Code. Angular detecta los cambios mediante sondeo y recarga la interfaz. No hace falta iniciar `npm start` en otra terminal ni reconstruir la imagen por cada cambio de HTML, TypeScript o SCSS. El frontend usa un servidor de desarrollo local, no un despliegue de producción.

Si cambian las dependencias (`package.json` o `package-lock.json`) o la configuración de Angular, reconstruir únicamente el frontend desde la raíz:

```powershell
docker compose up -d --build frontend
```

Para ejecutar Angular fuera de Docker de manera alternativa, detener primero su contenedor para liberar el puerto 4200:

```powershell
docker compose stop frontend
cd frontend
npm.cmd ci
npm.cmd start
```

| Servicio | Dirección |
|:---|:---|
| **Aplicación Angular** | [localhost:4200](http://localhost:4200) o [127.0.0.1:4200](http://127.0.0.1:4200) |
| API REST | http://localhost:8081/api |
| Interfaz anterior | http://localhost:8081/login |

### 5. Detener el proyecto

Usar **Stop** en la fila del grupo `parkutp` en Docker Desktop, o ejecutar desde la raíz:

```powershell
docker compose stop
```

Los datos permanecen en el volumen de PostgreSQL. Si se eligió Angular fuera de Docker, detener también su terminal con `Ctrl+C`.

Para abrir la base de esta copia local en pgAdmin, usa `127.0.0.1`, puerto `5433`, base y usuario `parkutp`, y el valor de `DB_PASSWORD` de tu `.env`. El puerto solo escucha en este equipo.

## Pruebas y evidencias

### Resultados de la revisión final — 29/11/2026

| Verificación | Resultado |
|:---|:---|
| Java 21 y base PostgreSQL exclusiva | 72 aprobadas, ninguna omitida |
| Angular con API simulada | 58 aprobadas: 14 administración, 4 formularios, 25 operación y 15 roles |
| Operación con API real | 14 aprobadas |
| Administración con API real | CRUD y conflicto 409 comprobados |
| Rutas y permisos con API real | 25 aprobadas |
| Colecciones Postman mediante Newman | 32 solicitudes y 38 aserciones, sin fallos |
| Reinicio de PostgreSQL y Spring Boot | Aforo e historial conservados |
| JavaScript de interfaz anterior | 10 aprobadas |
| Auditoría npm | Cero vulnerabilidades reportadas |

Informes, capturas y límites en [Cierre de semana 18](docs/final/CIERRE-SEMANA18.md). La interfaz gráfica de Postman no se utilizó para estos resultados. El PPT se mantiene pendiente por decisión del equipo.

### Resultados históricos del avance 3

| Verificación | Resultado | Fecha |
|:---|:---|:---|
| Compilación Angular | Correcta, con advertencias de presupuesto CSS | 18/11/2026 |
| Administración y recarga de sesión, API simulada | 14 comprobaciones aprobadas | 18/11/2026 |
| Aviso de cambios sin guardar, API simulada | 4 comprobaciones aprobadas | 18/11/2026 |
| Accesos, operación, historial y roles, API simulada | 25 comprobaciones aprobadas | 18/11/2026 |
| Operación con API real y PostgreSQL | 14 comprobaciones aprobadas | 17/11/2026 |
| Administración con API real | Crear, editar, validar conflicto y eliminar registros propios: correcto | 17/11/2026 |
| JavaScript de la interfaz anterior | 10 pruebas aprobadas | 17/11/2026 |

**Las 43 comprobaciones simuladas de esa fecha verificaban el frontend.** En el cierre final se ampliaron a 58 y se repitieron Java y persistencia, como indica la tabla actual.

### Ejecutar la verificación del frontend

Desde `frontend`:

```powershell
npm.cmd test
```

El comando compila y ejecuta los cinco recorridos simulados, incluida la autorización de rutas y la vista móvil. Para verificar solo los permisos de las pantallas, ejecutar `npm.cmd run test:roles`: comprueba los tres roles, URLs directas, retorno desde login, recarga y controles de movimientos. El 29/11/2026 sus 15 comprobaciones pasaron; esta prueba utiliza API simulada y no certifica la autorización del servidor.

**Verificación del frontend del 30/11/2026 (`9e12ad9`):** `npm.cmd test` aprobó las 58 comprobaciones de administración, formularios, operación y permisos, más los 30 recorridos de ancho y teclado con API simulada. Para repetir solo los recorridos de interfaz, usa `npm.cmd run test:movil`, que comprueba seis pantallas con anchos de 320, 360, 390, 768 y 1440 píxeles.

Playwright se instala con `npm ci`; Windows utiliza Edge. En otros entornos, configurar `PLAYWRIGHT_CHANNEL` o instalar Chromium mediante `npx playwright install chromium`.

Para compilar sin ejecutar los recorridos:

```powershell
npm.cmd run build
```

La salida se genera en `frontend/dist/frontend/browser`.

<details>
<summary><strong>Recorridos con API real</strong></summary>

Requieren backend activo y credenciales demo disponibles localmente. Utilizar un entorno destinado a revisión.

- `npm.cmd run test:api`: admite `DEMO_PASSWORD` en el entorno o en `.env`. Crea registros identificados con `RIC-` y conserva cuatro movimientos como evidencia.
- `npm.cmd run test:sedes:api`: requiere `MELISSA_DEMO_PASSWORD`. Crea y elimina exclusivamente sus registros.
- `npm.cmd run test:roles:api`: requiere `DEMO_PASSWORD`; comprueba rechazos 401/403 y rutas administrativas con sesiones reales. No crea registros.

Para ejecutar el segundo recorrido con el origen CORS habitual de Docker:

```powershell
$env:TEST_FRONTEND_HOST = 'localhost'
$env:TEST_FRONTEND_PORT = '4200'
npm.cmd run test:sedes:api
```

El puerto debe estar libre. Los recorridos actualizan capturas bajo `docs/`; revisar las diferencias antes de hacer commit.

</details>

<details>
<summary><strong>Advertencias conocidas del cierre</strong></summary>

- Algunos estilos superan el presupuesto de advertencia de 4 kB; la compilación termina correctamente.
- La auditoría del 17/11/2026 reportó alertas en dependencias de desarrollo relacionadas con `picomatch`. No ofrecía una corrección compatible para toda la cadena. No se aplicó una degradación forzada de Angular.
- La auditoría de dependencias de producción de esa fecha no reportó vulnerabilidades.

Detalles en [Cierre APF3](docs/CIERRE-APF3.md).

</details>

## Recorrido para la demostración

1. Iniciar sesión como ADMIN y presentar los permisos.
2. Crear una sede y un estacionamiento activo; revisar los accesos generados.
3. Mostrar una validación y el aviso al salir de un formulario sin guardar.
4. Registrar un ingreso y comprobar el aumento de ocupación.
5. Registrar la salida y buscar la placa en el historial.
6. Recargar la página y mostrar que la sesión permanece activa.
7. Cerrar sesión e ingresar como CONSULTA para mostrar las acciones disponibles.

## Solución de problemas

| Situación | Qué revisar |
|:---|:---|
| PowerShell bloquea `npm.ps1` | Usar `npm.cmd`, como en los ejemplos. |
| Angular no conecta con la API | Comprobar `docker compose ps`, el puerto 8081 y `CORS_ORIGENES`. |
| El login rechaza las credenciales | Usar la contraseña demo configurada en el entorno local. |
| La sesión vence | Iniciar sesión de nuevo; una recarga no renueva un JWT vencido. |
| Un registro no puede eliminarse | Leer el mensaje de la API: puede tener dependencias o historial asociado. |
| El puerto 4200 está ocupado | Detener el servidor Angular anterior antes de iniciar otro. |
| Se abre la interfaz antigua | Entrar a Angular en el puerto 4200. |

## Documentación y equipo

Este README es el punto de entrada del proyecto. Las guías técnicas y las evidencias detalladas se conservan como material de apoyo.

| Material | Enlace |
|:---|:---|
| Cierre técnico de semana 18 | [Resultados y límites](docs/final/CIERRE-SEMANA18.md) |
| Entorno separado y Postman | [Reproducción](docs/final/REPRODUCIR.md) |
| Evidencias históricas de TDD | [Caso y límites](docs/final/TDD.md) |
| Ensayo y preguntas técnicas | [Defensa](docs/final/DEFENSA.md) |
| Documentación histórica del avance 2 | [Guía APF2](docs/Guia-APF2.md) |
| Estado del cierre y límites de verificación | [Cierre APF3](docs/CIERRE-APF3.md) |
| Sedes y estacionamientos | [Guía de Melissa](docs/melissa/LEEME-MELISSA.md) |
| Accesos, operación e historial | [Guía de Ricardo](docs/ricardo/LEEME-RICARDO.md) |
| Imágenes de administración con API real | [Evidencias de Melissa](docs/melissa/evidencias/api-real/) |
| Resultados y capturas de operación | [Evidencias de Ricardo](docs/ricardo/evidencias/api-real/) |

**Equipo:** Sergio, Melissa y Ricardo. Proyecto académico de Desarrollo Web Integrado.
