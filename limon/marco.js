/* El marco. Las cosas se quedan quietas; se mueve el encuadre. Lo recortado se cuelga en la pared, hasta tres veces. */
{
const $=s=>document.querySelector(s),J=window.Juego,{limon,jarra,en,calma}=J,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const capa=$('#encuadre'),mar=$('#marco'),pared=$('#pared'),sitio=$('#cuadros'),cab=$('header');
Object.assign(J.frases,{
  nadie:'Aquí no hay nadie. Solo pared.',madera:'Solo madera. Hay quien se quedaría a vivir.',
  amarillo:'Tan cerca que solo queda amarillo.',barro:'Tan cerca que solo queda barro.',
  limonSolo:'Has echado a la jarra. El limón ni pregunta.',medioLimon:'Medio limón. La otra mitad la pone quien mira.',
  jarraSola:'El limón se ha quedado fuera. Nadie sabrá que estaba.',trozo:'Un trozo de jarra. Lo demás hay que imaginarlo.',
  tarde:'El limón entra a medias, como quien llega tarde.',corta:'La jarra, cortada. Parece que la mesa sigue más allá.',
  ambos:'Los dos, cortados. Has pasado por aquí con prisa.',
  aire:'Caben los dos y sobra cuarto.',justo:'Los dos dentro, bien apretados.',dentro:'Los dos dentro. Nadie se queja.'});
/* las cartelas son una broma, y se nota */
const CARTELA={nadie:'Pared, con limón cerca',madera:'Mesa sin nadie',amarillo:'Amarillo',barro:'Barro',limonSolo:'Limón a solas',medioLimon:'Medio limón',jarraSola:'Jarra que disimula',trozo:'Trozo de jarra',
  tarde:'Limón que llega tarde',corta:'Limón con casi jarra',ambos:'Con prisa',aire:'Cuarto con dos cosas',justo:'Apretados',dentro:'Limón y jarra'};
let r=[.1,.3,.9,.8],a=[...r],tocado=false,t0=0,zona='',fotos=[];/* r: a dónde va el marco; a: dónde está. En partes de pantalla */

/* cuánto de cada cosa queda dentro */
const puntosL=()=>{const c=en(limon),b=J.m.pant([limon.pos[0]+Mesa.LA,Mesa.RA,limon.pos[1]]),rx=Math.abs(b[0]-c[0]),ry=rx*.80*J.W/J.H,P=[];for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(i*i+j*j<=10)P.push([c[0]+i/3.2*rx,c[1]+j/3.2*ry]);return P};
const PER=[[.03,.26],[.2,.42],[.4,.47],[.6,.44],[.8,.33],[1,.22],[1.2,.26]];
const puntosJ=()=>{const P=[];for(const[y,w]of PER){const c=en(jarra,y*Mesa.K),d=J.m.pant([jarra.pos[0]+w*Mesa.K,y*Mesa.K,jarra.pos[1]])[0]-c[0];for(const k of[-.95,-.5,0,.5,.95])P.push([c[0]+k*d,c[1]])}return P};
const dentro=(P,q)=>P.filter(([x,y])=>x>q[0]&&x<q[2]&&y>q[1]&&y<q[3]).length/P.length;
const caja=P=>[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))];
/* cuánto del marco llena una cosa: se mira en una rejilla de puntos */
const llena=(P,q)=>{const[x0,y0,x1,y1]=caja(P),cx=(x0+x1)/2,cy=(y0+y1)/2;let n=0;for(let j=0;j<5;j++)for(let i=0;i<5;i++){const x=q[0]+(q[2]-q[0])*(i+.5)/5,y=q[1]+(q[3]-q[1])*(j+.5)/5;if(((x-cx)/(x1-cx))**2+((y-cy)/(y1-cy))**2<1)n++}return n/25};
function lee(){const L=puntosL(),Q=puntosJ(),l=dentro(L,a),j=dentro(Q,a);let z;
  if(llena(L,a)>.85&&(limon.pos[1]>jarra.pos[1]||j<.05))z='amarillo';else if(llena(Q,a)>.9)z='barro';
  else if(l<.06&&j<.06)z=a[1]>J.m.pant([0,0,0])[1]-.03?'madera':'nadie';
  else if(j<.06)z=l>.93?'limonSolo':'medioLimon';else if(l<.06)z=j>.93?'jarraSola':'trozo';
  else if(l<=.93)z=j>.93?'tarde':'ambos';else if(j<=.93)z='corta';
  else{const c=caja([...L,...Q]),k=(c[2]-c[0])*(c[3]-c[1])/((a[2]-a[0])*(a[3]-a[1]));z=k<.24?'aire':k>.60?'justo':'dentro'}
  zona=z;return z}

