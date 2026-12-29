/* Quedarse. Una sala, un cuadro y una voz que habla poco.
   El cuadro se pinta en un lienzo del tamaño de la pantalla; al acercarse cambia
   el trozo de foto que se copia, nunca el tamaño del lienzo. De cerca se piden
   solo las baldosas de la foto grande que caen dentro. */
{
const $ = s => document.querySelector(s);
const sala = $('#sala'), sitio = $('#sitio'), lienzo = $('#cuadro'), voz = $('#voz'), capa = $('#marcas'), mira = $('#mira'), hoja = $('#hoja'), luz = $('#luz');
const quieto = matchMedia('(prefers-reduced-motion:reduce)');
const VISTAZO = 5, RATO = 60;               // segundos
const limita = (v, a, b) => Math.min(b, Math.max(a, v));

/* lo que se guarda, solo en este aparato */
const CLAVE = 'quedarse';
const nada = () => ({marcas: [], notas: [], trazos: []});
let mio = nada();
/* lo de otro día: hay algo si se señaló, se escribió, se dibujó o se miró el minuto */
const deAntes = () => { try { const v = JSON.parse(localStorage.getItem(CLAVE)); return v && (v.visto || v.marcas?.length || v.notas?.length || v.trazos?.length) ? {...nada(), ...v} : null } catch { return null } };
const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(mio)) } catch {} };

/* ---- el cuadro ---- */
const foto = new Image();
foto.src = 'obra/cuadro.webp';
const lista = foto.decode();
lista.catch(() => {});
const cx = lienzo.getContext('2d');
let cam = {x: .5, y: .5, z: 1}, destino = null, senal = null, viaje = null;
const GRANDE = {w: 3240, h: 3660, bw: 810, bh: 915}, baldosas = {};
function baldosa(i, j) {
  const k = `${j}${i}`;
  if (!baldosas[k]) { const b = baldosas[k] = new Image(); b.onload = () => pinta(); b.src = `obra/t${k}.webp` }
  return baldosas[k];
}

function encaja(c) {
  const m = .5 / c.z;
  return {z: c.z, x: limita(c.x, m, 1 - m), y: limita(c.y, m, 1 - m)};
}
function pinta() {
  if (!foto.naturalWidth) return;
  const W = lienzo.width, H = lienzo.height, w = foto.naturalWidth / cam.z, h = foto.naturalHeight / cam.z;
  cx.imageSmoothingQuality = 'high';
  cx.drawImage(foto, cam.x * foto.naturalWidth - w / 2, cam.y * foto.naturalHeight - h / 2, w, h, 0, 0, W, H);
  if (cam.z * W > foto.naturalWidth * 1.15) {
    const e = cam.z * W / GRANDE.w, x0 = cam.x * GRANDE.w - W / e / 2, y0 = cam.y * GRANDE.h - H / e / 2;
    for (let j = Math.max(0, Math.floor(y0 / GRANDE.bh)); j < 4 && j * GRANDE.bh < y0 + H / e; j++)
      for (let i = Math.max(0, Math.floor(x0 / GRANDE.bw)); i < 4 && i * GRANDE.bw < x0 + W / e; i++) {
        const b = baldosa(i, j);
        if (b.complete && b.naturalWidth) cx.drawImage(b, (i * GRANDE.bw - x0) * e, (j * GRANDE.bh - y0) * e, b.naturalWidth * e, b.naturalHeight * e);
      }
  }
  if (senal) for (const linea of senal.lineas) trazo(linea, senal.t, W, H);
}
/* Señalar: una línea clara con borde oscuro, sin tocar los colores de alrededor. */
function trazo(puntos, t, W, H) {
  const P = puntos.map(([x, y]) => [((x - cam.x) * cam.z + .5) * W, ((y - cam.y) * cam.z + .5) * H]);
  const n = Math.max(1, Math.round((P.length - 1) * t)), u = W / sitio.clientWidth;
  cx.lineCap = cx.lineJoin = 'round';
  for (const [g, c] of [[5, '#1b1b14'], [2.4, '#f4f0e4']]) {
    cx.lineWidth = g * u; cx.strokeStyle = c;
    cx.beginPath(); cx.moveTo(...P[0]);
    for (let i = 1; i <= n; i++) cx.lineTo(...P[i]);
    cx.stroke();
  }
}
const aro = (x, y, rx, ry) => Array.from({length: 61}, (_, i) => {
  const a = -2 + i / 60 * 6.6, r = 1 + .05 * Math.sin(a * 1.5);
  return [x + rx * r * Math.cos(a), y + ry * r * Math.sin(a)];
});
const linea = (...v) => v.slice(1).flatMap((b, i) => Array.from({length: 16}, (_, k) => [v[i][0] + (b[0] - v[i][0]) * k / 15, v[i][1] + (b[1] - v[i][1]) * k / 15]));

new ResizeObserver(() => {
  const d = Math.min(devicePixelRatio || 1, 3);
  lienzo.width = Math.round(sitio.clientWidth * d); lienzo.height = Math.round(sitio.clientHeight * d);
  hoja.width = lienzo.width; hoja.height = lienzo.height;
  pinta(); pintaHoja();
}).observe(sitio);

