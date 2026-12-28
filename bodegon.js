/* Tu bodegón: el limón y la jarra que dibuja quien visita al acabar una parada. Su dibujo ocupa esa franja en la portada.
   Se queda en el aparato (localStorage, clave mi-bodegon):
   - luz: {t, L:[x, y]}, dónde quedó la vela respecto al limón (Blanco)
   - linea y tanteo: {t, S:[{u, s, w, p}]}, trazos de Lapiz tal como salen de la hoja: w es lo que medía de ancho (Trazo y Pensar a mano)
   - mancha: {t, S:[{t, w, p}]}, pinceladas con su tono (Sin línea)
   - color: {t, C:[pared, paño, limón, jarra]}, el número del color elegido (El color inocente) */
window.Bodegon=(()=>{
const K='mi-bodegon',AQUI=document.currentScript.src.replace(/[^/]*$/,'');
let d={};const lee=()=>{try{d=JSON.parse(localStorage.getItem(K))||{}}catch{d={}}};lee();
const guarda=()=>{try{localStorage.setItem(K,JSON.stringify(d));return true}catch{return false}};
/* contornos del limón y de la jarra con su asa en la escena alta (960 × 1700), sacados de blanco/escena/alta-fondo.webp */
const GUIA=[[[334,1168],[352,1168],[370,1169],[388,1173],[406,1178],[424,1186],[442,1198],[460,1214],[475,1232],[485,1250],[491,1268],[503,1285],[511,1303],[502,1320],[484,1330],[470,1347],[452,1363],[434,1374],[416,1382],[398,1387],[380,1389],[362,1389],[344,1388],[326,1384],[308,1379],[290,1370],[272,1358],[254,1342],[241,1324],[231,1306],[226,1288],[224,1270],[214,1255],[224,1244],[235,1228],[248,1210],[265,1195],[283,1183],[301,1176],[319,1171]],
 [[644,884],[662,884],[680,884],[698,885],[716,886],[734,888],[752,891],[770,896],[777,910],[766,928],[760,946],[754,964],[753,982],[755,1000],[762,1018],[770,1036],[782,1054],[796,1072],[810,1090],[820,1108],[827,1126],[834,1143],[851,1140],[868,1123],[879,1105],[884,1087],[886,1069],[885,1051],[880,1033],[872,1015],[858,997],[840,983],[822,977],[804,976],[786,981],[768,990],[762,978],[762,960],[771,944],[789,937],[807,934],[825,935],[843,940],[861,949],[879,963],[894,981],[906,999],[913,1017],[918,1035],[921,1053],[921,1071],[920,1089],[916,1107],[910,1125],[900,1143],[886,1161],[868,1176],[850,1186],[839,1199],[837,1217],[831,1235],[823,1253],[813,1271],[802,1289],[792,1307],[774,1323],[758,1340],[741,1354],[723,1360],[705,1363],[687,1365],[669,1365],[651,1365],[633,1363],[615,1360],[597,1353],[586,1337],[574,1319],[556,1302],[545,1284],[536,1266],[526,1248],[519,1230],[513,1212],[511,1194],[512,1176],[514,1158],[518,1140],[524,1122],[531,1104],[541,1086],[555,1068],[570,1050],[582,1032],[592,1014],[598,996],[601,978],[600,960],[595,942],[588,924],[578,906],[587,893],[605,888],[623,886],[641,885]]];
/* la hoja es este trozo de la escena alta: x, y, ancho y alto */
const HOJA=[150,830,830,640];
/* de la escena alta a cada una: lo que se estira y lo que se corre. En la ancha el limón y la jarra están casi igual de juntos */
const SITIO={alta:[1,1,0,0],ancha:[.764,.715,703.5,-146]},TAM={alta:[960,1700],ancha:[1600,1000]};
/* el contorno en puntos, para repasarlo */
const guia=(c,w)=>{const k=w/HOJA[2];c.save();c.strokeStyle='#7a5a3f';c.globalAlpha=.75;c.lineWidth=1.5;c.lineCap='round';c.setLineDash([.1,6]);
 for(const P of GUIA){c.beginPath();P.forEach(([x,y],i)=>c[i?'lineTo':'moveTo']((x-HOJA[0])*k,(y-HOJA[1])*k));c.closePath();c.stroke()}c.restore()};
const imagen=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=s});
/* la portada solo trae los lápices si hay algo que dibujar */
let lz;const lapiz=()=>lz||=typeof Lapiz!=='undefined'?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=AQUI+'lapiz.js?v=2';s.onload=ok;s.onerror=no;document.head.append(s)});
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* los contornos, como un camino en los puntos que diga pon */
const camino=pon=>{const p=new Path2D;for(const P of GUIA){P.forEach((q,i)=>p[i?'lineTo':'moveTo'](...pon(q)));p.closePath()}return p};

