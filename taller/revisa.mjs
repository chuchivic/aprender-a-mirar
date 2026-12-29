/* Abre las ocho páginas en las siete medidas de CLAUDE.md, las baja enteras y avisa de lo que esté roto:
   errores en la consola, archivos que no llegan, desplazamiento horizontal y botones de menos de 44 px con el dedo.
     node taller/revisa.mjs                 todas
     node taller/revisa.mjs limon cuadro    solo esas («portada» es la de la raíz)
   Levanta su propio servidor. Necesita Playwright instalado en el ordenador; el repo no lo lleva.
   No sustituye a mirar: no sabe si algo es feo ni si el gesto va bien. */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname, join, normalize} from 'node:path';
import {fileURLToPath} from 'node:url';
let pw; try { pw = createRequire(import.meta.url)('playwright') } catch { console.error('Falta Playwright: npm i -g playwright, y NODE_PATH=$(npm root -g)'); process.exit(2) }

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const TODAS = ['portada', 'blanco', 'trazo', 'sin-linea', 'pensar-a-mano', 'color', 'limon', 'cuadro'];
const MEDIDAS = [[360, 640], [390, 844], [667, 375], [844, 390], [820, 1180], [1180, 820], [1440, 900]];
const TIPO = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg'};
const pide = process.argv.slice(2), malas = pide.filter(p => !TODAS.includes(p));
if (malas.length) { console.error(`No conozco: ${malas.join(', ')}. Valen: ${TODAS.join(', ')}`); process.exit(2) }

const servidor = createServer(async (q, r) => {
  let p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p.endsWith('/')) p += 'index.html';
  try { const b = await readFile(join(RAIZ, p)); r.writeHead(200, {'content-type': TIPO[extname(p)] || 'application/octet-stream'}); r.end(b) } catch { r.writeHead(404); r.end() }
});
await new Promise(f => servidor.listen(0, '127.0.0.1', f));
const CASA = `http://127.0.0.1:${servidor.address().port}/`;
const nav = await pw.chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});

async function mira(pagina, [w, h]) {
  const dedo = w < 1440, avisos = new Set, ctx = await nav.newContext({viewport: {width: w, height: h}, hasTouch: dedo, isMobile: dedo}), p = await ctx.newPage();
  p.on('pageerror', e => avisos.add('error: ' + e.message.split('\n')[0]));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) avisos.add('consola: ' + m.text().slice(0, 160)) });
  p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(CASA)) avisos.add(`no llega: ${r.url().slice(CASA.length)}`) });
  try {
    await p.goto(CASA + (pagina === 'portada' ? '' : pagina + '/'), {waitUntil: 'domcontentloaded'});
    await p.waitForTimeout(1500);
    for (let y = 0, i = 0; i < 80; i++, y += h) {
      const r = await p.evaluate(([y, dedo]) => {
        scrollTo({top: y, behavior: 'instant'});
        const e = document.scrollingElement, chicos = !dedo ? [] : [...document.querySelectorAll('button,[role=button]')].filter(b => {
          const c = b.getBoundingClientRect(), s = getComputedStyle(b);
          return b.checkVisibility() && s.pointerEvents !== 'none' && c.width > 2 && c.bottom > 0 && c.top < innerHeight && Math.min(c.width, c.height) < 43.5;
        }).map(b => `botón de ${Math.round(b.getBoundingClientRect().width)}×${Math.round(b.getBoundingClientRect().height)}: ${(b.textContent.trim() || b.getAttribute('aria-label') || b.id || b.className).slice(0, 40)}`);
        return {sobra: e.scrollWidth - document.documentElement.clientWidth, chicos, fin: y + innerHeight >= e.scrollHeight};
      }, [y, dedo]);
      if (r.sobra > 0) avisos.add(`se mueve de lado: sobran ${r.sobra} px`);
      r.chicos.forEach(c => avisos.add(c));
      if (r.fin) break;
      await p.waitForTimeout(70);
    }
  } catch (e) { avisos.add('no se ha podido mirar: ' + e.message.split('\n')[0]) }
  await ctx.close();
  return {pagina, medida: `${w}×${h}`, avisos: [...avisos]};
}

const cola = (pide.length ? pide : TODAS).flatMap(p => MEDIDAS.map(m => [p, m])), hecho = [], total = cola.length;
await Promise.all(Array.from({length: 4}, async () => { while (cola.length) hecho.push(await mira(...cola.shift())) }));
await nav.close(); servidor.close();
/* el mismo aviso en varias medidas, una sola vez */
const junta = {};
for (const {pagina, medida, avisos} of hecho) for (const a of avisos) (junta[pagina] ||= {})[a] = [...(junta[pagina][a] || []), medida];
for (const p of TODAS) if (junta[p]) { console.log(`\n${p}`); for (const [a, m] of Object.entries(junta[p])) console.log(`  ${a}  (${m.length === 7 ? 'en todas' : m.join(', ')})`) }
console.log(`\n${total} pantallas miradas. ${Object.keys(junta).length ? 'Hay avisos.' : 'Nada roto.'}`);
process.exit(Object.keys(junta).length ? 1 : 0);