function ve(c) {                             // mover la mirada
  c = encaja(c);
  if (quieto.matches) { cam = c; destino = null } else destino = c;
  lienzo.classList.toggle('dentro', c.z > 1);
  pide();
}
const ensena = (si, despacio) => { lienzo.classList.toggle('despacio', !!despacio); lienzo.classList.toggle('esta', si) };

/* ---- la luz de la pared ---- */
{
  const l = luz.getContext('2d');
  l.shadowColor = '#d8cfae'; l.shadowBlur = 6; l.shadowOffsetX = 1000;   // solo se ve la sombra: bordes blandos
  l.transform(1, .28, 0, 1, -1000, 0);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) l.fillRect(12 + i * 33, 6 + j * 36, 27, 30);
}
/* Mientras se mira, la pared entera aclara un poco, como si avanzara la mañana. Nada se mueve. */
const pared = $('#pared');
const aclara = p => { pared.style.background = `rgb(${[[53, 68], [53, 67], [43, 56]].map(([a, b]) => Math.round(a + (b - a) * p))})` };

/* ---- el tiempo ---- */
let reloj = null, pedido = 0, antes = 0;
const pide = () => { if (!pedido) { antes = performance.now(); pedido = requestAnimationFrame(paso) } };
function paso(ahora) {
  pedido = 0;
  const dt = Math.min(.1, Math.max(0, (ahora - antes) / 1000)); antes = ahora;
  let sigue = false;
  if (destino) {
    const k = 1 - Math.exp(-dt * 4.5);
    for (const e of 'xyz') cam[e] += (destino[e] - cam[e]) * k;
    if (Math.abs(destino.z - cam.z) + Math.abs(destino.x - cam.x) + Math.abs(destino.y - cam.y) < .002) { cam = destino; destino = null } else sigue = true;
    pinta();
  }
  if (viaje?.va) {
    viaje.t = limita(viaje.t + viaje.va * dt / (viaje.va > 0 ? ENTRAR : SALIR), 0, 1);
    enViaje();
    if (viaje.t === (viaje.va > 0 ? 1 : 0)) { const f = viaje.va > 0 ? dentro : fuera; viaje.va = 0; f() } else sigue = true;
    pinta();
  }
  if (senal && senal.t < 1) { senal.t = quieto.matches ? 1 : Math.min(1, senal.t + dt / 1.4); pinta(); sigue ||= senal.t < 1 }
  if (reloj && !reloj.parado) {
    reloj.t += dt;
    reloj.cada?.(reloj.t);
    if (reloj.t >= reloj.dura) { const f = reloj.fin; reloj = null; f() }
    sigue ||= !!reloj;
  }
  if (sigue && !pedido) pedido = requestAnimationFrame(paso);
}
function cuenta(dura, fin, cada) { reloj = {t: 0, dura, fin, cada}; pide() }

/* que el teléfono no se apague mientras se mira */
let vela = null;
async function despierta(si) {
  try { if (si) vela = await navigator.wakeLock?.request('screen'); else { await vela?.release(); vela = null } } catch {}
}

/* ---- la voz ---- */
let escena = '', vacia = 0;
function di(nombre, html, botones = {}, foco = true) {
  escena = nombre; window.Cuenta?.en(nombre);
  clearTimeout(vacia); document.body.classList.toggle('entrada', nombre === 'entrada'); document.body.classList.toggle('final', nombre === 'final');
  voz.classList.remove('calla'); voz.inert = false;
  voz.innerHTML = html;
  for (const [id, f] of Object.entries(botones)) voz.querySelector('#' + id).onclick = f;
  scrollTo(0, 0);
  const t = voz.querySelector('h2');
  if (t && foco) { t.tabIndex = -1; t.focus({preventScroll: true}) }
}
function calla() {                           // se va el texto y se queda la luz
  document.body.classList.remove('entrada'); voz.classList.add('calla'); voz.inert = true;
  clearTimeout(vacia); vacia = setTimeout(() => voz.replaceChildren(), 900);
}
const nombra = t => lienzo.setAttribute('aria-label', t);
const tocable = si => { si ? lienzo.tabIndex = 0 : lienzo.removeAttribute('tabindex') };
const CUADRO = 'Una mujer con toca blanca, entre una ventana y una mesa con una jarra y una jofaina de metal.';