/* ---- el marco se mueve ---- */
const MIN=88;/* lado menor, en píxeles */
const suelo=()=>{const p=$('#encuadre .pie');return 1-(p.offsetTop<J.H/2?16:(p.offsetHeight||48)+28)/J.H},/* el texto queda por encima del marco, salvo que tape la jarra */
  techo=()=>Math.max(14/J.H,Math.min((cab.offsetHeight-12)/J.H,Math.min(...puntosJ().map(p=>p[1]))-26/J.H)),lado=()=>14/J.W;
const cabe=q=>{const w=lim(q[2]-q[0],MIN/J.W,1-2*lado()),h=lim(q[3]-q[1],MIN/J.H,suelo()-techo()),x=lim(q[0],lado(),1-lado()-w),y=lim(q[1],techo(),suelo()-h);return[x,y,x+w,y+h]};
const coloca=()=>{mar.style.cssText=`left:${a[0]*J.W}px;top:${a[1]*J.H}px;width:${(a[2]-a[0])*J.W}px;height:${(a[3]-a[1])*J.H}px`};
/* tres recortes de muestra: los dos, medio limón y la jarra sola */
const muestras=()=>{const L=caja(puntosL()),Q=caja(puntosJ()),U=caja([...puntosL(),...puntosJ()]),mx=.07,my=.045,cx=(L[0]+L[2])/2,w=(L[2]-L[0])*1.5,h=(L[3]-L[1])*1.7,izq=cx>(Q[0]+Q[2])/2;
  return[cabe([U[0]-mx,U[1]-my*2,U[2]+mx,U[3]+my]),cabe(izq?[cx,L[3]+.03-h,cx+w,L[3]+.03]:[cx-w,L[3]+.03-h,cx,L[3]+.03]),cabe([Q[0]-mx,Q[1]-my,Q[2]+mx,Q[3]+my])]};
let M=null,velo=0;
J.antes.push(dt=>{const on=!capa.hidden;velo+=((on?1:0)-velo)*(calma?1:1-Math.exp(-dt/160));J.m.velo=velo<.01?0:velo;J.vivo=calma&&on&&velo<.99;if(!on)return;t0+=dt/1000;
  if(!tocado&&!calma){const k=Math.max(0,t0-2.2);r=M[(Math.ceil(k/3.4))%3]}
  const k=calma?1:1-Math.exp(-dt/(tocado?28:420));a=a.map((v,i)=>v+(r[i]-v)*k);J.m.marco=a;coloca()});
const manos=new Map;let gesto=null;
const toca=()=>{if(!tocado){tocado=true;r=[...a]}J.habla();J.pide()};
/* un dedo mueve o estira por una esquina; dos dedos, estiran desde el centro */
const parte=()=>{const P=[...manos.values()];gesto=P.length>1?{q:'dos',r0:[...r],d:Math.hypot(P[0].x-P[1].x,P[0].y-P[1].y)||1,x:(P[0].x+P[1].x)/2,y:(P[0].y+P[1].y)/2}:P.length?{q:P[0].esq||'mueve',r0:[...r],x:P[0].x,y:P[0].y}:null};
capa.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button>0||manos.size>1)return;const i=e.target.closest('i');toca();try{capa.setPointerCapture(e.pointerId)}catch{}manos.set(e.pointerId,{x:e.clientX,y:e.clientY,esq:i?[+i.dataset.x,+i.dataset.y]:null});parte()});
capa.addEventListener('pointermove',e=>{const p=manos.get(e.pointerId);if(!p||!gesto)return;p.x=e.clientX;p.y=e.clientY;const P=[...manos.values()],q=[...gesto.r0];
  if(gesto.q==='dos'){const k=Math.hypot(P[0].x-P[1].x,P[0].y-P[1].y)/gesto.d,dx=((P[0].x+P[1].x)/2-gesto.x)/J.W,dy=((P[0].y+P[1].y)/2-gesto.y)/J.H,cx=(q[0]+q[2])/2+dx,cy=(q[1]+q[3])/2+dy,w=(q[2]-q[0])*k/2,h=(q[3]-q[1])*k/2;r=cabe([cx-w,cy-h,cx+w,cy+h])}
  else{const dx=(p.x-gesto.x)/J.W,dy=(p.y-gesto.y)/J.H;if(gesto.q==='mueve')r=cabe([q[0]+dx,q[1]+dy,q[2]+dx,q[3]+dy]);
    else{const[i,j]=gesto.q;if(i)q[2]=lim(q[2]+dx,q[0]+MIN/J.W,1-lado());else q[0]=lim(q[0]+dx,lado(),q[2]-MIN/J.W);if(j)q[3]=lim(q[3]+dy,q[1]+MIN/J.H,suelo());else q[1]=lim(q[1]+dy,techo(),q[3]-MIN/J.H);r=q}}
  J.pide()});
