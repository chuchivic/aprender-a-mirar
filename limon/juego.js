/* Mover el limón y la llama, y decir en una frase lo que cambia. */
{
const $=s=>document.querySelector(s),calma=matchMedia('(prefers-reduced-motion:reduce)').matches,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const cv=$('#cuadro'),asaL=$('#asa-limon'),asaF=$('#asa-luz'),voz=$('#voz'),{LA,RA}=Mesa;
let m,W=1,H=1,ve=true,pid=0,ant=0,T=0,tocado=false,movidos=0,luzTocada=false;
/* el limón: dónde está (x,z), a qué velocidad y a dónde lo lleva la mano */
let pos=[.75,1.35],vel=[0,0],meta=null;
let luz=[-.25,.34],quiere=[.24,.42],brasa=1,llamaMeta=1,encendida=0,ultLuz=0;
const pide=()=>{if(!pid&&ve&&!document.hidden)pid=requestAnimationFrame(paso)};
const xEn=(sx,z)=>{const c=m.pant([0,RA,z])[0],a=m.pant([1,RA,z])[0]-c;return(sx-c)/a};
const topes=z=>[xEn(.0,z),xEn(1,z)],ZA=.50,ZB=()=>m.c.fz-.13;

/* ---- reloj ---- */
/* si el aparato va justo, menos puntos en vez de menos fluidez */
let lento=0,cuadros=0;
const cuida=dt=>{cuadros++;if(cuadros<25)return;lento=lento*.94+dt*.06;if(lento>25&&m.escala>.55){m.escala*=.82;lento=14;cuadros=0;m.mide()}};
function paso(t){pid=0;const crudo=t-ant,dt=Math.min(40,crudo||16);ant=t;if(!m.listo)return;T+=dt/1000;const s=dt/1000,mov=meta||Math.hypot(...vel)>.004||pid;
  if(crudo<100)cuida(crudo);
  /* mientras nadie toca, el limón se pasea solo */
  if(!tocado&&!calma){const k=T-2.6;if(k>0){const f=(k%15)/5,i=Math.floor(f),e=lim((f-i)*5/2.6,0,1),q=e*e*(3-2*e),z=[[.70,1.35],[.24,1.05],[.80,2.35]],A=z[i],B=z[(i+1)%3];const zz=A[1]+(B[1]-A[1])*q;meta=[xEn(A[0]+(B[0]-A[0])*q,zz),zz]}}
  const n=Math.max(1,Math.ceil(dt/8)),h=s/n;for(let i=0;i<n;i++){const a=[...pos];
    if(meta){if(calma){pos=[...meta];vel=[0,0]}else for(const j of[0,1]){vel[j]+=((meta[j]-pos[j])*620-vel[j]*44)*h;pos[j]+=vel[j]*h}}
    else{const v=Math.hypot(...vel);if(v>0){const f=Math.max(0,v*Math.exp(-h*1.9)-h*.35)/v;vel=vel.map(c=>c*f)}pos=pos.map((c,j)=>c+vel[j]*h);
      const[x0,x1]=topes(pos[1]);[[x0,x1],[ZA,ZB()]].forEach(([p,q],j)=>{if(pos[j]<p){pos[j]=p;vel[j]=Math.abs(vel[j])*.32}if(pos[j]>q){pos[j]=q;vel[j]=-Math.abs(vel[j])*.32}})}
    gira(pos[0]-a[0],pos[1]-a[1])}
  /* la llama llega con un poco de retraso y tiembla */
  const k=calma?1:1-Math.exp(-dt/85);luz=luz.map((v,i)=>v+(quiere[i]-v)*k);encendida+=(1-encendida)*(calma?1:1-Math.exp(-dt/500));
  brasa+=(llamaMeta-brasa)*(calma?1:1-Math.exp(-dt/(llamaMeta?90:420)));
  m.L=donde(...luz);m.fuerza=4*encendida*(calma?1:1+.045*Math.sin(T*8.3)+.035*Math.sin(T*21+1)+.03*Math.sin(T*3.1));m.llama=brasa*encendida;m.t=calma?0:T;
  m.M=[pos[0],RA,pos[1]];m.dibuja();coloca();nombra(dt);
  if(!calma||meta||Math.abs(llamaMeta-brasa)>.01)pide()}
/* rueda sobre su eje largo; al empujarlo, el eje se va cruzando con el camino */
function gira(dx,dz){const d=Math.hypot(dx,dz);if(d<1e-7)return;const c=Math.cos(m.yaw),s=Math.sin(m.yaw);m.rueda+=(-s*dx+c*dz)/RA;const lado=Math.abs(dx)/d,a=.22+.82*lado;m.yaw+=(a-m.yaw)*(1-Math.exp(-d*.85))}
/* la llama vive en un plano sobre la mesa; si baja mucho, se acerca a quien mira en vez de hundirse */
function donde(x,y){let L=m.corta(x,y,2,1.75);if(L[1]<.62)L=m.corta(x,y,1,.62);L[2]=Math.min(L[2],4.2);return L}

/* ---- manos ---- */
let agarra=null;
const enLimon=(x,y,margen)=>{const c=m.pant([pos[0],RA,pos[1]]),d=m.pant([pos[0]+LA,RA,pos[1]]),r=Math.abs(d[0]-c[0])*W+margen;return Math.hypot(x-c[0]*W,(y-c[1]*H)*1.15)<r?c:null};
const empieza=()=>{if(!tocado){tocado=true;meta=null;vel=[0,0];document.body.classList.add('ya')}};
const lleva=()=>{const{x,y,ox,oy}=agarra,sx=(x+ox)/W,sy=(y+oy)/H;let p=m.corta(sx,Math.max(sy,.05),1,RA);if(m.rayo(sx,sy)[1]>=-.02)p=[pos[0],0,ZA];const z=lim(p[2],ZA,ZB()),[a,b]=topes(z);meta=[lim(xEn(sx,z),a,b),z]};
const punto=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointerdown',e=>{if(!m.listo||agarra||e.button>0)return;const[x,y]=punto(e),dedo=e.pointerType==='touch';
  const c=enLimon(x,y,dedo?26:10);empieza();try{cv.setPointerCapture(e.pointerId)}catch{}
  if(c){agarra={id:e.pointerId,q:'limon',x,y,ox:c[0]*W-x,oy:c[1]*H-y,dedo,x0:pos[0],z0:pos[1]};lleva()}
  else{agarra={id:e.pointerId,q:'luz',x,y,oy:dedo?-58:0};luzTocada=true;llamaMeta=1;alumbra()}
  cv.classList.add('coge');pide()});
