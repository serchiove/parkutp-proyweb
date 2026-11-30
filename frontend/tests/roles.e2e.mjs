// Pruebas de autorización de rutas con API simulada; no sustituyen la suite Java.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { crearServidor } from '../serve-ricardo.mjs';

const server = crearServidor(fileURLToPath(new URL('../dist/frontend/browser/', import.meta.url)));
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : undefined), headless: true });
let checks = 0;
const check = message => { checks++; console.log(`OK: ${message}`); };

try {
  for (const rol of ['ADMIN', 'OPERADOR', 'CONSULTA']) {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://fonts.googleapis.com/**', route => route.abort());
    await page.route('http://localhost:8081/api/**', route => {
      const path = new URL(route.request().url()).pathname;
      const parking = { id: 1, sedeId: 'A', sedeNombre: 'Sede de prueba', nombre: 'Principal', capacidad: 5, activo: true, ocupados: 0 };
      let body = [];
      if (path === '/api/auth/login') body = { token: 'token-prueba', tipo: 'Bearer', usuario: rol.toLowerCase(), rol };
      else if (path === '/api/sedes') body = [{ id: 'A', nombre: 'Sede de prueba' }];
      else if (path === '/api/estacionamientos') body = [parking];
      else if (path === '/api/estacionamientos/1') body = parking;
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    });

    // Comprueba returnUrl: una URL administrativa no debe saltarse los permisos tras login.
    await page.goto(`${origin}/sedes`);
    await page.waitForURL('**/login?**');
    assert.equal(new URL(page.url()).searchParams.get('returnUrl'), '/sedes');
    await page.getByLabel('Usuario', { exact: true }).fill(rol.toLowerCase());
    await page.getByLabel('Contraseña', { exact: true }).fill('clave-prueba');
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();
    const home = rol === 'CONSULTA' ? '/historial' : '/operacion';
    await page.waitForURL(origin + (rol === 'ADMIN' ? '/sedes' : home));
    check(`${rol}: destino tras login con returnUrl administrativo correcto.`);

    for (const path of ['/sedes', '/estacionamientos']) {
      await page.goto(origin + path);
      await page.waitForURL(origin + (rol === 'ADMIN' ? path : home));
      const nav = page.getByRole('navigation', { name: 'Navegación principal' });
      if (rol === 'ADMIN') {
        await page.getByRole('heading', { name: path === '/sedes' ? 'Sedes' : 'Estacionamientos', exact: true }).waitFor();
      } else {
        assert.equal(await nav.locator(`a[href="${path}"]`).count(), 0);
        assert.equal(await page.getByRole('heading', { name: path === '/sedes' ? 'Sedes' : 'Estacionamientos', exact: true }).count(), 0);
      }
      await page.reload();
      await page.waitForURL(origin + (rol === 'ADMIN' ? path : home));
      check(`${rol}: URL directa ${path}, menú y recarga correctos.`);
    }

    await page.goto(origin + '/operacion');
    await page.getByRole('heading', { name: rol === 'CONSULTA' ? 'Aforo' : 'Operación', exact: true }).waitFor();
    await page.locator('#parking').selectOption('1');
    await page.getByRole('region', { name: 'Aforo actual' }).waitFor();
    if (rol === 'CONSULTA') assert.equal(await page.getByRole('button', { name: 'Registrar movimiento', exact: true }).count(), 0);
    else await page.getByRole('button', { name: 'Registrar movimiento', exact: true }).waitFor();
    check(`${rol}: aforo accesible y registro de movimientos según permiso.`);
    await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: /Historial/ }).click();
    await page.getByRole('heading', { name: 'Historial', exact: true }).waitFor();
    check(`${rol}: navegación interna al historial permitida.`);
    assert.deepEqual(errors, []);
    await context.close();
  }
  console.log(`${checks} comprobaciones de rutas y roles aprobadas (API simulada).`);
} finally {
  await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