for(const n of['pointerup','pointercancel','lostpointercapture'])capa.addEventListener(n,e=>{if(manos.delete(e.pointerId))parte()});
mar.addEventListener('keydown',e=>{const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key],z={'+':1,'=':1,'-':-1}[e.key];if(!d&&!z)return;e.preventDefault();toca();const[x0,y0,x1,y1]=r,s=.03;
  if(z)r=cabe([x0-s*z,y0-s*z,x1+s*z,y1+s*z]);else if(e.shiftKey)r=cabe([x0-d[0]*s/2,y0+d[1]*s/2,x1+d[0]*s/2,y1-d[1]*s/2]);else r=cabe([x0+d[0]*s,y0+d[1]*s,x1+d[0]*s,y1+d[1]*s])});

/* ---- entrar, colgar, volver ---- */
const pon=(q,b)=>{q.hidden=!b};
J.marco=()=>{pon(pared,false);pon(capa,true);document.body.classList.add('fijo');tocado=false;t0=0;const U=muestras();M=U;r=[...U[0]];a=calma?[...r]:cabe([0,0,1,1]);coloca();J.parte('marco',lee,fotos.length?'Otra vez. Las cosas siguen donde estaban.':'Ahora no se mueve nada. Te mueves tú.');mar.focus({preventScroll:true})};
const mesa=()=>{pon(capa,false);pon(pared,false);fotos=[];sitio.replaceChildren();document.body.classList.remove('fijo');J.parte('mesa',null,'Ahora te toca. Arrastra el limón.');limon.asa.focus({preventScroll:true})};
$('#colgar').addEventListener('click',()=>{tocado=true;const z=lee(),c=J.m.recorta(a,1000);J.cuelga(c,CARTELA[z]+(fotos.length?'':'. Óleo sobre pantalla'));
  const sigue=['Llenar la mesa',()=>{descuelga();J.vacio()}],otro=['Recortar otro',()=>{const q=[...a];J.marco();tocado=true;r=q;a=[...q]}];
  J.pared(['Ya es un cuadro.','La misma mesa. Otro cuadro.','Tres cuadros, y no has movido ni el limón.'][fotos.length-1],fotos.length<3?[otro,sigue]:[sigue,['Volver a la mesa',mesa]])});
$('#deja-marco').addEventListener('click',mesa);
/* la pared, para esta parte y para las siguientes: lo que se dice y sus botones [texto, qué hace], o [texto, adónde lleva] */
const descuelga=()=>{fotos=[];sitio.replaceChildren();pon(pared,false);pon(capa,false)};
J.cuelga=(c,t)=>{const f=document.createElement('figure'),p=document.createElement('figcaption');c.setAttribute('role','img');c.setAttribute('aria-label',t);p.textContent=t;f.append(c,p);fotos.push(f);sitio.append(f)};
J.descuelga=descuelga;J.mesa=mesa;
J.pared=(t,B)=>{pon(capa,false);pon(pared,true);document.body.classList.add('fijo');const p=pared.querySelector('.pie');p.replaceChildren(...B.map(([s,f],i)=>{const b=document.createElement(f.call?'button':'a');b.className=i?'b otro':'b';b.textContent=s;if(f.call)b.addEventListener('click',f);else b.href=f;return b}));J.parte('pared',()=>'',t);reparte();p.firstChild.focus({preventScroll:true})};
/* todos con la misma cantidad de pintura, tan grandes como quepan */
function reparte(){if(pared.hidden)return;sitio.style.paddingTop=cab.offsetHeight-8+'px';const W=sitio.clientWidth-2*parseFloat(getComputedStyle(sitio).paddingLeft);
  for(let A=Math.min(560,J.H*.62);A>=96;A*=.94){for(const f of fotos){const c=f.firstChild,q=c.width/c.height;c.style.width=Math.min(W,A*Math.sqrt(q))+'px'}if(pared.scrollHeight<=pared.clientHeight+1)break}}
new ResizeObserver(()=>{if(!capa.hidden){r=cabe(r);M=muestras();coloca();J.pide()}reparte()}).observe(pared.parentElement);
/* el botón de compartir llega ocupando toda la altura y luego encoge: entonces se vuelven a medir */
new ResizeObserver(reparte).observe(sitio);document.fonts?.ready.then(reparte);
window.pruebaMarco=q=>{if(q){tocado=true;r=cabe(q);a=[...r];J.habla();J.pide()}return{a,zona,L:caja(puntosL()),Q:caja(puntosJ())}};
}
