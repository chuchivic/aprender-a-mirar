/* Quedarse. Una sala, un cuadro y una voz que habla poco.
   El cuadro se pinta en un lienzo del tamaño de la pantalla; al acercarse cambia
   el trozo de foto que se copia, nunca el tamaño del lienzo. */
{
const $ = s => document.querySelector(s);
const sala = $('#sala'), sitio = $('#sitio'), lienzo = $('#cuadro'), voz = $('#voz'), capa = $('#marcas'), mira = $('#mira'), luz = $('#luz');
const quieto = matchMedia('(prefers-reduced-motion:reduce)');
const VISTAZO = 5, RATO = 60;               // segundos
const limita = (v, a, b) => Math.min(b, Math.max(a, v));

/* lo que se guarda, solo en este aparato */
const CLAVE = 'quedarse';
let mio = {marcas: [], notas: []};
const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(mio)) } catch {} };

/* ---- el cuadro ---- */
const foto = new Image();
foto.src = 'obra/cuadro.webp';
const lista = foto.decode();
lista.catch(() => {});
const cx = lienzo.getContext('2d');
let cam = {x: .5, y: .5, z: 1}, destino = null, senal = null;

function encaja(c) {
  const m = .5 / c.z;
  return {z: c.z, x: limita(c.x, m, 1 - m), y: limita(c.y, m, 1 - m)};
}
function pinta() {
  if (!foto.naturalWidth) return;
  const W = lienzo.width, H = lienzo.height, w = foto.naturalWidth / cam.z, h = foto.naturalHeight / cam.z;
  cx.imageSmoothingQuality = 'high';
  cx.drawImage(foto, cam.x * foto.naturalWidth - w / 2, cam.y * foto.naturalHeight - h / 2, w, h, 0, 0, W, H);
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
  pinta();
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
function ponLuz(p) {                         // 0, junto a la ventana; 1, al otro lado
  const w = luz.clientWidth;
  luz.style.transform = `translateX(${(-.55 * w + p * (innerWidth + .1 * w)).toFixed(1)}px)`;
}
let sol = .12;
addEventListener('resize', () => ponLuz(sol));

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
  escena = nombre;
  clearTimeout(vacia); document.body.classList.remove('sola');
  voz.classList.remove('calla'); voz.inert = false;
  voz.innerHTML = html;
  for (const [id, f] of Object.entries(botones)) voz.querySelector('#' + id).onclick = f;
  scrollTo(0, 0);
  const t = voz.querySelector('h2');
  if (t && foco) { t.tabIndex = -1; t.focus({preventScroll: true}) }
}
function calla() {                           // se va el texto y se queda la luz
  document.body.classList.add('sola'); voz.classList.add('calla'); voz.inert = true;
  clearTimeout(vacia); vacia = setTimeout(() => voz.replaceChildren(), 900);
}
const nombra = t => lienzo.setAttribute('aria-label', t);
const tocable = si => { si ? lienzo.tabIndex = 0 : lienzo.removeAttribute('tabindex') };
const CUADRO = 'Una mujer con toca blanca, entre una ventana y una mesa con una jarra y una jofaina de metal.';

/* 0. La entrada */
function entrada() {
  reloj = null; senal = null; capa.replaceChildren(); mira.hidden = true; sala.className = '';
  despierta(false); ensena(false); tocable(false); nombra('El sitio del cuadro, vacío.');
  cam = {x: .5, y: .5, z: 1}; destino = null; lienzo.classList.remove('dentro'); ponLuz(sol = .12);
  di('entrada', `<h1>Quedarse</h1><p>Diez minutos ante un solo cuadro. Lo verás cinco segundos y se irá.</p>
    <div class="fila"><button class="si" id="b-ver">Ver el cuadro</button><button class="hilo" id="b-cred">Créditos</button></div>`,
    {'b-ver': vistazo, 'b-cred': () => $('#creditos').showModal()}, false);
}

/* 1. Un vistazo */
async function vistazo() {
  const b = $('#b-ver'); b.disabled = true; b.textContent = 'Trayendo el cuadro…';
  try { await lista } catch {
    b.disabled = false; b.textContent = 'Volver a cargar'; b.onclick = () => location.reload();
    voz.querySelector('p').textContent = 'El cuadro no ha llegado. Puede ser la conexión.'; return;
  }
  mio = {marcas: [], notas: []}; escena = 'vistazo';
  calla(); sala.className = 'quieta'; nombra(CUADRO); pinta(); ensena(true);
  cuenta(VISTAZO + .6, () => { ensena(false); cuenta(.7, recuerdo) });
}

