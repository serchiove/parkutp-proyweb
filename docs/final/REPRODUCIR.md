# Reproducir la revisión final

Usar Docker Desktop en funcionamiento, Node compatible con Angular y Edge. Ejecutar desde la raíz del repositorio. Los nombres siguientes pertenecen exclusivamente al entorno de revisión. Los puertos 8081 y 4200 deben estar libres; no iniciar a la vez la aplicación habitual y la de revisión.

## Primera preparación del entorno aislado

Estos comandos crean recursos nuevos. Si ya existen por esta revisión, pasar al apartado siguiente. Las contraseñas de ejemplo son solo para este entorno local descartable, no para una publicación.

```powershell
docker network create parkutp-final-review
docker run -d --name parkutp-final-db --network parkutp-final-review -e POSTGRES_DB=parkutp_test -e POSTGRES_USER=parkutp_test -e POSTGRES_PASSWORD=solo-pruebas-locales postgres:18
docker exec parkutp-final-db pg_isready -U parkutp_test -d parkutp_test
```

Esperar a que `pg_isready` confirme que acepta conexiones. Crear la base de recorridos y construir el backend:

```powershell
docker exec parkutp-final-db createdb -U parkutp_test parkutp_review
docker build -t parkutp:final-review .
docker run -d --name parkutp-final-app --network parkutp-final-review -p 127.0.0.1:8081:8081 -e DB_URL=jdbc:postgresql://parkutp-final-db:5432/parkutp_review -e DB_USER=parkutp_test -e DB_PASSWORD=solo-pruebas-locales -e DEMO_PASSWORD=ParkUTP-Final-Demo-2026 -e JWT_SECRET=clave-exclusiva-entorno-de-pruebas-locales-2026-final -e CORS_ORIGENES=http://localhost:4200 parkutp:final-review
docker logs --tail 15 parkutp-final-app
```

## Volver a iniciar el entorno ya creado

```powershell
docker start parkutp-final-db
docker start parkutp-final-app
```

## Java en su propia base

La suite limpia tablas de `parkutp_test`. No cambiarla a `parkutp_review` ni a la base personal. Desde la raíz:

```powershell
$backendPruebas = Join-Path (Get-Location) 'parkutp'
docker run --rm --network parkutp-final-review -e TEST_DB_URL=jdbc:postgresql://parkutp-final-db:5432/parkutp_test -e TEST_DB_USER=parkutp_test -e TEST_DB_PASSWORD=solo-pruebas-locales -v "${backendPruebas}:/work" -v parkutp-final-maven:/root/.m2 -w /work maven:3.9-eclipse-temurin-21 mvn -B -ntp test
node --test parkutp/scripts/operacion.test.cjs
```

## Angular

```powershell
cd frontend
npm.cmd ci
npm.cmd test
$env:DEMO_PASSWORD = 'ParkUTP-Final-Demo-2026'
npm.cmd run test:api
$env:MELISSA_DEMO_PASSWORD = $env:DEMO_PASSWORD
$env:TEST_FRONTEND_HOST = 'localhost'
$env:TEST_FRONTEND_PORT = '4200'
npm.cmd run test:sedes:api
npm.cmd run test:roles:api
```

Ejecutar cada comando después de que el anterior finalice. Los recorridos reales ocupan el puerto 4200 temporalmente: no ejecutar `npm start` al mismo tiempo. Ricardo conserva sus movimientos de demostración y Melissa elimina solo sus registros. Las capturas se regeneran bajo `docs/`.

Para la demostración manual, usar `npm.cmd start` al terminar las pruebas y abrir `http://localhost:4200`. Cuentas del entorno aislado: `admin`, `operador`, `consulta`; contraseña de ejemplo `ParkUTP-Final-Demo-2026`. No confundirlas con las credenciales del entorno habitual.

## Postman y Newman

En Postman, pulsar **Import** y seleccionar las colecciones `Seguridad-ParkUTP`, `APF2-ParkUTP` y `Operacion-ParkUTP` dentro de `parkutp/postman/`. Configurar un entorno local con `baseUrl = http://localhost:8081` y `demoPassword` del entorno de revisión. Ejecutar cada colección completa para que sus login preparen los tokens. No compartir exportaciones con contraseñas o tokens.

La ejecución comprobada en esta revisión usa Newman. Desde la raíz:

```powershell
npx.cmd --yes --package=newman newman run parkutp/postman/Seguridad-ParkUTP.postman_collection.json --env-var demoPassword=ParkUTP-Final-Demo-2026
npx.cmd --yes --package=newman newman run parkutp/postman/APF2-ParkUTP.postman_collection.json --env-var demoPassword=ParkUTP-Final-Demo-2026
npx.cmd --yes --package=newman newman run parkutp/postman/Operacion-ParkUTP.postman_collection.json --env-var demoPassword=ParkUTP-Final-Demo-2026
```

## Detener únicamente la revisión

Cerrar Angular con Ctrl+C si se inició manualmente y ejecutar:

```powershell
docker stop parkutp-final-app parkutp-final-db
```

No se necesita borrar contenedores ni volúmenes. Los servicios de otros proyectos quedan intactos.