/* ---- la mancha: aguada sobre el limón y la jarra. S: [{t:tono, w, p:[[x,y]]}], en una hoja que medía w de ancho ---- */
const TONOS=[.62,.3,0],ANCHO=62;/* sombra, media tinta y quitar; el pincel, en puntos de la escena alta */
let granos;const grano=()=>granos||=(()=>{const c=lienzo(128,128),g=c.getContext('2d');let s=7;for(let y=0;y<128;y++)for(let x=0;x<128;x++){s=(s*48271)%2147483647;g.fillStyle=`rgba(0,0,0,${(s%1000)/11000})`;g.fillRect(x,y,1,1)}return c})();
/* pon: de la escena alta al lienzo de destino. k: cuánto mide ahí un punto de la escena.
   La aguada se pinta en pequeño y se estira: así las orillas salen blandas, como las de la franja nuestra */
const aguada=(g,S,pon,k)=>{const f=Math.max(1,9*k),c=lienzo(Math.ceil(g.canvas.width/f),Math.ceil(g.canvas.height/f)),m=c.getContext('2d');m.scale(1/f,1/f);m.lineCap=m.lineJoin='round';
 S.forEach((s,i)=>{const e=HOJA[2]/s.w,P=s.p.map(([x,y],j)=>pon([x*e+HOJA[0]+5*Math.sin(j*.7+i),y*e+HOJA[1]+5*Math.sin(j*.9+i*2)])),a=TONOS[s.t];
  const pasa=(al,op)=>{m.globalCompositeOperation=op;m.strokeStyle=`rgba(40,26,20,${al})`;m.lineWidth=ANCHO*k;m.beginPath();P.forEach((q,j)=>m[j?'lineTo':'moveTo'](...q));if(P.length<2)m.lineTo(P[0][0]+.1,P[0][1]);m.stroke()};
  pasa(1,'destination-out');if(a)pasa(a,'source-over')});
 const d=lienzo(g.canvas.width,g.canvas.height),n=d.getContext('2d');n.imageSmoothingQuality='high';n.drawImage(c,0,0,c.width*f,c.height*f);n.globalCompositeOperation='destination-out';n.fillStyle=n.createPattern(grano(),'repeat');n.fillRect(0,0,d.width,d.height);
 g.save();g.clip(camino(pon));g.drawImage(d,0,0);g.restore()};
/* las dos siluetas en papel, con su filo de aguada */
const siluetas=(g,pon,k)=>{const p=camino(pon);g.save();g.fillStyle='#f5ead2';g.fill(p);g.strokeStyle='rgba(60,44,32,.28)';g.lineWidth=4*k;g.stroke(p);g.restore()};

