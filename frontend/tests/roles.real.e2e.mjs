// Ejecutar con API activa y DEMO_PASSWORD del entorno de revisión.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, request } from 'playwright';
import { crearServidor } from '../serve-ricardo.mjs';
assert.ok(process.env.DEMO_PASSWORD, 'Configura DEMO_PASSWORD del entorno de revisión');
const output = new URL('../../docs/final/evidencias/', import.meta.url);
await mkdir(output, { recursive: true });
const server = crearServidor(fileURLToPath(new URL('../dist/frontend/browser/', import.meta.url)));
await new Promise((resolve, reject) => { server.once('error', reject); server.listen(4200, 'localhost', resolve); });
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : undefined), headless: true });
const api = await request.newContext({ baseURL: 'http://localhost:8081' });
const results = [];
const check = text => { results.push(text); console.log('OK:', text); };
try {
  for (const rol of ['operador', 'consulta']) {
    const login = await api.post('/api/auth/login', { data: { username: rol, password: process.env.DEMO_PASSWORD } });
    assert.equal(login.status(), 200);
    const headers = { Authorization: `Bearer ${(await login.json()).token}` };
    for (const resource of ['/api/sedes', '/api/estacionamientos', '/api/estacionamientos/999999/accesos']) {
      for (const method of ['POST', 'PUT', 'DELETE']) {
        const response = await api.fetch(resource + (method === 'POST' ? '' : '/999999'), { method, headers, ...(method === 'DELETE' ? {} : { data: {} }) });
        assert.equal(response.status(), 403, `${rol} ${method} ${resource}`);
        check(`${rol}: ${method} ${resource} rechazado con 403`);
      }
    }
    const movimiento = await api.post('/api/estacionamientos/999999/movimientos', { headers, data: {} });
    assert.equal(movimiento.status(), rol === 'consulta' ? 403 : 400);
    check(`${rol}: movimiento directo devuelve ${movimiento.status()}${rol === 'operador' ? ' por datos inválidos, sin registrar nada' : ' por permiso insuficiente'}`);
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    await page.route('https://fonts.googleapis.com/**', route => route.abort());
    await page.goto('http://localhost:4200/sedes');
    await page.locator('#username').fill(rol);
    await page.locator('#password').fill(process.env.DEMO_PASSWORD);
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();
    const home = rol === 'consulta' ? '/historial' : '/operacion';
    await page.waitForURL(`http://localhost:4200${home}`);
    for (const path of ['/sedes', '/estacionamientos']) {
      await page.goto(`http://localhost:4200${path}`);
      await page.waitForURL(`http://localhost:4200${home}`);
      await page.getByRole('heading', { name: rol === 'consulta' ? 'Historial' : 'Operación', exact: true }).waitFor();
      check(`${rol}: URL administrativa ${path} bloqueada con sesión real`);
    }
    await page.screenshot({ path: fileURLToPath(new URL(`rol-${rol}-ruta-bloqueada.png`, output)), fullPage: true });
    await context.close();
  }
  const anonimo = await api.get('/api/sedes');
  assert.equal(anonimo.status(), 401);
  check('Petición sin JWT rechazada con 401');
  await writeFile(new URL('roles-api-real.json', output), JSON.stringify({ fecha: new Date().toISOString(), entorno: 'API real, PostgreSQL exclusivo parkutp_review', resultados: results }, null, 2));
  console.log(`${results.length} comprobaciones reales aprobadas.`);
} finally {
  await browser.close(); await api.dispose(); server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
