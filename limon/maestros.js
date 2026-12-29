/* Los maestros. Por aquí se entra: tres obras de verdad, el Fuji la primera. En cada una se mueve una sola cosa, se ve qué pasa y vuelve a su sitio.
   En reposo se ve solo la foto del museo. Lo que hay debajo de la pera y del Fuji está repintado, y se dice. */
{
const $=s=>document.querySelector(s),J=window.Juego,{calma}=J,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const sala=$('#maestros'),tela=$('#tela'),pie=$('#obra figcaption'),sigue=$('#sigue'),vuelve=$('#vuelve'),cab=$('header');
/* medidas en píxeles de la foto. pieza: x0,y0,x1,y1; va: hasta dónde llega; pasea: a dónde va sola antes de tocarla */
const O=[
 {n:'Un Hokusai',t:'hokusai',w:1800,h:1205,alt:'La gran ola de Hokusai: una ola enorme a punto de caer sobre unas barcas y, al fondo, muy pequeño, el monte Fuji.',
  ficha:'Katsushika Hokusai, <i>La gran ola de Kanagawa</i>, h.&nbsp;1830‑1832',id:45434,nota:'Es de la serie «Treinta y seis vistas del monte Fuji». El cielo de detrás lo hemos pintado nosotros.',
  voz:'Empuja la montaña.',casa:'La montaña, en su sitio. La ola, enorme.',que:'El monte Fuji. Muévelo con las flechas, a izquierda y derecha.',
  hueco:['fuji-hueco',920,765,1280,940],pieza:['fuji',840,770,1372,932],delante:['hokusai-delante',380,760,1800,940],va:[-430,0,170,0],pasea:[-190,0],sube:0,
  lee(x){return x<-385?'hFuera':x<-60?'hOla':x>60?'hBarca':'hCerca'}},
 {n:'Un Cézanne',t:'cezanne',w:1800,h:1354,alt:'Bodegón de Cézanne: manzanas y peras en dos grupos, sobre una mesa de madera, con un hueco en medio.',
  ficha:'Paul Cézanne, <i>Bodegón con manzanas y peras</i>, h.&nbsp;1891‑1892',id:435883,nota:'Lo de debajo de la pera lo hemos pintado nosotros. Las frases también son nuestras.',
  voz:'Un Cézanne. Llévate la perita verde.',casa:'Ahí. Como si no hubiera pasado nada.',que:'La perita verde. Muévela con las flechas.',
  hueco:['pera-hueco',370,640,660,930],pieza:['pera',408,672,588,894],va:[-620,-920,1420,700],pasea:[330,-20],sube:34,
  lee(x,y){const cx=498+x,cy=783+y;return cx<-60||cx>1860||cy<-80||cy>1440?'cFuera':cy>1000?'cCae':cy<520?'cVuela':cx>660&&cx<900?'cHueco':cx>=900?'cDerecha':'cCerca'}},
 {n:'Un Degas',t:'degas',w:1800,h:1431,alt:'Cuadro de Degas: un gran ramo de flores ocupa casi todo; a la derecha, junto al borde, una mujer apoya la cara en la mano y mira hacia fuera.',
  ficha:'Edgar Degas, <i>Mujer sentada junto a un jarrón de flores</i>, 1865',id:436121,nota:'Aquí no hemos pintado nada.',
  voz:'Un Degas. Corre los lados del cuadro.',casa:'Otra vez los dos. Ella, en la orilla.',bordes:true,pasea:[0,-.35],
  lee(a,b){const d=1+b;return d-a<.33?'dTrozo':d<.70?'dRamo':d<.95?'dCorta':a>.50?'dElla':a>.12?'dAcerca':'dCasi'}}];
Object.assign(J.frases,{
  cFuera:'Una pera menos. ¿Se nota?',cCae:'Se cae de la mesa. Que alguien la coja.',cVuela:'Una pera que vuela. Las demás hacen como que no.',
  cHueco:'Has tapado el hueco. Ahora es una fila.',cDerecha:'Se ha ido con los otros. Mira el plato.',cCerca:'Un poco más allá. Ya es otro cuadro.',
  hFuera:'Sin el Fuji. ¿Cómo de grande es ahora la ola?',hOla:'El Fuji se esconde. Yo también lo haría.',hBarca:'El Fuji se ha subido a la barca.',hCerca:'Un paso, para ser una montaña, es mucho.',
  dRamo:'Un ramo precioso, y nadie al lado.',dCorta:'Medio adiós. Se está quedando fuera.',dElla:'Ahora es un retrato. De ella, por fin.',
  dAcerca:'Menos flores. Ella se acerca al centro.',dTrozo:'Un trocito. También es un sitio donde mirar.',dCasi:'Casi igual. Casi.'});
let k=0,o=null,on=false,p=[0,0],q=[0,0],tocado=false,volviendo=false,t0=0,E=1,el={},agarra=null;
const pc=(v,t)=>v/t*100+'%';
const caja=(e,[n,x0,y0,x1,y1])=>{e.style.cssText=`left:${pc(x0,o.w)};top:${pc(y0,o.h)};width:${pc(x1-x0,o.w)};height:${pc(y1-y0,o.h)}`;return e};
const foto=(n,ya)=>{const i=new Image;if(ya)i.fetchPriority='high';i.src='maestros/'+n+'.webp';i.alt='';i.draggable=false;return i};
const lejos=()=>o.bordes?p[0]>.004||p[1]<-.004:Math.hypot(...p)>2;
function pinta(){const f=lejos();
  if(o.bordes){const W=o.w*E;el.lienzo.style.left=p[0]*W+'px';el.lienzo.style.width=(1+p[1]-p[0])*W+'px';el.foto.style.left=-p[0]*W+'px';el.a.style.left=p[0]*W+'px';el.b.style.left=(1+p[1])*W+'px'}
  else{el.pieza.style.transform=`translate(${p[0]*E}px,${p[1]*E}px)`;for(const e of[el.hueco,el.imagen,el.delante])if(e)e.style.visibility=f?'visible':'hidden'}
  const v=!tocado||volviendo||!f;if(vuelve.hidden!==v){if(v&&document.activeElement===vuelve)(el.pieza||el.a).focus({preventScroll:true});vuelve.hidden=v}}
J.antes.push(dt=>{if(!on)return;t0+=dt/1000;
  if(!tocado&&!calma){const c=((t0-1.4)%4.6);q=t0>1.4&&c<1.9?[...o.pasea]:[0,0]}
  const f=calma?1:1-Math.exp(-dt/(agarra?26:volviendo?140:tocado?60:330));p=p.map((v,i)=>v+(q[i]-v)*f);
  if(volviendo&&!lejos()){p=[0,0];volviendo=false;const s=luego;luego=null;if(s)s()}
  J.vivo=calma&&p.some((v,i)=>v!==q[i]);pinta()});
let luego=null;
const toca=()=>{if(!tocado){tocado=true;q=[...p]}volviendo=false;luego=null;J.habla();J.pide()};
const corre=(i,v)=>{q=i?[q[0],lim(v,q[0]+.16-1,0)]:[lim(v,0,1+q[1]-.16),q[1]]};
const pon=(x,y)=>{const[a,b,c,d]=o.va;q=[lim(x,a,c),lim(y,b,d)]};
/* donde dejas el Fuji, así cuelga en la pared (../cuelga.js) */
let tf=0;const prende=()=>{clearTimeout(tf);const x=Math.round(q[0]);if(!k&&!volviendo)tf=setTimeout(()=>window.Cuelga?.pon('limon',{x}),250)};
const FL={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
/* i: null, la pieza; 0 y 1, los dos lados del cuadro */
const mano=(e,i)=>{e.tabIndex=0;e.setAttribute('role','group');
  e.addEventListener('pointerdown',v=>{if(v.button>0||agarra)return;v.preventDefault();toca();/* el anillo del foco es para el teclado */e.classList.add('dedo');e.focus({preventScroll:true});try{e.setPointerCapture(v.pointerId)}catch{}agarra={id:v.pointerId,x:v.clientX,y:v.clientY,q:[...q],s:v.pointerType==='touch'?o.sube||0:0}});
  e.addEventListener('pointermove',v=>{if(agarra?.id!==v.pointerId)return;const dx=(v.clientX-agarra.x)/E,dy=(v.clientY-agarra.y)/E;if(i==null)pon(agarra.q[0]+dx,agarra.q[1]+dy-(Math.hypot(dx,dy)*E>6?Math.min(agarra.s/E,190):0));else corre(i,agarra.q[i]+dx/o.w);J.pide()});
  for(const n of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,v=>{if(agarra?.id===v.pointerId){if(i==null&&Math.abs(q[0]-agarra.q[0])>8)prende();agarra=null;J.pide()}});
  e.addEventListener('keydown',v=>{const d=FL[v.key];e.classList.remove('dedo');if(!d)return;v.preventDefault();toca();if(i==null){pon(q[0]+d[0]*50,q[1]+d[1]*50);if(d[0])prende()}else corre(i,q[i]+d[0]*.05)});return e};
function cuelga(){o=O[k];p=[0,0];q=[0,0];tocado=false;volviendo=false;luego=null;agarra=null;t0=0;el={};
  const L=el.lienzo=document.createElement('div');L.id='lienzo';L.style.left=0;L.style.width='100%';el.foto=foto(o.t,true);el.foto.alt=o.alt;L.append(el.foto);tela.replaceChildren(L);
  if(o.bordes){for(const[n,i,t]of[['a',0,'El lado izquierdo'],['b',1,'El lado derecho']]){const e=el[n]=mano(document.createElement('div'),i);e.className='borde';e.setAttribute('aria-label',t+' del cuadro. Muévelo con las flechas, a izquierda y derecha.');tela.append(e)}}
  else{el.hueco=caja(foto(o.hueco[0]),o.hueco);const d=el.pieza=mano(caja(document.createElement('div'),o.pieza));d.className='pieza';d.setAttribute('aria-label',o.que);el.imagen=foto(o.pieza[0]);el.imagen.style.cssText='width:100%;height:100%';d.append(el.imagen);L.append(el.hueco,d);if(o.delante)L.append(el.delante=caja(foto(o.delante[0]),o.delante))}
  pie.innerHTML=`${o.ficha}. <a href="https://www.metmuseum.org/art/collection/search/${o.id}" target="_blank" rel="noopener">Met, Nueva&nbsp;York</a>, dominio público.<span>${o.nota}</span>`;
  document.body.classList.toggle('puerta',!k);sigue.textContent=O[k+1]?.n||(J.falla?'Volver al Fuji':'Ahora, tu mesa');J.parte('maestros',()=>tocado&&lejos()&&!volviendo?o.lee(...p):null,o.voz);reparte();pinta()}
/* tan grande como quepa, con su ficha y sus botones */
function reparte(){if(!on)return;const g=parseFloat(getComputedStyle($('#obra')).paddingLeft);let ancha=sala.clientWidth>sala.clientHeight*1.3&&sala.clientHeight<=480;sala.classList.toggle('tumbada',ancha);pie.style.top=ancha?cab.offsetHeight+2+'px':'';
  if(ancha&&cab.offsetHeight+pie.offsetHeight+sigue.offsetHeight+28>sala.clientHeight){ancha=false;sala.classList.remove('tumbada')}
  let W=sala.clientWidth-2*Math.max(g,o.bordes?26:12),alto;$('#obra').style.paddingTop=ancha?'':cab.offsetHeight+12+'px';
  /* tumbado: el cuadro a la derecha, a toda altura, y lo demás a la izquierda */
  if(ancha){W=sala.clientWidth*.60-32;alto=sala.clientHeight-32}else alto=Math.max(sala.clientHeight-cab.offsetHeight-12-pie.offsetHeight-22-sala.querySelector('.pie').offsetHeight-10,Math.min(W*.62,240));
  E=Math.min(W/o.w,alto/o.h);tela.style.width=el.foto.style.width=o.w*E+'px';tela.style.height=el.foto.style.height=o.h*E+'px';pinta()}
const casa=f=>{q=[0,0];volviendo=true;luego=f;J.pide()};
vuelve.addEventListener('click',()=>casa(()=>J.di(o.casa)));
/* antes de pasar al siguiente, cada cosa vuelve a su sitio */
sigue.addEventListener('click',()=>{const s=()=>{if(O[k+1]||J.falla){k=O[k+1]?k+1:0;cuelga();sala.scrollTop=0;(el.pieza||el.b).focus({preventScroll:true})}else{on=false;sala.hidden=true;J.vivo=false;titulo.textContent='¿Dónde pongo el limón?';J.mesa()}};if(lejos()){tocado=true;casa(s)}else s()});
const titulo=$('h1');
J.maestros=foco=>{k=0;on=true;sala.hidden=false;document.body.classList.add('fijo');titulo.textContent='¿Dónde pongo el Fuji?';cuelga();if(foco)el.pieza.focus({preventScroll:true})};
new ResizeObserver(reparte).observe(sala);document.fonts?.ready.then(reparte);
window.pruebaMaestros=()=>({k,p,E,lejos:lejos()});
/* se entra por el Fuji; con #mesa, #jarra, #marco o #vacio, directo a esa parte */
if(!['mesa','jarra','marco','vacio'].includes(location.hash.slice(1)))J.maestros();else titulo.textContent='¿Dónde pongo el limón?';
}