/* 0. La entrada */
function entrada() {
  reloj = null; senal = null; capa.replaceChildren(); mira.hidden = hoja.hidden = true; sala.className = '';
  despierta(false); ensena(false); tocable(false); nombra('El sitio del cuadro, vacío.');
  cam = {x: .5, y: .5, z: 1}; destino = viaje = null; lienzo.classList.remove('dentro'); aclara(0);
  const v = deAntes(), creditos = () => $('#creditos').showModal();
  const marcas = v && (v.marcas.length || v.notas.length || v.trazos.length);
  if (v) di('entrada', `<h1>Quedarse</h1><p>${marcas ? 'Lo que señalaste la otra vez sigue aquí.' : 'La otra vez ya te quedaste un minuto.'}</p>
    <div class="fila"><button class="si" id="b-sigue">${marcas ? 'Seguir con mis marcas' : 'Volver al cuadro'}</button><button id="b-ver">Empezar otra vez</button><button class="hilo" id="b-cred">Créditos</button></div>`,
    {'b-sigue': () => trae($('#b-sigue'), () => { mio = v; hay() ? contraste() : elegir() }), 'b-ver': vistazo, 'b-cred': creditos}, false);
  else di('entrada', `<h1>Quedarse</h1><p>Un solo cuadro. Lo verás cinco segundos y se irá.</p>
    <div class="fila"><button class="si" id="b-ver">Ver el cuadro</button><button class="hilo" id="b-cred">Créditos</button></div>`,
    {'b-ver': vistazo, 'b-cred': creditos}, false);
}
async function trae(b, sigue) {              // espera a la foto; si no llega, lo dice
  b.disabled = true; b.textContent = 'Trayendo el cuadro…';
  try { await lista } catch {
    b.disabled = false; b.textContent = 'Volver a cargar'; b.onclick = () => location.reload();
    voz.querySelector('p').textContent = 'El cuadro no ha llegado. Puede ser la conexión.'; return;
  }
  sigue();
}

/* 1. Un vistazo */
function vistazo() { trae($('#b-ver'), echa) }
function echa() {
  mio = nada(); hechos.clear(); escena = 'vistazo';
  calla(); sala.className = 'quieta'; nombra(CUADRO); pinta(); ensena(true);
  cuenta(VISTAZO + .6, () => { ensena(false); cuenta(.7, recuerdo) });
}

/* De memoria: tocar el hueco, y nombrar si apetece */
let elegida = null, punta = {x: .5, y: .5};
function recuerdo(dePared) {
  sala.className = ''; elegida = null; punta = {x: .5, y: .5};
  nombra('Hueco del cuadro. Flechas para moverte, Intro para señalar.'); tocable(true);
  di('recuerdo', `<h2>¿Qué has visto?</h2><p id="r-guia">Toca el hueco donde recuerdes algo.</p>
    <form><input id="r-nombre" type="text" maxlength="60" autocomplete="off" enterkeyhint="done" aria-label="Escribe lo que recuerdas" placeholder="O escríbelo aquí"></form>
    <p id="notas" hidden></p>
    <div class="fila"><button id="r-ya">No me acuerdo de nada</button><button class="hilo" id="r-quita" hidden>Quitar lo último</button>${dePared === true ? '<button class="hilo" id="b-ver">Verlo otros cinco segundos</button>' : ''}</div>`,
    {'r-ya': () => { apunta(); guarda(); contraste() }, 'r-quita': quita, ...(dePared === true && {'b-ver': vistazo})});
  const campo = $('#r-nombre');
  campo.oninput = () => { if (elegida) { elegida.n = campo.value; cuelga() } else $('#r-ya').textContent = campo.value.trim() || hay() ? 'Eso es todo' : 'No me acuerdo de nada' };
  voz.querySelector('form').onsubmit = e => { e.preventDefault(); apunta(); campo.blur() };
}
const hay = () => mio.marcas.length + mio.notas.length;
function apunta() {                          // deja escrito lo que haya en el campo
  const campo = $('#r-nombre'), v = campo.value.trim();
  if (elegida) elegida.n = v; else if (v) mio.notas.push(v);
  elegida = null; campo.value = ''; cuelga();
}
function quita() {
  if (elegida) mio.marcas.splice(mio.marcas.indexOf(elegida), 1);
  else if (mio.notas.length) mio.notas.pop(); else mio.marcas.pop();
  elegida = null; $('#r-nombre').value = ''; cuelga();
}
function senala(x, y) {
  apunta();
  const r = sitio.getBoundingClientRect();
  elegida = mio.marcas.find(m => Math.hypot((m.x - x) * r.width, (m.y - y) * r.height) < 22);
  if (!elegida) mio.marcas.push(elegida = {x: +x.toFixed(3), y: +y.toFixed(3), n: ''});
  $('#r-nombre').value = elegida.n; cuelga();
}
function cuelga() {
  capa.replaceChildren(...mio.marcas.map(m => {
    const e = document.createElement('div');
    e.className = 'marca' + (m === elegida ? ' elegida' : '') + (m.x < .25 ? ' izq' : m.x > .75 ? ' der' : '') + (m.y < .1 ? ' baja' : '');
    e.style.left = m.x * 100 + '%'; e.style.top = m.y * 100 + '%';
    if (m.n) { const s = document.createElement('span'); s.textContent = m.n; e.append(s) }
    return e;
  }));
  if (escena !== 'recuerdo') return;
  $('#r-nombre').placeholder = elegida ? 'Ponle nombre, si quieres' : 'O escríbelo aquí';
  $('#r-guia').textContent = hay() ? '¿Algo más? Toca otro sitio.' : 'Toca el hueco donde recuerdes algo.';
  $('#r-ya').textContent = hay() ? 'Eso es todo' : 'No me acuerdo de nada';
  $('#r-quita').hidden = !hay();
  $('#notas').hidden = !mio.notas.length; $('#notas').textContent = mio.notas.join(' · ');
}