/* ---- el color: cuatro cosas, y para cada una el nuestro (null) y tres más ---- */
const COLORES=[['La pared',[null,'#d67880','#c99a4a','#3f4f7a']],['El paño',[null,'#78a88c','#b8473a','#e8dcb8']],['El limón',[null,'#f08c28','#a9bd3a','#e58aa0']],['La jarra',[null,'#3a5cb0','#4f7d4a','#3a302c']]];
/* cambia el color de cada cosa sin tocar la trama: se queda la luz de cada hilo. Qué es cada punto lo dice blanco/escena */
const tine=async(c,m,C)=>{if(!C.some(Boolean))return;const f=await imagen(`${AQUI}blanco/escena/${m}-fondo.webp`),W=c.width,H=c.height,q=lienzo(W,H),x=q.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;x.drawImage(f,0,0,W,H);
 const id=x.getImageData(0,0,W,H).data,g=c.getContext('2d'),I=g.getImageData(0,0,W,H),d=I.data,luz=i=>.3*d[i]+.59*d[i+1]+.11*d[i+2],suma=[0,0,0,0],n=[0,0,0,0];
 for(let i=0;i<d.length;i+=4){const k=id[i+2]&7;if(k<4){suma[k]+=luz(i);n[k]++}}
 const T=C.map((v,k)=>COLORES[k][1][v]).map(h=>h&&[1,3,5].map(j=>parseInt(h.slice(j,j+2),16)));
 for(let i=0;i<d.length;i+=4){const k=id[i+2]&7,t=T[k];if(k>3||!t)continue;const l=luz(i)/(suma[k]/n[k]||1),a=Math.min(l,1),b=Math.max(0,Math.min(l-1,1))*.8;for(let j=0;j<3;j++)d[i+j]=t[j]*a+(255-t[j])*b}
 g.putImageData(I,0,0)};

/* la franja entera, con el cuarto nuestro y las cosas suyas. m es la escena: alta o ancha */
const hechas={};
const pinta=async(n,m,v)=>{const[W,H]=TAM[m],[ex,ey,dx,dy]=SITIO[m],c=lienzo(W,H),g=c.getContext('2d',{willReadFrequently:n==='color'}),pon=([x,y])=>[x*ex+dx,y*ey+dy];
 g.drawImage(await imagen(`${AQUI}img/${m}-${n==='color'?'hilos':n+'-cuarto'}.webp`),0,0,W,H);
 if(n==='color')await tine(c,m,v.C);
 else if(n==='mancha'){siluetas(g,pon,ex);aguada(g,v.S,pon,ex)}
 else{await lapiz();for(const s of v.S){const e=HOJA[2]/s.w,k=e*ex;Lapiz.pinta(g,{...s,p:s.p.map(([x,y,p])=>[((x*e+HOJA[0])*ex+dx)/k,((y*e+HOJA[1])*ey+dy)/k,p])},k)}}
 return c};
/* la luz no tiene franja pintada: es el cuarto en vivo, con la vela donde la dejó */
const franja=(n,m)=>{const v=d[n];if(!v||n==='luz')return Promise.reject();return hechas[n+m+v.t]||=pinta(n,m,v).then(c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(URL.createObjectURL(b)):no(),'image/webp',.9)))};

const pon=(n,v)=>{const a=d[n];d[n]={t:Date.now(),...v};if(guarda())return true;if(a)d[n]=a;else delete d[n];return false};
const trazos=S=>S.map(({u,s,w,p})=>({u,s,w,p:p.map(q=>q.slice(0,3))}));
/* la portada se abre por esa franja */
const lleva=(n,v)=>{if(!pon(n,v))return false;try{sessionStorage.setItem('franja',n)}catch{}location.href=AQUI+'#recorrido';return true};

