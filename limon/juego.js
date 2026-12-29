/* Mover el limón, la jarra y la llama, y decir en una frase lo que cambia. */
{
const $=s=>document.querySelector(s),calma=matchMedia('(prefers-reduced-motion:reduce)').matches,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const cv=$('#cuadro'),asaF=$('#asa-luz'),voz=$('#voz'),pista=$('#pista'),entra=$('#entra'),{LA,RA,K}=Mesa;
let m,W=1,H=1,pid=0,ant=0,T=0,tocado=false,movidos=0,luzTocada=false,jarraMovida=0,girada=false,empezado=false,hasta=0,etapa='mesa',lector=null;
/* las cosas: dónde están (x,z), a qué velocidad van y a dónde las lleva la mano.
   k y c: la goma que las une al dedo; f y g: lo que frena la madera */
const cosa=o=>({pos:[0,1.35],vel:[0,0],meta:null,hay:true,fuera:false,...o});
const limon=cosa({n:'limon',asa:$('#asa-limon'),y:RA,ancho:LA,sube:54,za:.50,zb:()=>m.c.fz-.13,mx:0,k:620,c:44,f:1.9,g:.35});
const jarra=cosa({n:'jarra',asa:$('#asa-jarra'),y:.45*K,ancho:.52*K,sube:26,za:.68,zb:()=>m.c.fz-.40,mx:.04,k:260,c:30,f:7,g:2,hay:false,giro:-.35,giroA:-.35,inc:[0,0],vi:[0,0]});
let luz=[-.25,.34],quiere=[.24,.42],brasa=1,llamaMeta=1,encendida=0,aparta=0;
const pide=()=>{if(!pid&&!document.hidden)pid=requestAnimationFrame(paso)};
const en=(o,y=o.y)=>m.pant([o.pos[0],y,o.pos[1]]);
const xEn=(sx,z,y=RA)=>{const c=m.pant([0,y,z])[0],a=m.pant([1,y,z])[0]-c;return(sx-c)/a};
const topes=(o,z)=>[xEn(o.mx,z,o.y),xEn(1-o.mx,z,o.y)];

/* ---- reloj ---- */
/* si el aparato va justo, menos puntos en vez de menos fluidez */
let lento=0,cuadros=0;
const cuida=dt=>{cuadros++;if(cuadros<25)return;lento=lento*.94+dt*.06;if(lento>25&&m.escala>.55){m.escala*=.82;lento=14;cuadros=0;m.mide()}};
function avanza(o,h){if(!o.hay)return;const{pos,vel,meta}=o;
  if(meta){if(calma){o.pos=[...meta];o.vel=[0,0]}else for(const j of[0,1]){vel[j]+=((meta[j]-pos[j])*o.k-vel[j]*o.c)*h;pos[j]+=vel[j]*h}}
  else{const v=Math.hypot(...vel);if(v>0){const f=Math.max(0,v*Math.exp(-h*o.f)-h*o.g)/v;vel[0]*=f;vel[1]*=f}pos[0]+=vel[0]*h;pos[1]+=vel[1]*h}
  if(!meta)encaja(o)}
function encaja(o){const{pos,vel}=o;[topes(o,pos[1]),[o.za,o.zb()]].forEach(([p,q],j)=>{if(pos[j]<p){pos[j]=p;vel[j]=Math.abs(vel[j])*.32}if(pos[j]>q){pos[j]=q;vel[j]=-Math.abs(vel[j])*.32}})}
/* chocan: la jarra pesa; si va ella, empuja al limón; si va el limón, la rodea */
const radio=(ux,uz)=>{const a=Math.abs(ux*Math.cos(m.yaw)+uz*Math.sin(m.yaw));return RA+(LA*1.1-RA)*a*a};
const hueco=()=>{const dx=limon.pos[0]-jarra.pos[0],dz=limon.pos[1]-jarra.pos[1],d=Math.hypot(dx,dz)||1e-6,ux=dx/d,uz=dz/d;return{ux,uz,h:d-.495*K-radio(ux,uz)}};
function chocan(){if(!jarra.hay)return;const{ux,uz,h}=hueco();if(h>=0)return;const v=(limon.vel[0]-jarra.vel[0])*ux+(limon.vel[1]-jarra.vel[1])*uz;
  limon.pos[0]-=ux*h;limon.pos[1]-=uz*h;if(v<0){const r=limon.meta?1:1.35;limon.vel[0]-=ux*v*r;limon.vel[1]-=uz*v*r}
  /* si el limón ya no cabe, la que cede es la jarra */
  if(!limon.meta||jarra.meta){encaja(limon);const q=hueco();if(q.h<-1e-4){jarra.pos[0]+=q.ux*q.h;jarra.pos[1]+=q.uz*q.h;jarra.vel=[0,0]}}}
function paso(t){pid=0;const crudo=t-ant,dt=Math.min(40,crudo||16);ant=t;
  /* los maestros no esperan a la mesa, ni la necesitan */
  if(!m.listo){if(!Juego.tapada)return;T+=dt/1000;for(const f of Juego.antes)f(dt);nombra(dt);if(!calma||Juego.vivo)pide();return}
  T+=dt/1000;const s=dt/1000;
  if(crudo<100)cuida(crudo);
  /* mientras nadie toca, el limón se pasea solo */
  if(!tocado&&!calma){const k=T-2.6;if(k>0){const f=(k%15)/5,i=Math.floor(f),e=lim((f-i)*5/2.6,0,1),q=e*e*(3-2*e),z=[[.70,1.35],[.24,1.05],[.80,2.35]],A=z[i],B=z[(i+1)%3],zz=A[1]+(B[1]-A[1])*q;limon.meta=[xEn(A[0]+(B[0]-A[0])*q,zz),zz]}}
  const n=Math.max(1,Math.ceil(dt/8)),h=s/n;for(let i=0;i<n;i++){const a=[...limon.pos],v0=[...jarra.vel];avanza(jarra,h);avanza(limon,h);chocan();gira(limon.pos[0]-a[0],limon.pos[1]-a[1]);
    if(jarra.hay&&!calma)for(const j of[0,1]){/* la boca se queda atrás y cabecea */const q=jarra;q.vi[j]+=(-q.inc[j]*210-q.vi[j]*10-lim((q.vel[j]-v0[j])/h,-30,30)*.16)*h;q.inc[j]=lim(q.inc[j]+q.vi[j]*h,-.14,.14)}}
  if(jarra.hay){jarra.giro+=(jarra.giroA-jarra.giro)*(calma?1:1-Math.exp(-dt/150));if(jarra.fuera&&jarra.meta&&Math.hypot(jarra.meta[0]-jarra.pos[0],jarra.meta[1]-jarra.pos[1])<.03){jarra.fuera=false;jarra.meta=null}}
  /* la llama llega con un poco de retraso y tiembla */
  const k=calma?1:1-Math.exp(-dt/85);luz=luz.map((v,i)=>v+(quiere[i]-v)*k);encendida+=(1-encendida)*(calma?1:1-Math.exp(-dt/500));
  brasa+=(llamaMeta-brasa)*(calma?1:1-Math.exp(-dt/(llamaMeta?90:420)));
  m.L=donde(...luz,k);m.fuerza=4*encendida*(calma?1:1+.045*Math.sin(T*8.3)+.035*Math.sin(T*21+1)+.03*Math.sin(T*3.1));m.llama=brasa*encendida;m.t=calma?0:T;
  m.M=[limon.pos[0],RA,limon.pos[1]];m.hay=jarra.hay?1:0;m.J=[jarra.pos[0],0,jarra.pos[1]];m.yawJ=jarra.giro;m.inc=jarra.inc;for(const f of Juego.antes)f(dt);if(!Juego.tapada)m.dibuja();coloca();nombra(dt);
  if(!calma||limon.meta||jarra.meta||Math.abs(llamaMeta-brasa)>.01||Juego.vivo)pide()}
/* rueda sobre su eje largo; al empujarlo, el eje se va cruzando con el camino */
function gira(dx,dz){const d=Math.hypot(dx,dz);if(d<1e-7)return;const c=Math.cos(m.yaw),s=Math.sin(m.yaw);m.rueda+=(-s*dx+c*dz)/RA;const lado=Math.abs(dx)/d,a=.22+.82*lado;m.yaw+=(a-m.yaw)*(1-Math.exp(-d*.85))}
/* la llama vive en un plano sobre la mesa; si baja mucho, se acerca a quien mira en vez de hundirse.
   Si la jarra está en medio, pasa por delante de ella o por detrás, nunca por dentro */
function donde(x,y,k){const plano=z=>{let L=m.corta(x,y,2,z);if(L[1]<.62)L=m.corta(x,y,1,.62);L[2]=Math.min(L[2],4.2);return L};let L=plano(1.75),a=0;
  if(jarra.hay&&L[1]<1.62*K){const r=.86*K,dx=L[0]-jarra.pos[0],dz=L[2]-jarra.pos[1];if(Math.abs(dx)<r){const q=Math.sqrt(r*r-dx*dx);if(Math.abs(dz)<q)a=(dz>-.25?q:-q)-dz}}
  aparta+=(a-aparta)*k;if(Math.abs(aparta)>.004)L=plano(1.75+aparta);return L}

/* ---- manos ---- */
let agarra=null;
const cajaJ=()=>{const b=en(jarra,0),t=en(jarra,1.27*K),c=en(jarra),r=Math.abs(m.pant([jarra.pos[0]+.49*K,jarra.y,jarra.pos[1]])[0]-c[0])*W;return{x:c[0]*W,y:c[1]*H,t:t[1]*H,b:b[1]*H+r*.3,r,asa:Math.cos(jarra.giro)*r*1.45}};
const enLimon=(x,y,g)=>{const c=en(limon),d=m.pant([limon.pos[0]+LA,RA,limon.pos[1]]);return Math.hypot(x-c[0]*W,(y-c[1]*H)*1.15)<Math.abs(d[0]-c[0])*W+g};
const enJarra=(x,y,g)=>{if(!jarra.hay)return false;const j=cajaJ();return x>j.x+Math.min(-j.r,j.asa)-g&&x<j.x+Math.max(j.r,j.asa)+g&&y>j.t-g&&y<j.b+g};
const que=(x,y,g)=>{const l=enLimon(x,y,2),j=enJarra(x,y,2);if(l&&j)return limon.pos[1]>jarra.pos[1]?limon:jarra;if(j)return jarra;return enLimon(x,y,g)?limon:enJarra(x,y,g*.6)?jarra:null};
const empieza=()=>{if(!tocado){tocado=true;limon.meta=null;limon.vel=[0,0]}};
const lleva=()=>{const{o,x,y,ox,oy}=agarra,sx=(x+ox)/W,sy=(y+oy)/H;let p=m.corta(sx,Math.max(sy,.05),1,o.y);if(m.rayo(sx,sy)[1]>=-.02)p=[0,0,o.za];const z=lim(p[2],o.za,o.zb()),[a,b]=topes(o,z);o.meta=[lim(xEn(sx,z,o.y),a,b),z]};
const punto=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointerdown',e=>{if(!m.listo||agarra||e.button>0)return;const[x,y]=punto(e),dedo=e.pointerType==='touch',libre=etapa==='mesa',o=libre?que(x,y,dedo?26:10):null;empieza();if(!libre&&Juego.toca?.(x,y,dedo))return;try{cv.setPointerCapture(e.pointerId)}catch{}
  if(o){const c=en(o);o.fuera=false;agarra={id:e.pointerId,o,x,y,ox:c[0]*W-x,oy:c[1]*H-y,dedo,p0:[...o.pos],t:performance.now(),d:0}}
  else{agarra={id:e.pointerId,x,y,oy:dedo?-58:0};luzTocada=true;llamaMeta=1;habla();alumbra()}
  cv.classList.add('coge');pide()});