/* 2. El cuadro vuelve enseguida, debajo de lo que se ha señalado. La página no dice si coincide. */
function contraste() {
  mira.hidden = true; tocable(false); nombra(CUADRO + (mio.marcas.length ? ' Encima, lo que has señalado.' : ''));
  cam = {x: .5, y: .5, z: 1}; destino = senal = viaje = null; lienzo.classList.remove('dentro'); pinta(); ensena(true, true);
  di('contraste', `<h2>${hay() ? 'Aquí está. Y lo tuyo, encima.' : 'Aquí está.'}</h2><p id="notas" hidden></p>
    <div class="fila"><button class="si" id="x-s">Siguiente</button><button id="x-v" hidden>Quitar mis marcas</button></div>`,
    {'x-s': () => { capa.hidden = false; capa.replaceChildren(); detalles() },
     'x-v': e => { capa.hidden = !capa.hidden; e.target.textContent = capa.hidden ? 'Poner mis marcas' : 'Quitar mis marcas' }});
  elegida = null; cuelga();
  if (hay() && !mio.marcas.length) voz.querySelector('h2').textContent = 'Aquí está. Tú has dicho:';
  $('#x-v').hidden = !mio.marcas.length;
  $('#notas').hidden = !mio.notas.length; $('#notas').textContent = mio.notas.join(' · ');
}
/* 5. Quien quiera, se queda. Nada de esto hace falta para acabar; lo que ya se ha hecho no se vuelve a ofrecer. */
const hechos = new Set();
function elegir() {
  clearTimeout(ocultar); reloj = null; despierta(false); senal = viaje = null; sala.className = '';
  capa.replaceChildren(); mira.hidden = hoja.hidden = true; hoja.classList.remove('abierta'); hoja.removeAttribute('tabindex');
  tocable(false); nombra(CUADRO); ve({x: .5, y: .5, z: 1}); pinta(); ensena(true, true);
  const quedan = [['rato', 'Un minuto', quedarse], ['preguntas', 'Cinco preguntas', () => pregunta(0)], ['dibujo', 'Dibujarlo de memoria', dibujo]].filter(([n]) => !hechos.has(n));
  if (!quedan.length) return otraVez();
  di('elegir', `<h2>${hechos.size ? '¿Algo más?' : 'Ya lo has visto. ¿Te quedas?'}</h2>
    ${hechos.has('rato') ? '' : '<p>El minuto, sin hacer nada. Yo te aviso.</p>'}
    <div class="fila">${quedan.map(([n, t], i) => `<button${i ? '' : ' class="si"'} id="l-${n}">${t}</button>`).join('')}<button class="hilo" id="l-fin">Acabar</button></div>`,
    {...Object.fromEntries(quedan.map(([n, , f]) => ['l-' + n, f])), 'l-fin': () => hechos.size ? otraVez() : final()});
}
/* Un minuto */
let ocultar = 0;
function quedarse() {
  escena = 'quedarse'; sala.className = 'quieta'; calla(); nombra(CUADRO + ' Intro para pausar o seguir.');
  tocable(true); lienzo.focus({preventScroll: true}); pinta(); ensena(true, true); despierta(true);
  cuenta(RATO, finRato, t => aclara(t / RATO));
}
function asoma() {                           // alguien ha tocado: aquí seguimos
  clearTimeout(ocultar);
  const parado = reloj?.parado;
  di('quedarse', `<h2>${parado ? 'En pausa.' : 'Sigue mirando. No hay prisa.'}</h2>
    <div class="fila"><button id="q-p">${parado ? 'Seguir mirando' : 'Pausar'}</button><button class="hilo" id="q-s">Dejarlo</button></div>`,
    {'q-p': () => { reloj.parado = !parado; despierta(parado); pide(); parado ? (calla(), lienzo.focus({preventScroll: true})) : asoma() },
     'q-s': elegir}, false);
  if (!parado) ocultar = setTimeout(function va() {
    if (escena !== 'quedarse' || reloj?.parado) return;
    if (voz.contains(document.activeElement)) { ocultar = setTimeout(va, 3000); return }
    calla();
  }, 5000);
}
function finRato() {
  clearTimeout(ocultar); despierta(false); sala.className = ''; tocable(false);
  mio.visto = true; hechos.add('rato'); guarda();
  di('finrato', `<h2>Ha pasado un minuto.</h2><div class="fila"><button class="si" id="f-s">Seguir</button><button id="f-m">Quedarme otro poco</button></div>`,
    {'f-s': elegir, 'f-m': quedarse});
}