const alumbra=()=>{quiere=[lim(agarra.x/W,-.02,1.02),lim((agarra.y+agarra.oy)/H,.05,.80)]};
cv.addEventListener('pointermove',e=>{const[x,y]=punto(e);if(!agarra){if(e.pointerType==='mouse'&&m.listo)cv.classList.toggle('encima',!!enLimon(x,y,10));return}if(e.pointerId!==agarra.id)return;
  const d=Math.hypot(x-agarra.x,y-agarra.y);agarra.x=x;agarra.y=y;
  if(agarra.q==='luz')alumbra();else{/* con el dedo, el limón se va asomando por encima para que no lo tape */if(agarra.dedo&&agarra.oy>-54)agarra.oy=Math.max(-54,agarra.oy-d*.55);lleva()}pide()});
const suelta=e=>{if(!agarra||e.pointerId!==agarra.id)return;if(agarra.q==='limon'){if(Math.hypot(pos[0]-agarra.x0,pos[1]-agarra.z0)>.12)movidos++;meta=null;const v=Math.hypot(...vel);if(v>3.2)vel=vel.map(c=>c*3.2/v);if(calma)vel=[0,0]}else llamaMeta=0;agarra=null;cv.classList.remove('coge');avisa();pide()};
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,suelta);
/* teclado: dos asas, el limón y la llama */
const FL={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
let tecla=0;
asaL.addEventListener('keydown',e=>{const d=FL[e.key];if(!d||!m.listo)return;e.preventDefault();empieza();const b=meta||pos,z=lim(b[1]+d[1]*.16,ZA,ZB()),[a,c]=topes(z);meta=[lim(b[0]+d[0]*.16,a,c),z];movidos+=.2;clearTimeout(tecla);tecla=setTimeout(()=>{meta=null;avisa();pide()},420);pide()});
asaF.addEventListener('keydown',e=>{const d=FL[e.key];if(!d||!m.listo)return;e.preventDefault();empieza();luzTocada=true;llamaMeta=1;quiere=[lim(quiere[0]+d[0]*.05,-.02,1.02),lim(quiere[1]+d[1]*.05,.05,.8)];pide()});
asaF.addEventListener('blur',()=>{llamaMeta=0;pide()});asaF.addEventListener('focus',()=>{llamaMeta=1;pide()});
function coloca(){const c=m.pant(m.M),d=m.pant([m.M[0]+LA,RA,m.M[2]]),w=Math.abs(d[0]-c[0])*W*2.2;asaL.style.cssText=`left:${c[0]*W}px;top:${c[1]*H}px;width:${w}px;height:${w*.8}px`;const l=m.pant(m.L);asaF.style.cssText=`left:${l[0]*W}px;top:${l[1]*H}px`}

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
  lado:'Un poco a un lado. Queda sitio para que pase algo.'};
