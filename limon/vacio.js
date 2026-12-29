/* El vacío. Una mesa demasiado llena: se quitan cosas, se devuelven, y cada cual dice cuándo parar. */
{
const $=s=>document.querySelector(s),J=window.Juego,{limon,jarra,calma}=J,{RA,LA,K}=Mesa,capa=$('#vacio'),paro=$('#paro'),dev=$('#devuelve');
/* alta y ancha: dónde va cada cosa (parte del ancho de la pantalla, z). r: lo que ocupa, a lo ancho y a lo alto. y: altura de su centro */
const C=[
 {n:'pan',el:'el pan',i:0,r:[.62,.30],y:.27,alta:[.27,.98],ancha:[.24,1.0],di:'Sin el pan se respira mejor.'},
 {n:'naranja',el:'la naranja',i:1,r:[.30,.30],y:.30,alta:[.88,1.95],ancha:[.76,1.75],di:'Se va la naranja. El limón ya no tiene con quién competir.'},
 {n:'manzana',el:'la manzana',i:2,r:[.28,.26],y:.25,alta:[.12,1.80],ancha:[.30,1.75],di:'Se va la manzana y se lleva el rojo.'},
 {n:'huevo',el:'el huevo',i:3,r:[.18,.15],y:.145,alta:[.26,2.50],ancha:[.41,2.30],di:'El huevo no hacía nada. ¿O sí?'},
 {n:'vaso',el:'el vaso',i:4,r:[.22,.26],y:.23,b:0,alta:[.41,1.60],ancha:[.42,1.45],di:'Fuera el vaso. Mira lo que tapaba.'},
 {n:'cuchillo',el:'el cuchillo',i:5,r:[.58,.09],y:.046,alta:[.60,2.66],ancha:[.57,2.48],di:'Fuera el cuchillo. Se ha relajado todo el mundo.'},
 {n:'paño',el:'el paño',i:6,r:[1,.5],y:0,plano:true,alta:[.50,2.15],ancha:[.52,2.0],di:'El truco del mantel. No se ha roto nada.'},
 {n:'jarra',el:'la jarra',r:[.52,.70],y:.64*K,b:0,alta:[.70,1.02],ancha:[.60,1.05],di:'Sin la jarra, todo queda bajito.'},
 {n:'limón',el:'el limón',r:[.46,.33],y:RA,alta:[.60,2.02],ancha:[.53,1.85],di:'Has quitado el limón. Valiente.'}];
const NUM=['Ninguna','Una','Dos','Tres','Cuatro','Cinco','Seis','Siete','Ocho','Nueve'];
let on=false,fuera=[],antes=null,tocado=false,t0=0,salto=0,cual=0;
const coloca=o=>{const[x,z]=o[J.m.m];o.x=J.xEn(x,z,o.y);o.z=z};
/* e: 0 en la mesa, 1 fuera. Una mano que no se ve las sube; el paño sale de un tirón hacia un lado */
const alto=o=>{const e=o.e,s=o.meta?e*e:e*e*(3-2*e);return s*3.6+(o.bote||0)};
const lugar=o=>o.plano?[o.x+o.e*o.e*5,0,o.z]:[o.x,(o.b??o.y)+alto(o),o.z];
function pinta(){const m=J.m;m.llena=true;for(const o of C){const p=lugar(o),hay=o.e<.999;if(o.i!=null)m.X.set([...p,hay?1:0],o.i*4);else if(o.n==='jarra'){m.J=p;m.hay=hay?1:0;m.inc=[0,0]}else m.M=hay?p:[0,60,0]}}
J.antes.push(dt=>{if(!on)return;t0+=dt/1000;let vivo=false;
  for(const o of C){if(o.espera>0){o.espera-=dt/1000;vivo=true;continue}if(o.e!==o.meta){const v=dt/1000/(o.meta?.55:.5);o.e=calma?o.meta:o.meta?Math.min(1,o.e+v):Math.max(0,o.e-v);vivo=true}}
  /* hasta que se toca algo, una cosa da un saltito: se puede */
  if(!tocado&&!calma&&t0>2.6){const k=((t0-2.6)%2.4)/.5;if(k>=1&&salto<1)cual=(cual+1)%SALTAN.length;salto=k;C.forEach(o=>o.bote=0);if(k<1)C[SALTAN[cual]].bote=.20*Math.sin(k*Math.PI)}else C.forEach(o=>o.bote=0);
  J.vivo=vivo;pinta();asas()});
const SALTAN=[1,3,0,4];
/* ---- qué se toca ---- */
const en=o=>{const p=lugar(o),m=J.m,y=o.y+(p[1]-(o.b??o.y)),c=m.pant([p[0],y,p[2]]),a=m.pant([p[0]+o.r[0],y,p[2]]),b=m.pant([p[0],y+o.r[1],p[2]]);return{x:c[0]*J.W,y:c[1]*J.H,rx:Math.abs(a[0]-c[0])*J.W,ry:Math.max(Math.abs(b[1]-c[1])*J.H,12)}};
const puesta=o=>o.meta===0;
const busca=(x,y,g)=>{let m=null,d=1e9;const L=C.filter(o=>puesta(o)&&!o.plano).sort((a,b)=>b.z-a.z);
  for(const o of L){const c=en(o);if(((x-c.x)/c.rx)**2+((y-c.y)/c.ry)**2<1)return o}
  for(const o of L){const c=en(o),q=Math.hypot(Math.max(0,Math.abs(x-c.x)-c.rx),Math.max(0,Math.abs(y-c.y)-c.ry));if(q<g&&q<d){d=q;m=o}}if(m)return m;
  const p=C[6];if(puesta(p)&&J.m.rayo(x/J.W,y/J.H)[1]<0){const q=J.m.corta(x/J.W,y/J.H,1,0),a=q[0]-p.x,b=q[2]-p.z;if(Math.abs(a*.993+b*.12)<1.02&&Math.abs(-a*.12+b*.993)<.6)return p}return null};
let ido=0;const toca=(x,y,dedo)=>{const o=busca(x,y,dedo?14:5);if(o){ido=1;quita(o)}return!!o};
/* el toque que quita algo no pulsa, además, el botón que aparezca debajo */
addEventListener('pointerdown',()=>ido=0,true);capa.addEventListener('click',e=>{if(ido&&e.detail){ido=0;e.stopPropagation();e.preventDefault()}},true);
/* ---- quitar y devolver ---- */
const quedan=()=>C.filter(puesta).length;
function frase(o){const q=quedan();return q===0?'Nada. ¿Te has pasado? Siempre puedes devolver algo.':q===1?'Queda una cosa. Toda la mesa es suya.':q===2?'Quedan dos. Ahora se miran.':q===4?'¿Y si quitas otra? Si lo estropea, la devuelves.':o.di}
function botones(){paro.hidden=!fuera.length;const t=fuera.length?'Devolver '+fuera.at(-1).el:'La mesa';dev.textContent=t;dev.setAttribute('aria-label',t);/* con letra grande, en una sola fila */const p=dev.parentElement;p.classList.remove('justo');if(fuera.length&&dev.offsetTop>paro.offsetTop+9){dev.textContent='Devolver';p.classList.add('justo')}}
function quita(o){if(!puesta(o))return;tocado=true;o.espera=0;o.meta=1;fuera.push(o);J.di(frase(o));botones();J.pide()}
dev.addEventListener('click',()=>{const o=fuera.pop();if(!o){sale();J.mesa();return}o.meta=0;J.di('Vuelve '+o.el+'. Algo hacía ahí.');botones();J.pide()});
/* un asa por cosa, para el teclado y los lectores de pantalla */
for(const o of C){const b=document.createElement('button');b.className='asa';b.setAttribute('aria-label','Quitar '+o.el);b.addEventListener('click',()=>{quita(o);(C.find(puesta)?.asa||dev).focus({preventScroll:true})});o.asa=b;capa.prepend(b);o.e=1;o.meta=1}
const asas=()=>{for(const o of C){o.asa.hidden=!puesta(o);if(o.asa.hidden)continue;const c=en(o);o.asa.style.cssText=`left:${c.x}px;top:${c.y}px;width:${c.rx*2.2}px;height:${c.ry*2.3}px`}};
/* ---- entrar y salir ---- */
const entra=(voz)=>{on=true;capa.hidden=false;document.body.classList.add('fijo');J.toca=toca;J.sobre=(x,y)=>busca(x,y,5);jarra.hay=true;jarra.fuera=false;C.forEach(coloca);
  limon.pos=[C[8].x,C[8].z];jarra.pos=[C[7].x,C[7].z];jarra.giro=jarra.giroA=-.35;J.parte('vacio',()=>'',voz);botones()};
const sale=()=>{on=false;capa.hidden=true;J.toca=J.sobre=null;J.vivo=false;J.m.llena=false;if(antes){limon.pos=antes.l;jarra.pos=antes.j;jarra.giro=jarra.giroA=antes.g;antes=null}};
J.vacio=()=>{antes={l:[...limon.pos],j:[...jarra.pos],g:jarra.giroA};fuera=[];tocado=false;t0=0;salto=0;C.forEach((o,i)=>{o.e=calma?0:1;o.meta=0;o.espera=calma?0:[6,7,0,8,4,1,2,5,3].indexOf(i)*.13});entra('Demasiadas cosas. Toca una y se va.');C[8].asa.focus({preventScroll:true})};
paro.addEventListener('click',()=>{const m=J.m,q=quedan(),R=m.m==='alta'?[0,.20,1,.925]:[.08,.10,.92,.97],E=C.map(o=>o.e);
  const foto=()=>{pinta();return m.recorta(R,1000)};C.forEach(o=>{o.e=0;o.bote=0});const llena=foto();C.forEach(o=>o.e=o.meta);const tuya=foto();C.forEach((o,i)=>o.e=E[i]);
  on=false;capa.hidden=true;J.toca=J.sobre=null;J.descuelga();J.cuelga(llena,'Por si acaso');J.cuelga(tuya,q?'Con esto basta':'Ya lo pintaré mañana');
  window.Camino?.apunta?.(true);J.pared(`Nueve cosas. ${NUM[q]}. ¿Dónde se te quedan los ojos?`,[['Volver a la pared','../'],['Quedarse quieto','../cuadro/'],['Seguir quitando',()=>{J.descuelga();entra('Aquí lo dejaste.');J.pide()}],['El Fuji otra vez',()=>{sale();J.descuelga();J.maestros(true)}]])});
new ResizeObserver(()=>{if(on&&J.m.c){C.forEach(coloca);limon.pos=[C[8].x,C[8].z];jarra.pos=[C[7].x,C[7].z];J.pide()}}).observe($('main'));
/* para ir directo a una parte: #jarra, #marco, #vacio */
J.salta=()=>{const h=location.hash.slice(1);if(!['jarra','marco','vacio'].includes(h))return;setTimeout(()=>{$('#entra').click();if(h!=='jarra')setTimeout(()=>J[h](),calma?50:1500)},50)};
window.pruebaVacio=()=>({C:C.map(o=>({n:o.n,x:o.x,z:o.z,r:o.r[0],...en(o)})),q:quedan()});
}