/* Las preguntas. La página no contesta: señala. */
const PREGUNTAS = [
  {q: '¿De dónde viene la luz?', r: 'De aquí. Y debajo deja su sombra.',
   cam: {x: .5, y: .5, z: 1},
   lineas: [linea([.008, .045], [.112, .08], [.112, .655], [.008, .672]), linea([.128, .672], [.165, .735], [.205, .805], [.25, .9])]},
  {q: '¿Dónde está su otra mano?', r: 'Aquí, detrás del cristal.',
   cam: {x: .17, y: .42, z: 2.9},
   lineas: [aro(.083, .408, .032, .05)]},
  {q: '¿Qué se refleja en el metal?', r: 'Abajo, la alfombra. En la jarra, un azul que parece el de la tela.',
   cam: {x: .66, y: .72, z: 2.3},
   lineas: [aro(.633, .768, .125, .021), aro(.692, .667, .017, .044)]},
  {q: '¿De qué color es la toca blanca?', r: 'De todos estos. Ninguno es blanco del todo.',
   cam: {x: .48, y: .33, z: 1.9}, muestras: ['#a49a8e', '#979798', '#6f7c87', '#2c3535'],   // medidos en la foto, en esos cuatro sitios
   lineas: [aro(.47, .221, .013, .012), aro(.37, .425, .013, .012), aro(.52, .389, .013, .012), aro(.555, .265, .013, .012)]},
  {q: '¿Qué está a punto de hacer?', b: '¿Se sabe?', r: 'No se sabe. Una mano en la ventana, otra en la jarra. Lo demás lo pones tú.',
   cam: {x: .5, y: .5, z: 1},
   lineas: [aro(.083, .408, .035, .05), aro(.722, .63, .05, .048)]},
];
let cual = 0;
function pregunta(i) {
  clearTimeout(ocultar); reloj = null; despierta(false); sala.className = ''; cual = i; senal = null;
  viaje = null; ensena(true); ve({x: .5, y: .5, z: 1}); pinta();
  tocable(true); nombra(CUADRO + ' Intro para acercarte, flechas para moverte, Escape para alejarte.');
  di('pregunta', `<h2>${PREGUNTAS[i].q}</h2><p id="p-guia"></p>
    <div class="fila"><span class="muestras" id="p-m" hidden></span><button id="p-s">${PREGUNTAS[i].b || 'Señálalo'}</button><button class="hilo" id="p-n">Siguiente</button></div>`,
    {'p-s': () => {
      const p = PREGUNTAS[i];
      senal = {lineas: p.lineas, t: 0}; ve(p.cam);
      $('#p-guia').textContent = p.r;
      if (p.muestras) { $('#p-m').hidden = false; $('#p-m').innerHTML = p.muestras.map(c => `<i style="background:${c}"></i>`).join('') }
      $('#p-s').hidden = true; $('#p-n').className = 'si'; $('#p-n').focus({preventScroll: true});
    },
    'p-n': () => i + 1 < PREGUNTAS.length ? pregunta(i + 1) : (hechos.add('preguntas'), elegir())});
  guia();
}
function guia() {
  if (escena === 'pregunta' && !senal) $('#p-guia').textContent = lienzo.classList.contains('dentro') ? 'Arrastra para moverte. Toca para alejarte.' : 'Toca el cuadro para acercarte.';
}
function acerca(x, y) {
  if (lienzo.classList.contains('dentro')) ve({x: .5, y: .5, z: 1}); else ve({x, y, z: 2.6});
  guia();
}

/* 4. Acercarse. Se elige un sitio y la página entra despacio, hasta que solo hay pintura. */
const HONDO = 11, ENTRAR = 16, SALIR = 9;    // aumentos; segundos
const JARRA = {x: .639, y: .729};
function enViaje() {
  const s = viaje.t * viaje.t * (3 - 2 * viaje.t), z = HONDO ** s, k = (1 / z - 1 / HONDO) / (1 - 1 / HONDO);
  cam = encaja({z, x: viaje.p.x + (.5 - viaje.p.x) * k, y: viaje.p.y + (.5 - viaje.p.y) * k});
  lienzo.classList.toggle('dentro', z > 1.01);
}
function acercarse() {
  viaje = null; senal = null; ve({x: .5, y: .5, z: 1}); pinta(); tocable(true);
  nombra(CUADRO + ' Intro para entrar por la jarra.');
  di('acercarse', `<h2>Acércate todo lo que puedas.</h2><p>Toca un sitio del cuadro. Entrarás despacio.</p>
    <div class="fila"><button id="e-j">Entrar por la jarra</button><button class="hilo" id="e-n">Siguiente</button></div>`,
    {'e-j': () => entra(JARRA), 'e-n': elegir});
}
function entra(p) {
  destino = null; cam = {x: .5, y: .5, z: 1}; viaje = {p, t: 0, va: 1}; anda();
}
/* En marcha: pocas palabras y siempre una salida. Sin movimiento, se llega de golpe. */
function anda() {
  if (quieto.matches) viaje.t = viaje.va > 0 ? 1 : 0;
  const entrando = viaje.va > 0;
  nombra(CUADRO + ' Intro para parar.');
  di('viaje', `<div class="fila"><button id="v-p">Parar aquí</button>${entrando ? '<button class="hilo" id="v-s">Volver a salir</button>' : ''}</div>`,
    {'v-p': para, ...(entrando && {'v-s': sal})});
  if (voz.contains(document.activeElement) || document.activeElement === document.body) $('#v-p').focus({preventScroll: true});
  pide();
}
const sal = () => {                          // se sale desde donde se esté mirando
  ajusta(); viaje.va = -1; anda();
};
const PASEO = ' Flechas para moverte, Intro para salir.';
function para() {
  viaje.va = 0;
  nombra(CUADRO + PASEO);
  di('dentro', `<p>Arrastra para pasear.</p><div class="fila"><button id="v-e">Seguir entrando</button><button id="v-s">Volver a salir</button></div>`,
    {'v-e': () => { ajusta(); viaje.va = 1; anda() }, 'v-s': sal});
  $('#v-s').focus({preventScroll: true});
}
function ajusta() {                          // sigue desde donde se esté mirando, sin saltos
  const s = viaje.t * viaje.t * (3 - 2 * viaje.t), k = (1 / HONDO ** s - 1 / HONDO) / (1 - 1 / HONDO);
  if (k < .98) viaje.p = {x: (cam.x - .5 * k) / (1 - k), y: (cam.y - .5 * k) / (1 - k)};
}
function dentro() {
  nombra('Pintura vista muy de cerca.' + PASEO);
  di('dentro', `<h2>Aquí solo hay pintura.</h2><p>Arrastra para pasear.</p><div class="fila"><button class="si" id="v-s">Volver a salir</button></div>`, {'v-s': sal});
}
function fuera() {
  viaje = null; tocable(true); nombra(CUADRO + ' Intro para entrar por la jarra.');
  di('acercarse', `<h2>Y desde aquí, otra vez una mujer.</h2><p>Puedes tocar otro sitio y volver a entrar.</p>
    <div class="fila"><button class="si" id="e-n">Siguiente</button></div>`, {'e-n': elegir});
}