/* De memoria: tocar el hueco, y nombrar si apetece */
let elegida = null, punta = {x: .5, y: .5};
function recuerdo() {
  sala.className = ''; elegida = null; punta = {x: .5, y: .5};
  nombra('Hueco del cuadro. Flechas para moverte, Intro para señalar.'); tocable(true);
  di('recuerdo', `<h2>¿Qué has visto?</h2><p id="r-guia">Toca el hueco donde recuerdes algo.</p>
    <form><input id="r-nombre" type="text" maxlength="60" autocomplete="off" enterkeyhint="done" aria-label="Escribe lo que recuerdas" placeholder="O escríbelo aquí"></form>
    <p id="notas" hidden></p>
    <div class="fila"><button id="r-ya">No me acuerdo de nada</button><button class="hilo" id="r-quita" hidden>Quitar lo último</button></div>`,
    {'r-ya': () => { apunta(); guarda(); aviso() }, 'r-quita': quita});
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

/* 2. Quedarse */
function aviso() {
  capa.replaceChildren(); mira.hidden = true; tocable(false); nombra('El sitio del cuadro, vacío.');
  di('aviso', `<h2>Ahora vuelve, y se queda un minuto.</h2><p>No hay que hacer nada. La luz irá cruzando la pared. Si quieres algo, toca.</p>
    <div class="fila"><button class="si" id="a-si">Quedarme</button><button class="hilo" id="a-no">Ir a las preguntas</button></div>`,
    {'a-si': quedarse, 'a-no': () => pregunta(0)});
}
let ocultar = 0;
function quedarse() {
  escena = 'quedarse'; sala.className = 'quieta'; calla(); nombra(CUADRO + ' Intro para pausar o seguir.');
  tocable(true); lienzo.focus({preventScroll: true}); pinta(); ensena(true, true); despierta(true);
  cuenta(RATO, finRato, t => {
    const p = quieto.matches ? Math.floor(t / 10) * 10 / RATO : t / RATO;   // sin movimiento: seis pasos
    ponLuz(sol = .12 + p * .78);
  });
}
function asoma() {                           // alguien ha tocado: aquí seguimos
  clearTimeout(ocultar);
  const parado = reloj?.parado;
  di('quedarse', `<h2>${parado ? 'En pausa.' : 'Sigue mirando. No hay prisa.'}</h2>
    <div class="fila"><button id="q-p">${parado ? 'Seguir mirando' : 'Pausar'}</button><button class="hilo" id="q-s">Ir a las preguntas</button></div>`,
    {'q-p': () => { reloj.parado = !parado; despierta(parado); pide(); parado ? (calla(), lienzo.focus({preventScroll: true})) : asoma() },
     'q-s': () => pregunta(0)}, false);
  if (!parado) ocultar = setTimeout(function va() {
    if (escena !== 'quedarse' || reloj?.parado) return;
    if (voz.contains(document.activeElement)) { ocultar = setTimeout(va, 3000); return }
    calla();
  }, 5000);
}
function finRato() {
  clearTimeout(ocultar); despierta(false); sala.className = ''; tocable(false);
  di('finrato', `<h2>Ha pasado un minuto.</h2><div class="fila"><button class="si" id="f-s">Seguir</button><button id="f-m">Quedarme otro poco</button></div>`,
    {'f-s': () => pregunta(0), 'f-m': quedarse});
}

/* 3. Las preguntas. La página no contesta: señala. */
const PREGUNTAS = [
  {q: '¿De dónde viene la luz?', r: 'De aquí. Y debajo deja su sombra.',
   cam: {x: .5, y: .5, z: 1},
   lineas: [linea([.008, .045], [.112, .08], [.112, .655], [.008, .672]), linea([.128, .672], [.165, .735], [.205, .805], [.25, .9])]},
  {q: '¿Dónde está su otra mano?', r: 'Aquí, detrás del cristal.',
   cam: {x: .17, y: .42, z: 2.9},
   lineas: [aro(.083, .408, .032, .05)]},
];
let cual = 0;
function pregunta(i) {
  clearTimeout(ocultar); reloj = null; despierta(false); sala.className = ''; cual = i; senal = null;
  ponLuz(sol = .9); ensena(true); ve({x: .5, y: .5, z: 1}); pinta();
  tocable(true); nombra(CUADRO + ' Intro para acercarte, flechas para moverte, Escape para alejarte.');
  di('pregunta', `<h2>${PREGUNTAS[i].q}</h2><p id="p-guia"></p>
    <div class="fila"><button id="p-s">Señálalo</button><button class="hilo" id="p-n">Siguiente</button></div>`,
    {'p-s': () => {
      const p = PREGUNTAS[i];
      senal = {lineas: p.lineas, t: 0}; ve(p.cam);
      $('#p-guia').textContent = p.r; $('#p-s').hidden = true; $('#p-n').className = 'si'; $('#p-n').focus({preventScroll: true});
    },
    'p-n': () => i + 1 < PREGUNTAS.length ? pregunta(i + 1) : hasta()});
  guia();
}
function guia() {
  if (escena === 'pregunta' && !senal) $('#p-guia').textContent = lienzo.classList.contains('dentro') ? 'Arrastra para moverte. Toca para alejarte.' : 'Toca el cuadro para acercarte.';
}
function acerca(x, y) {
  if (lienzo.classList.contains('dentro')) ve({x: .5, y: .5, z: 1}); else ve({x, y, z: 2.6});
  guia();
}

/* Provisional: aquí seguirán las otras preguntas y el resto del recorrido. */
function hasta() {
  senal = null; ve({x: .5, y: .5, z: 1}); pinta(); tocable(false);
  di('hasta', `<h2>Hasta aquí, de momento.</h2><p>Faltan tres preguntas y lo que viene después.</p>
    <div class="fila"><button id="h-o">Empezar otra vez</button><button class="hilo" id="h-c">Créditos</button></div>`,
    {'h-o': entrada, 'h-c': () => $('#creditos').showModal()});
}

/* ---- dedo, ratón, lápiz y teclado ---- */
let mano = null;
const lugar = e => { const r = lienzo.getBoundingClientRect(); return {x: limita((e.clientX - r.left) / r.width, 0, 1), y: limita((e.clientY - r.top) / r.height, 0, 1)} };
lienzo.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button) return;
  mano = {...lugar(e), cam: {...cam}, lejos: false};
  if (escena === 'pregunta' && lienzo.classList.contains('dentro')) { try { lienzo.setPointerCapture(e.pointerId) } catch {} }
});
lienzo.addEventListener('pointermove', e => {
  if (!mano || !e.isPrimary) return;
  const p = lugar(e), r = lienzo.getBoundingClientRect();
  if (Math.hypot((p.x - mano.x) * r.width, (p.y - mano.y) * r.height) > 8) mano.lejos = true;
  if (mano.lejos && escena === 'pregunta' && lienzo.classList.contains('dentro')) {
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
});
sala.addEventListener('click', e => { if (escena === 'quedarse' && !e.target.closest('button,a')) asoma() });
lienzo.addEventListener('keydown', e => {
  const f = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key], intro = e.key === 'Enter' || e.key === ' ';
  if (escena === 'recuerdo' && (f || intro)) {
    e.preventDefault();
    if (f) { punta.x = limita(punta.x + f[0] * .04, 0, 1); punta.y = limita(punta.y + f[1] * .04, 0, 1) } else senala(punta.x, punta.y);
    mira.hidden = false; mira.style.left = punta.x * 100 + '%'; mira.style.top = punta.y * 100 + '%';
  } else if (escena === 'quedarse' && intro) { e.preventDefault(); asoma(); $('#q-p').focus() }
  else if (escena === 'pregunta') {
    const dentro = lienzo.classList.contains('dentro');
    if (intro || (e.key === 'Escape' && dentro)) { e.preventDefault(); acerca(.5, .5) }
    else if (f && dentro) { e.preventDefault(); const c = destino || cam; ve({z: c.z, x: c.x + f[0] * .06, y: c.y + f[1] * .06}) }
  }
});

$('#c-cierra').onclick = () => $('#creditos').close();
$('#c-borra').onclick = e => { mio = {marcas: [], notas: []}; try { localStorage.removeItem(CLAVE) } catch {} e.target.textContent = 'Borrado' };
document.addEventListener('visibilitychange', () => { if (!document.hidden && escena === 'quedarse' && reloj && !reloj.parado) despierta(true) });

entrada();
}