const alumbra=()=>{quiere=[lim(agarra.x/W,-.02,1.02),lim((agarra.y+agarra.oy)/H,.05,.80)]};
cv.addEventListener('pointermove',e=>{const[x,y]=punto(e);if(!agarra){if(e.pointerType==='mouse'&&m.listo)cv.classList.toggle('encima',!!(etapa==='mesa'?que(x,y,10):Juego.sobre?.(x,y)));return}if(e.pointerId!==agarra.id)return;
  const d=Math.hypot(x-agarra.x,y-agarra.y);agarra.x=x;agarra.y=y;
  if(!agarra.o)alumbra();else{agarra.d+=d;if(agarra.d<6)return;/* con el dedo, las cosas se van asomando por encima para que no las tape */const s=-agarra.o.sube;if(agarra.dedo&&agarra.oy>s)agarra.oy=Math.max(s,agarra.oy-d*.55);lleva()}pide()});
const suelta=e=>{if(!agarra||e.pointerId!==agarra.id)return;const{o,p0,d,t}=agarra;agarra=null;cv.classList.remove('coge');
  if(!o)llamaMeta=0;else{o.meta=null;if(o===jarra&&d<6&&performance.now()-t<450&&e.type==='pointerup')voltea();
    if(Math.hypot(o.pos[0]-p0[0],o.pos[1]-p0[1])>.12)contado(o);const v=Math.hypot(...o.vel);if(v>3.2)o.vel=o.vel.map(c=>c*3.2/v);if(calma)o.vel=[0,0]}
  avisa();pide()};
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,suelta);
/* la pregunta de la jarra se queda hasta que se toca algo */
const habla=()=>{hasta=calma?0:Math.min(hasta,T+.3)};
const contado=(o,n=1)=>{habla();movidos+=n;if(jarra.hay)jarraMovida+=n};
const voltea=()=>{girada=true;jarra.giroA+=Math.PI;avisa();pide()};
/* teclado: un asa por cosa y otra para la llama */
const FL={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
for(const o of[limon,jarra]){let r=0;o.asa.addEventListener('keydown',e=>{const d=FL[e.key];if(!m.listo)return;if(o===jarra&&(e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();voltea();return}if(!d)return;e.preventDefault();empieza();o.fuera=false;
  const b=o.meta||o.pos,z=lim(b[1]+d[1]*.16,o.za,o.zb()),[a,c]=topes(o,z);o.meta=[lim(b[0]+d[0]*.16,a,c),z];contado(o,.2);clearTimeout(r);r=setTimeout(()=>{o.meta=null;avisa();pide()},420);pide()})}
asaF.addEventListener('keydown',e=>{const d=FL[e.key];if(!d||!m.listo)return;e.preventDefault();empieza();luzTocada=true;llamaMeta=1;habla();quiere=[lim(quiere[0]+d[0]*.05,-.02,1.02),lim(quiere[1]+d[1]*.05,.05,.8)];avisa();pide()});
asaF.addEventListener('blur',()=>{llamaMeta=0;pide()});asaF.addEventListener('focus',()=>{llamaMeta=1;pide()});
function coloca(){const c=en(limon),d=m.pant([limon.pos[0]+LA,RA,limon.pos[1]]),w=Math.abs(d[0]-c[0])*W*2.2;limon.asa.style.cssText=`left:${c[0]*W}px;top:${c[1]*H}px;width:${w}px;height:${w*.8}px`;
  if(jarra.hay){const j=cajaJ();jarra.asa.style.cssText=`left:${j.x+j.asa*.2}px;top:${(j.t+j.b)/2}px;width:${j.r*2.9}px;height:${(j.b-j.t)*1.12}px`}
  const l=m.pant(m.L);asaF.style.cssText=`left:${l[0]*W}px;top:${l[1]*H}px`}

/* ---- entra la jarra, por el lado que deja libre el limón ---- */
entra.addEventListener('click',()=>{entra.hidden=true;if(jarra.hay){Juego.marco();return}const der=en(limon)[0]<.5,z=1.25;jarra.hay=true;jarra.asa.hidden=false;jarra.giro=jarra.giroA=der?-.35:Math.PI+.35;
  jarra.pos=[xEn(der?1.45:-.45,z),z];jarra.meta=[xEn(der?.70:.30,z),z];jarra.fuera=true;if(calma)jarra.pos=[...jarra.meta];
  cv.setAttribute('aria-label','Una mesa de madera a oscuras con un limón y una jarra de barro, pintados al óleo. Se iluminan con una llama.');
  zona='llega';hasta=calma?Infinity:T+3.4;di('¿Cuándo se hablan y cuándo se ignoran?');avisa();jarra.asa.focus({preventScroll:true});pide()});

/* ---- la frase ---- */
const FRASES={
  fuera:'Casi se ha ido. Y los ojos, detrás de él.',
  canto:'Un poco más y se cae.',
  lejos:'Lejos. El limón encoge y el cuarto crece.',
  cerca:'Cerca. Casi huele.',
  contra:'De espaldas a la luz, se vuelve silueta.',
  oscuro:'A oscuras. Ahora hay que buscarlo.',
  centro:'En el centro. Muy formal, como en la foto del carné.',
  borde:'Al borde. Todo ese vacío ahora también cuenta.',
  lado:'Un poco a un lado. Queda sitio para que pase algo.',
  /* los dos */
  escondido:'¿Y el limón? Detrás, haciéndose el interesante.',
  asoma:'El limón se asoma. De pronto hay un delante y un detrás.',
  delante:'El limón se planta delante. La jarra le hace de fondo.',
  sombra:'La jarra le quita la luz. Aquí ha pasado algo.',
  tocan:'Se tocan. Ya casi son una sola cosa.',
  casi:'A punto de tocarse. No hay hueco más pequeño ni que se mire más.',
  asa:'Se hablan. Ella, con el brazo en jarras.',
  hablan:'Se hablan, cada uno en su sitio.',
  marcha:'Uno se marcha. El otro se queda con toda la mesa.',
  ignoran:'Cada uno a lo suyo. En medio, un silencio.'};
let zona='',nueva='',espera=0;
function solo(){const c=en(limon),r=m.pant([limon.pos[0]+LA,RA,limon.pos[1]])[0]-c[0],x=c[0],z=limon.pos[1],fuera=Math.min(x,1-x)/r,L=m.L,d=Math.hypot(L[0]-limon.pos[0],L[1]-RA,L[2]-z);
  if(fuera<.62)return'fuera';if(z>limon.zb()-.09)return'canto';if(d>2.75)return'oscuro';if(L[2]<z-.45&&Math.abs(L[0]-limon.pos[0])<.75)return'contra';
  if(z<.68)return'lejos';if(Math.abs(x-.5)<.06)return'centro';if(z>2.35)return'cerca';if(fuera<1.7||Math.abs(x-.5)>.33)return'borde';return'lado'}
/* cuánto tapa la jarra la luz que va al limón: distancia de su eje al rayo, a la altura del cuerpo */
const tapada=()=>{const L=m.L,[x,z]=limon.pos,[a,b]=jarra.pos,dx=L[0]-x,dz=L[2]-z,q=dx*dx+dz*dz;if(q<.01)return false;const t=((a-x)*dx+(b-z)*dz)/q;if(t<0||t>1)return false;const y=RA+(L[1]-RA)*t;return y<1.2*K&&Math.hypot(x+dx*t-a,z+dz*t-b)<(y<.8*K?.40:.24)*K};
function juntos(){const l=en(limon),j=en(jarra),rl=Math.abs(m.pant([limon.pos[0]+LA,RA,limon.pos[1]])[0]-l[0]),rJ=Math.abs(m.pant([jarra.pos[0]+.49*K,jarra.y,jarra.pos[1]])[0]-j[0]),dx=l[0]-j[0],a=Math.abs(dx),h=hueco().h,atras=limon.pos[1]<jarra.pos[1];
  if(atras&&a<rJ-rl*.45)return'escondido';if(atras&&a<rJ+rl*.62)return'asoma';if(tapada())return'sombra';
  if(!atras&&a<rJ*.9)return'delante';if(h<.035)return'tocan';if(h<.24)return'casi';
  if(Math.min(l[0],1-l[0])<rl*.62||Math.min(j[0],1-j[0])<rJ*.62)return'marcha';if(h>(m.m==='alta'?1.05:1.9))return'ignoran';
  return Math.cos(jarra.giro)*Math.sign(dx)>.5?'asa':'hablan'}
function nombra(dt){if(!tocado||T<hasta)return;const z=lector?lector():jarra.hay?juntos():solo();if(!z)return;if(z!==nueva){nueva=z;espera=0}espera+=dt;const quieto=Math.hypot(...limon.vel)+Math.hypot(...jarra.vel)<.5;if((espera>(quieto?160:420)||calma)&&z!==zona){zona=z;di(FRASES[z]||Juego.frases[z])}}
function di(t){if(voz.textContent===t)return;voz.classList.remove('entra');void voz.offsetWidth;voz.textContent=t;voz.classList.add('entra')}
/* abajo, una sola cosa cada vez: la luz, la jarra, que la jarra se gira */
function avisa(){let t='';if(etapa!=='mesa');else if(!jarra.hay){if(movidos>=4||luzTocada&&movidos>=1)entra.hidden=false;else if(movidos>=2)t='Toca la pared y mueve también la luz.'}else if(jarraMovida>=5||girada&&jarraMovida>=3){entra.textContent='Traer un marco';entra.hidden=false}else if(!girada&&jarraMovida>=2)t='Toca la jarra y se da la vuelta.';
  if(t)pista.textContent=t;pista.classList.toggle('sale',!!t)}

/* lo que usan las partes siguientes (marco.js) */
window.Cuenta?.en('mesa');
window.Juego={antes:[],toca:null,xEn,avisar:avisa,limon,jarra,en,di,pide,calma,frases:{},vivo:false,get m(){return m},get W(){return W},get H(){return H},
  /* f: la función que nombra lo que se ve; sin ella, las cosas vuelven a moverse */
  parte(n,f,t){etapa=n;window.Cuenta?.en(n);Juego.tapada=n==='pared'||n==='maestros';lector=f||null;/* en la mesa recién puesta, el limón se pasea hasta que alguien lo toca */tocado=n!=='mesa'||movidos>0||jarra.hay;zona=n;nueva='';espera=0;hasta=calma?Infinity:T+3;for(const o of[limon,jarra]){o.meta=null;o.vel=[0,0];o.asa.hidden=n!=='mesa'}asaF.hidden=n!=='mesa';cv.classList.remove('encima');entra.hidden=true;if(n==='mesa')t=!m.listo&&Juego.falla||(tocado?'':t);if(t)di(t);if(n==='mesa')hasta=0;avisa();pide()},
  habla};
/* ---- empezar ---- */
m=new Mesa(cv,()=>{W=cv.clientWidth;H=cv.clientHeight;if(!empezado){empezado=true;limon.pos=[xEn(.70,1.35),1.35];if(calma)luz=[...quiere];setTimeout(()=>{if(!luzTocada){llamaMeta=0;pide()}},calma?0:3200);document.body.classList.add('lista');Juego.salta?.()}
  else for(const o of[limon,jarra])if(o.hay&&!o.fuera){const[a,b]=topes(o,o.pos[1]);o.pos[0]=lim(o.pos[0],a,b)}pide()});
m.falla=()=>{Juego.falla='No he podido traer la pintura. Prueba a recargar la página.';if(etapa==='mesa')di(Juego.falla)};
if(!m.gl)di(Juego.falla='Este navegador no puede encender la luz de esta mesa (necesita WebGL 2).');
document.addEventListener('visibilitychange',()=>{ant=performance.now();pide()});
window.prueba=(a,b,l)=>(l&&habla(),a&&(limon.pos=[xEn(a[0],a[1]),a[1]]),b&&(jarra.pos=[xEn(b[0],b[1],jarra.y),b[1]]),l&&(quiere=l,luz=[...l]),{limon:limon.pos,jarra:jarra.pos,zona,hueco:hueco().h,escala:m.escala,pl:en(limon),pj:en(jarra),L:m.L});
}