let zona='',nueva='',espera=0;
function lee(){const c=m.pant(m.M),r=(m.pant([m.M[0]+LA,RA,m.M[2]])[0]-c[0]),x=c[0],z=pos[1],fuera=Math.min(x,1-x)/r,L=m.L,d=Math.hypot(L[0]-pos[0],L[1]-RA,L[2]-z);
  if(fuera<.62)return'fuera';if(z>ZB()-.09)return'canto';if(d>2.75)return'oscuro';if(L[2]<z-.45&&Math.abs(L[0]-pos[0])<.75)return'contra';
  if(z<.68)return'lejos';if(Math.abs(x-.5)<.06)return'centro';if(z>2.35)return'cerca';if(fuera<1.7||Math.abs(x-.5)>.33)return'borde';return'lado'}
function nombra(dt){if(!tocado)return;const z=lee();if(z!==nueva){nueva=z;espera=0}espera+=dt;const quieto=Math.hypot(...vel)<.5;if((espera>(quieto?160:420)||calma)&&z!==zona){zona=z;di(FRASES[z])}}
function di(t){if(voz.textContent===t)return;voz.classList.remove('entra');void voz.offsetWidth;voz.textContent=t;voz.classList.add('entra')}
/* después de mover el limón un par de veces, la segunda cosa que se puede hacer */
const pista=$('#pista');function avisa(){if(luzTocada)pista.classList.remove('sale');else if(movidos>=2)pista.classList.add('sale')}

/* ---- empezar ---- */
m=new Mesa(cv,()=>{W=cv.clientWidth;H=cv.clientHeight;if(!juego.ya){juego.ya=true;pos=[xEn(.70,1.35),1.35];if(calma){luz=[...quiere]}setTimeout(()=>{if(!luzTocada){llamaMeta=0;pide()}},calma?0:3200);document.body.classList.add('lista')}else{const[a,b]=topes(pos[1]);pos[0]=lim(pos[0],a,b)}pide()});
const juego={};m.falla=()=>{di('No he podido traer la pintura. Prueba a recargar la página.')};
if(!m.gl)di('Este navegador no puede encender la luz de este cuadro (necesita WebGL 2).');
document.addEventListener('visibilitychange',()=>{ant=performance.now();pide()});
window.prueba=()=>({pos:[...pos],zona,escala:m.escala,lento,pant:m.pant(m.M)});
}