/* 3. Por si no lo viste. Solo lo que no se haya señalado ni escrito al principio. */
const DETALLES = [
  {d: 'Una cinta azul, fuera del cofre.', si: /cinta|lazo/i, en: [.95, .747], cam: {x: .88, y: .74, z: 3.6}, lineas: [aro(.948, .747, .036, .044)]},
  {d: 'Unas cuentas que brillan, en el borde del cofre.', si: /cuenta|perla|collar/i, en: [.98, .735], cam: {x: .9, y: .74, z: 5}, lineas: [aro(.975, .737, .021, .02)]},
  {d: 'Una silla, detrás de su mano.', si: /silla/i, en: [.78, .65], cam: {x: .76, y: .66, z: 2.6}, lineas: [aro(.782, .655, .04, .085)]},
  {d: 'La barra del mapa, también azul.', si: /barra|palo|varilla/i, en: [.66, .352], cam: {x: .72, y: .35, z: 2.3}, lineas: [aro(.645, .352, .05, .028)]},
];
function detalles() {
  const dicho = [...mio.marcas.map(m => m.n), ...mio.notas].join(' ');
  const quedan = DETALLES.filter(o => !o.si.test(dicho) && !mio.marcas.some(m => Math.hypot(m.x - o.en[0], m.y - o.en[1]) < .06));
  quedan.length ? detalle(quedan, 0) : acercarse();
}
function detalle(lista, i) {
  const o = lista[i], ultimo = i + 1 === lista.length;
  viaje = null; tocable(true); nombra(o.d + ' Flechas para moverte.');
  senal = {lineas: o.lineas, t: 0}; ve(o.cam);
  di('detalle', `${i ? '' : '<p>Por si no lo viste.</p>'}<h2>${o.d}</h2>
    <div class="fila"><button class="si" id="d-n">${ultimo ? 'Siguiente' : 'Otra cosa'}</button>${ultimo ? '' : '<button class="hilo" id="d-s">Ya está</button>'}</div>`,
    {'d-n': () => ultimo ? acercarse() : detalle(lista, i + 1), ...(!ultimo && {'d-s': acercarse})});
}