/* ---- el último ejercicio de cada parada: la hoja y sus mandos. Trazo tiene el suyo en su página ---- */
const CSS=`.bg{display:grid;gap:18px;max-width:1000px;margin:28px auto 0;text-align:left}
.bg-hoja{position:relative;aspect-ratio:83/64;width:100%;max-width:calc(64svh*1.297);justify-self:center;touch-action:pan-y;box-shadow:0 22px 34px -20px #000a}.bg-hoja canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:crosshair;outline-offset:3px}
.bg .fila{display:flex;flex-wrap:wrap;gap:9px;align-items:center;margin-top:10px}.bg button{min-height:44px}.bg .bg-h{border-color:transparent;text-decoration:underline;text-underline-offset:4px;padding-inline:6px;background:none;color:inherit}.bg .des{visibility:hidden}.bg .des.va{visibility:visible}.bg button[aria-pressed=true]{outline:2px solid currentColor;outline-offset:2px}.bg button:disabled{opacity:.45}.bg p{margin:8px 0 0}
.bg .bg-m{min-width:0}.bg-c{display:flex;gap:5px;align-items:center;margin-top:8px}.bg-c b{width:4.7em;flex:none;font-weight:500;font-size:17px;line-height:1.2}.bg .bg-c button{flex:none;width:44px;height:44px;padding:0;border-radius:50%;border:2px solid #0004;background:var(--c)}
.bg-asa{position:absolute;width:96px;height:96px;margin:-48px;border-radius:50%;touch-action:none;cursor:grab}
@media(min-width:800px),(max-height:480px) and (min-aspect-ratio:1/1){.bg{grid-template-columns:minmax(0,1fr) minmax(280px,.85fr);align-items:start}.bg-hoja{position:sticky;top:12px;max-width:calc((100svh - 24px)*1.297)}.bg .fila{margin-top:0;margin-bottom:10px}}`;
const BOTON=(t,extra='')=>`<button type="button" ${extra}>${t}</button>`;
function taller(el,n){
 if(!document.getElementById('bg-css')){const s=document.createElement('style');s.id='bg-css';s.textContent=CSS;document.head.append(s)}
 const mando={mancha:['Sombra','Media tinta','Quitar'],tanteo:['Grafito','Sanguina','Tinta negra']}[n],alt={mancha:'El limón y la jarra en silueta, para ponerles la sombra. Flechas para mover el pincel, espacio para apoyarlo o levantarlo.',tanteo:'Hoja con un limón y una jarra en puntos, para buscarlos. Flechas para trazar, espacio para apoyar o levantar.',color:'El bodegón con los colores que eliges.',luz:'El cuarto con la vela. Arrastra la llama, o muévela con las flechas.'}[n];
 el.innerHTML=`<div class="bg"><div class="bg-hoja"><canvas ${n==='color'?'role="img"':'tabindex="0" role="'+(n==='luz'?'application':'img')+'"'} aria-label="${alt}"></canvas></div><div class="bg-m">
  ${mando?`<div class="fila bg-u" role="group" aria-label="${n==='mancha'?'Tono':'Material'}">${mando.map((t,i)=>BOTON(t,`aria-pressed="${!i}" data-i="${i}"`)).join('')}</div><div class="fila">${BOTON('Otro papel','class="bg-otro"')}${BOTON('Deshacer','class="des"')}</div>`:''}
  ${n==='color'?COLORES.map(([t,L],k)=>`<div class="bg-c" role="group" aria-label="${t}"><b>${t}</b>${L.map((h,i)=>BOTON('',`data-k="${k}" data-i="${i}" aria-pressed="false" aria-label="${i?'Otro color '+i:'El de siempre'}" style="--c:${h||['#9b8fb0','#d9d3ee','#f2c81c','#b4553a'][k]}"`)).join('')}</div>`).join(''):''}
  <div class="fila">${BOTON('Llevarlo a la portada','class="lleno ll bg-ya"')}${BOTON('Quitarlo de la portada','class="bg-h bg-quita" hidden')}</div><p class="bg-dice" aria-live="polite"></p></div></div>`;
 const $=s=>el.querySelector(s),$$=s=>[...el.querySelectorAll(s)],hoja=$('.bg-hoja'),cv=$('canvas'),ya=$('.bg-ya'),quita=$('.bg-quita'),di=t=>$('.bg-dice').textContent=t;
 let saca;/* lo que se lleva: cada ejercicio pone el suyo */
 lee();const mio=d[n];quita.hidden=!mio;
 ya.onclick=()=>{const v=saca();if(v&&!lleva(n,v))di('Este navegador no deja guardar nada, así que no puede ir a la portada.')};
 quita.onclick=()=>{delete d[n];guarda();quita.hidden=true;ya.focus({preventScroll:true});di('Quitado. En la portada vuelve a estar la nuestra.')};
 const elige=fn=>{const u=$('.bg-u');if(u)u.onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('.bg-u button').forEach(x=>x.setAttribute('aria-pressed',x===b));fn(+b.dataset.i)}};

 if(n==='tanteo')lapiz().then(()=>{const U=['grafito','sanguina','negra'],H=new Lapiz.Hoja(cv,{u:U[0],des:$('.des'),debajo:(c,w,h)=>{c.fillStyle='#f6ead3';c.fillRect(0,0,w,h);guia(c,w)},cambia:z=>ya.disabled=!z.st.length});
  ya.disabled=true;saca=()=>({S:trazos(H.st)});if(mio){H.demo=false;H.st=mio.S.slice();if(H.w)H.todo();ya.disabled=false}elige(i=>H.u=U[i]);$('.bg-otro').onclick=()=>H.limpia()});

 if(n==='mancha'){let S=mio?mio.S.slice():[],pasos=[],t=0,s=null,id=null,w=0,cur=null;const des=$('.des'),g=cv.getContext('2d');
  /* el fondo de la hoja es el mismo cuarto de la franja */
  let fondo=null;imagen(`${AQUI}img/alta-mancha-cuarto.webp`).then(i=>{fondo=i;if(w)todo()},()=>{});
  const todo=()=>{const k=cv.width/HOJA[2],pon=([x,y])=>[(x-HOJA[0])*k,(y-HOJA[1])*k];g.fillStyle='#a89d8d';g.fillRect(0,0,cv.width,cv.height);if(fondo)g.drawImage(fondo,-HOJA[0]*k,-HOJA[1]*k,960*k,1700*k);siluetas(g,pon,k);aguada(g,S,pon,k);
   if(cur){g.strokeStyle='#97381f';g.lineWidth=2;g.beginPath();g.arc(cur[0]*cv.width/w,cur[1]*cv.width/w,ANCHO*k/2,0,7);g.stroke()}des.classList.toggle('va',!!pasos.length);ya.disabled=!S.length};
  let raf=0;const pide=()=>raf||=requestAnimationFrame(()=>{raf=0;todo()});
  const xy=e=>{const b=cv.getBoundingClientRect();return[+(e.clientX-b.left).toFixed(1),+(e.clientY-b.top).toFixed(1)]};
  const empieza=q=>{pasos.push(S.slice());s={t,w,p:[q]};S.push(s);pide()},sigue=q=>{s.p.push(q);pide()};
  cv.style.touchAction='none';
  cv.onpointerdown=e=>{if(id!=null||e.button)return;id=e.pointerId;try{cv.setPointerCapture(id)}catch{}cur=null;empieza(xy(e));window.Roce?.pasa(.4,900)};
  cv.onpointermove=e=>{if(e.pointerId!==id)return;sigue(xy(e));window.Roce?.pasa(.5,900)};
  cv.onpointerup=cv.onpointercancel=e=>{if(e.pointerId!==id)return;id=null;s=null;window.Roce?.pasa(0,900)};
  cv.onkeydown=e=>{const D={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(e.key===' '){e.preventDefault();cur||=[w/2,w*.38];if(s)s=null;else empieza([...cur]);pide()}else if(D){e.preventDefault();cur||=[w/2,w*.38];cur=[cur[0]+D[0]*9,cur[1]+D[1]*9];if(s)sigue([...cur]);else pide()}};
  cv.onblur=()=>{if(cur){cur=null;s=null;pide()}};
  des.onclick=()=>{if(pasos.length){S=pasos.pop();todo()}};$('.bg-otro').onclick=()=>{if(S.length){pasos.push(S);S=[];todo()}};
  new ResizeObserver(()=>{const nw=cv.clientWidth;if(!nw)return;if(w&&nw!==w){const k=nw/w;cur=cur&&cur.map(v=>v*k)}w=nw;const r=Math.min(devicePixelRatio||1,2);cv.width=nw*r;cv.height=cv.clientHeight*r;todo()}).observe(cv);
  elige(i=>t=i);saca=()=>({S})}

 if(n==='color'){const C=mio?.C?.slice()||[0,0,0,0],corte=[600,240,960,740];let turno=0;
  const marca=()=>$$('.bg-c button').forEach(b=>b.setAttribute('aria-pressed',C[b.dataset.k]==b.dataset.i));
  const ve=async()=>{const t=++turno,c=await pinta('color','ancha',{C});if(t!==turno)return;const r=Math.min(devicePixelRatio||1,2);cv.width=cv.clientWidth*r;cv.height=cv.clientHeight*r;cv.getContext('2d').drawImage(c,...corte,0,0,cv.width,cv.height)};
  el.querySelector('.bg-m').addEventListener('click',e=>{const b=e.target.closest('.bg-c button');if(!b)return;C[b.dataset.k]=+b.dataset.i;marca();ve()});
  marca();new ResizeObserver(()=>cv.clientWidth&&ve()).observe(cv);saca=()=>({C})}

 if(n==='luz'){/* con el cuarto de Blanco (blanco/cuarto.js). Se guarda dónde queda la vela respecto al limón, que es lo que las dos escenas comparten */
  hoja.insertAdjacentHTML('beforeend','<div class="bg-asa"></div>');const asa=hoja.lastChild;let p=[.4,.36],c,id=null;
  const ve=()=>{if(!c?.listo)return;const L=c.aqui(...p,2.55);L[1]=Math.max(L[1],.3);c.L=L;c.llama=1;c.fuerza=1.55;c.dibuja();const[x,y]=c.pant(L);asa.style.left=x*100+'%';asa.style.top=y*100+'%'};
  const va=(x,y)=>{p=[Math.max(.03,Math.min(.97,x)),Math.max(.05,Math.min(.85,y))];ve()},con=e=>{const b=cv.getBoundingClientRect();va((e.clientX-b.left)/b.width,(e.clientY-b.top-(e.pointerType==='mouse'?0:40))/b.height)};
  for(const q of[asa,cv]){q.onpointerdown=e=>{id=e.pointerId;try{q.setPointerCapture(id)}catch{}con(e)};q.onpointermove=e=>{if(e.pointerId===id)con(e)};q.onpointerup=q.onpointercancel=()=>id=null}
  cv.onkeydown=e=>{const D={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(D){e.preventDefault();va(p[0]+D[0]*.03,p[1]+D[1]*.04)}};
  let primera=!!mio;c=new Cuarto(cv,{al:()=>{if(primera){primera=false;const l=c.c.limon;p=c.pant([l[0]+mio.L[0],l[1]+mio.L[1],2.55])}ve()}});
  saca=()=>{if(!c.listo)return null;const L=c.L,l=c.c.limon;return{L:[+(L[0]-l[0]).toFixed(3),+(L[1]-l[1]).toFixed(3)]}}}
}
/* se monta al acercarse */
const alVer=(el,n)=>{const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();taller(el,n)}},{rootMargin:'600px'});o.observe(el)};
return{HOJA,guia,franja,lee,lleva,taller,alVer,lapiz,get:n=>d[n],pon:(n,S)=>pon(n,{S:trazos(S)}),quita(n){delete d[n];guarda()}}
})();
