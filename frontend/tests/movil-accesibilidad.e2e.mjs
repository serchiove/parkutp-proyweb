// Verifica presentación y teclado con datos simulados; no modifica PostgreSQL.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { crearServidor } from '../serve-ricardo.mjs';

const server = crearServidor(fileURLToPath(new URL('../dist/frontend/browser/', import.meta.url)));
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : undefined), headless: true });
const evidence = process.env.EVIDENCE_DIR;
if (evidence) await mkdir(evidence, { recursive: true });
let checks = 0;
try {
  for (const width of [320, 360, 390, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'es-PE', reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => sessionStorage.setItem('parkutp.auth.session', JSON.stringify({ token: 'prueba', tipo: 'Bearer', usuario: 'administrador-con-nombre-largo', rol: 'ADMIN' })));
    await page.route('https://fonts.googleapis.com/**', r => r.abort());
    await page.route('http://localhost:8081/api/**', route => {
      const path = new URL(route.request().url()).pathname;
      const parking = { id: 1, sedeId: 'A', sedeNombre: 'Sede de prueba', nombre: 'Zona de estacionamiento con un nombre largo', capacidad: 5, activo: true, ocupados: 1 };
      let body = [];
      if (path === '/api/sedes') body = [{ id: 'A', nombre: 'Sede de prueba' }];
      else if (path === '/api/estacionamientos') body = [parking];
      else if (path === '/api/estacionamientos/1') body = parking;
      else if (path.endsWith('/accesos')) body = [{ id: 1, estacionamientoId: 1, nombre: 'Entrada principal', tipo: 'ENTRADA' }];
      else if (path.endsWith('/movimientos')) body = [{ id: 1, accesoId: 1, estacionamientoId: 1, placa: 'ABC-123', tipo: 'ENTRADA', origen: 'MANUAL', registradoEn: '2026-11-30T12:00:00Z' }];
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    });
    for (const path of ['/login', '/operacion', '/sedes', '/estacionamientos', '/accesos', '/historial']) {
      await page.goto(origin + path);
      await page.locator('h1:visible, h2:visible').first().waitFor();
      if (path !== '/login') {
        await page.getByRole('navigation', { name: 'Navegación principal', exact: true }).waitFor();
        await page.waitForFunction(() => !document.querySelector('[aria-busy="true"]'));
        if (['/operacion', '/accesos', '/historial'].includes(path)) await page.locator('#parking option[value="1"]').waitFor({ state: 'attached' });
      }
      const overflow = await page.evaluate(() => ({ actual: document.documentElement.scrollWidth, viewport: innerWidth }));
      assert.ok(overflow.actual <= overflow.viewport + 1, `${width}px ${path}: desbordamiento ${JSON.stringify(overflow)}`);
      if (path !== '/login') {
        const active = page.locator('.nav-link[aria-current="page"]');
        assert.equal(await active.count(), 1);
        if (width <= 960) {
          for (const link of await page.locator('.nav-link').all()) {
            const box = await link.boundingBox();
            assert.ok(box.height >= 44 && box.x >= 0 && box.x + box.width <= width + 1);
            assert.ok(Number(await link.evaluate(e => getComputedStyle(e).fontSize.slice(0, -2))) >= 11);
          }
        }
        await page.keyboard.press('Tab');
        assert.ok(await page.getByRole('link', { name: 'Saltar al contenido' }).evaluate(e => e === document.activeElement), 'El primer Tab debe ofrecer saltar al contenido');
        await page.keyboard.press('Enter');
        assert.equal(await page.evaluate(() => document.activeElement?.id), 'contenido-principal');
        const table = page.locator('.table-wrap');
        if (await table.count()) {
          await table.focus();
          assert.equal(await table.getAttribute('role'), 'region');
          assert.ok(await table.getAttribute('aria-label'));
          if (await table.evaluate(e => e.scrollWidth > e.clientWidth)) {
            await page.keyboard.press('ArrowRight');
            await page.waitForFunction(() => document.querySelector('.table-wrap').scrollLeft > 0);
          }
        }
      }
      assert.deepEqual(errors, []);
      if (evidence && ['/operacion', '/estacionamientos'].includes(path) && [360, 1440].includes(width)) {
        await page.locator('body').click({ position: { x: 1, y: 1 } });
        await page.screenshot({ path: `${evidence}/${width}-${path.slice(1)}.png`, fullPage: true });
      }
      checks++;
      console.log(`OK ${width}px ${path}: ancho, navegación y teclado`);
    }
    await context.close();
  }
  console.log(`${checks} recorridos aprobados con API simulada.`);
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