/* De memoria. Cuatro trazos en el hueco; después, el cuadro debajo. */
const TRAZOS = 4, NUMERO = ['', 'Te queda un trazo.', 'Te quedan dos trazos.', 'Te quedan tres trazos.', 'Cuatro trazos, los que quieras.'];
let vivo = null;                             // el trazo que se está haciendo
const hx = hoja.getContext('2d');
function pintaHoja() {
  const W = hoja.width, H = hoja.height, u = W / (sitio.clientWidth || 1);
  hx.clearRect(0, 0, W, H); hx.lineCap = hx.lineJoin = 'round';
  for (const t of vivo ? [...mio.trazos, vivo] : mio.trazos) for (const [g, c] of [[8, '#1b1b14'], [4.6, '#f4f0e4']]) {
    hx.lineWidth = g * u; hx.strokeStyle = c;
    hx.beginPath(); hx.moveTo(t[0][0] * W, t[0][1] * H);
    for (let i = 1; i < t.length; i++) {
      const [x, y] = t[i - 1], [a, b] = t[i];
      hx.quadraticCurveTo(x * W, y * H, (x + a) / 2 * W, (y + b) / 2 * H);
    }
    const z = t[t.length - 1]; hx.lineTo(z[0] * W, z[1] * H); hx.stroke();
  }
}
function dibujo() {
  senal = viaje = null; mio.trazos = []; vivo = null; punta = {x: .5, y: .5};
  ensena(false); tocable(false); nombra('El cuadro se ha ido.');
  setTimeout(() => { if (escena === 'dibujo') ve({x: .5, y: .5, z: 1}) }, 700);
  hoja.hidden = false; hoja.style.opacity = 1; hoja.classList.add('abierta'); hoja.tabIndex = 0; pintaHoja();
  di('dibujo', `<h2>Ahora, de memoria.</h2><p id="t-guia"></p>
    <div class="fila"><button id="t-c">Saltar esto</button><button class="hilo" id="t-q" hidden>Quitar el último</button></div>`,
    {'t-c': () => mio.trazos.length ? compara() : (hechos.add('dibujo'), elegir()), 't-q': () => { suelta(); mio.trazos.pop(); pintaHoja(); cuentaTrazos() }});
  cuentaTrazos();
}
function cuentaTrazos() {
  const n = mio.trazos.length, b = $('#t-c');
  $('#t-guia').textContent = n === TRAZOS ? 'Ya están los cuatro.' : n ? NUMERO[TRAZOS - n] : 'Dibújalo en el hueco. ' + NUMERO[TRAZOS];
  b.textContent = n ? 'Ponerlo sobre el cuadro' : 'Saltar esto'; b.className = n === TRAZOS ? 'si' : '';
  $('#t-q').hidden = !n;
}
function suelta() {
  if (!vivo) return;
  const r = sitio.getBoundingClientRect();
  const largo = vivo.reduce((s, p, i) => i ? s + Math.hypot((p[0] - vivo[i - 1][0]) * r.width, (p[1] - vivo[i - 1][1]) * r.height) : 0, 0);
  if (largo > 10) mio.trazos.push(vivo);     // un roce no gasta trazo
  vivo = null; pintaHoja(); cuentaTrazos();
}
function compara() {
  suelta(); guarda(); mira.hidden = true; hoja.classList.remove('abierta'); hoja.removeAttribute('tabindex');
  ve({x: .5, y: .5, z: 1}); if (destino) { cam = destino; destino = null }
  pinta(); ensena(true, true); nombra(CUADRO + ' Encima, tus trazos.');
  di('compara', `<h2>Esto es lo que se quedó contigo.</h2>
    <div class="fila"><button class="si" id="k-s">Siguiente</button><button id="k-v">Quitar mis trazos</button></div>`,
    {'k-s': () => { hechos.add('dibujo'); elegir() }, 'k-v': e => {
      const fuera = hoja.style.opacity !== '0';
      hoja.style.opacity = fuera ? 0 : 1; e.target.textContent = fuera ? 'Poner mis trazos' : 'Quitar mis trazos';
    }});
}
const sitioDe = e => { const p = lugar(e); return [+p.x.toFixed(4), +p.y.toFixed(4)] };
hoja.addEventListener('pointerdown', e => {
  if (escena !== 'dibujo' || !e.isPrimary || e.button || mio.trazos.length >= TRAZOS) return;
  e.preventDefault(); suelta(); mira.hidden = true; vivo = [sitioDe(e)];
  try { hoja.setPointerCapture(e.pointerId) } catch {}
});
hoja.addEventListener('pointermove', e => {
  if (!vivo || !e.isPrimary || !e.buttons) return;
  for (const s of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) vivo.push(sitioDe(s));
  pintaHoja();
});
for (const n of ['pointerup', 'pointercancel']) hoja.addEventListener(n, e => { if (e.isPrimary) suelta() });
hoja.addEventListener('keydown', e => {
  const f = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key];
  if (escena !== 'dibujo' || !f && e.key !== ' ' && e.key !== 'Enter') return;
  e.preventDefault();
  if (f) {
    punta = {x: limita(punta.x + f[0] * .025, 0, 1), y: limita(punta.y + f[1] * .025, 0, 1)};
    if (vivo) { vivo.push([punta.x, punta.y]); pintaHoja() }
  } else if (vivo) suelta(); else if (mio.trazos.length < TRAZOS) vivo = [[punta.x, punta.y]];
  mira.hidden = false; mira.style.left = punta.x * 100 + '%'; mira.style.top = punta.y * 100 + '%';
});

/* 6. Para quien se ha quedado: otra vez el vistazo, los mismos segundos, y al lado lo que se dijo entonces. */
function otraVez() {
  senal = viaje = null; hoja.hidden = true; mira.hidden = true; hoja.classList.remove('abierta');
  ensena(false); tocable(false); nombra('El sitio del cuadro, vacío.');
  di('otravez', `<h2>Otra vez cinco segundos.</h2><p>Los mismos del principio.</p>
    <div class="fila"><button class="si" id="o-v">Ver el cuadro</button><button class="hilo" id="o-f">Ir al final</button></div>`,
    {'o-v': () => {
      escena = 'vistazo'; cam = {x: .5, y: .5, z: 1}; destino = null; lienzo.classList.remove('dentro');
      calla(); sala.className = 'quieta'; nombra(CUADRO); pinta(); ensena(true);
      cuenta(VISTAZO + .6, () => { ensena(false); cuenta(.7, entonces) });
    }, 'o-f': final});
}
function entonces() {
  sala.className = ''; elegida = null; nombra('Hueco del cuadro, con lo que señalaste al principio.');
  di('entonces', `<h2>¿Has visto lo mismo?</h2><p id="n-g"></p><p id="notas" hidden></p>
    <div class="fila"><button class="si" id="n-s">Siguiente</button><button id="n-v">Ver el cuadro debajo</button></div>`,
    {'n-s': final, 'n-v': e => {
      const si = !lienzo.classList.contains('esta');
      ensena(si); e.target.textContent = si ? 'Quitar el cuadro' : 'Ver el cuadro debajo';
    }});
  cuelga();
  $('#n-g').textContent = hay() ? 'Esto es lo que recordaste la primera vez.' : 'La primera vez no apuntaste nada.';
  $('#n-v').hidden = !mio.marcas.length;
  $('#notas').hidden = !mio.notas.length; $('#notas').textContent = mio.notas.join(' · ');
}

/* El final: fuera de aquí. */
function final() {
  capa.replaceChildren(); cam = {x: .5, y: .5, z: 1}; destino = null; lienzo.classList.remove('dentro');
  pinta(); ensena(true, true); nombra(CUADRO);
  di('final', `<h2>Ahora, delante de uno de verdad.</h2>
    <p>Ve a un museo, elige un solo cuadro y quédate diez minutos. Con el móvil guardado.</p>
    <div class="fila"><a class="boton si" href="../">Volver a la pared</a><button class="hilo" id="h-o">Empezar otra vez</button><button class="hilo" id="h-c">Créditos</button></div>`,
    {'h-o': entrada, 'h-c': () => $('#creditos').showModal()});
  window.Camino?.apunta?.(true);
}

/* ---- dedo, ratón, lápiz y teclado ---- */
let mano = null;
const lugar = e => { const r = lienzo.getBoundingClientRect(); return {x: limita((e.clientX - r.left) / r.width, 0, 1), y: limita((e.clientY - r.top) / r.height, 0, 1)} };
const pasea = () => lienzo.classList.contains('dentro') && ['pregunta', 'dentro', 'detalle'].includes(escena);
lienzo.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button) return;
  mano = {...lugar(e), cam: {...cam}, lejos: false};
  if (pasea()) { try { lienzo.setPointerCapture(e.pointerId) } catch {} }
});
lienzo.addEventListener('pointermove', e => {
  if (!mano || !e.isPrimary) return;
  const p = lugar(e), r = lienzo.getBoundingClientRect();
  if (Math.hypot((p.x - mano.x) * r.width, (p.y - mano.y) * r.height) > 8) mano.lejos = true;
  if (mano.lejos && pasea()) {
    destino = null; cam = encaja({z: mano.cam.z, x: mano.cam.x - (p.x - mano.x) / mano.cam.z, y: mano.cam.y - (p.y - mano.y) / mano.cam.z}); pinta();
  }
});
addEventListener('pointerup', () => { setTimeout(() => mano = null) });
addEventListener('pointercancel', () => { mano = null });
lienzo.addEventListener('click', e => {
  if (mano?.lejos) return;
  const p = lugar(e);
  if (escena === 'recuerdo') { mira.hidden = true; senala(p.x, p.y) }
  else if (escena === 'pregunta') acerca(p.x, p.y);
  else if (escena === 'acercarse') entra(p);
});
sala.addEventListener('click', e => { if (escena === 'quedarse' && !e.target.closest('button,a')) asoma() });
lienzo.addEventListener('keydown', e => {
  const f = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key], intro = e.key === 'Enter' || e.key === ' ';
  if (escena === 'recuerdo' && (f || intro)) {
    e.preventDefault();
    if (f) { punta.x = limita(punta.x + f[0] * .04, 0, 1); punta.y = limita(punta.y + f[1] * .04, 0, 1) } else senala(punta.x, punta.y);
    mira.hidden = false; mira.style.left = punta.x * 100 + '%'; mira.style.top = punta.y * 100 + '%';
  } else if (escena === 'quedarse' && intro) { e.preventDefault(); asoma(); $('#q-p').focus() }
  else if (intro && escena === 'acercarse') { e.preventDefault(); entra(JARRA) }
  else if (intro && escena === 'viaje') { e.preventDefault(); para() }
  else if (escena === 'dentro' && (f || intro || e.key === 'Escape') || escena === 'detalle' && f) {
    e.preventDefault();
    if (f) { destino = null; cam = encaja({z: cam.z, x: cam.x + f[0] * .15 / cam.z, y: cam.y + f[1] * .15 / cam.z}); pinta() } else sal();
  }
  else if (escena === 'pregunta') {
    const dentro = lienzo.classList.contains('dentro');
    if (intro || (e.key === 'Escape' && dentro)) { e.preventDefault(); acerca(.5, .5) }
    else if (f && dentro) { e.preventDefault(); const c = destino || cam; ve({z: c.z, x: c.x + f[0] * .06, y: c.y + f[1] * .06}) }
  }
});

$('#c-cierra').onclick = () => $('#creditos').close();
$('#c-borra').onclick = e => { mio = nada(); pintaHoja(); try { localStorage.removeItem(CLAVE) } catch {} e.target.textContent = 'Borrado'; if (escena === 'entrada') entrada() };
document.addEventListener('visibilitychange', () => { if (!document.hidden && escena === 'quedarse' && reloj && !reloj.parado) despierta(true) });

entrada();
/* quien ya lo ha visto destapado en la portada viene a contestar */
try { if (sessionStorage.getItem('mirado') && !deAntes()) recuerdo(true); sessionStorage.removeItem('mirado') } catch {}
}
