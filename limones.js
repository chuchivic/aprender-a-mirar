/* Tu limón: una hoja donde dibujar, y los trazos guardados con su tiempo para volver a verlos.
   Puntos [x, y, grosor, ms], con x e y en anchos de hoja. Todo se queda en localStorage. */
window.Limones=(()=>{
const K='mi-limon',ALTO=.8;/* la hoja es de 5 por 4 */
const azar=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let d={};try{d=JSON.parse(localStorage.getItem(K))||{}}catch{}
const guarda=()=>{try{localStorage.setItem(K,JSON.stringify(d))}catch{}};
/* carboncillo: granos sueltos alrededor de la línea */
const tramo=(g,w,a,b,r)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])*w,n=Math.max(1,Math.ceil(L/1.1)),e=w/500;for(let i=0;i<n;i++){const t=i/n,x=(a[0]+(b[0]-a[0])*t)*w,y=(a[1]+(b[1]-a[1])*t)*w,R=(a[2]+(b[2]-a[2])*t)*5.4*Math.max(e,.42);
 for(let k=0;k<8;k++){const q=r()*6.283,m=Math.pow(r(),.62)*R,z=(.5+r()*.75)*Math.max(.8,e);g.globalAlpha=.3+r()*.55;g.fillRect(x+Math.cos(q)*m-z/2,y+Math.sin(q)*m-z/2,z,z)}}g.globalAlpha=1};
const prepara=c=>{const w=c.clientWidth,h=c.clientHeight,k=Math.min(2,devicePixelRatio||1);c.width=w*k;c.height=h*k;const g=c.getContext('2d');g.setTransform(k,0,0,k,0,0);g.fillStyle='#2a211c';return[g,w]};
const pinta=(c,S)=>{const[g,w]=prepara(c);if(w)S.forEach((s,i)=>{const r=azar(i+1);if(s.length===1)tramo(g,w,s[0],s[0],r);for(let j=1;j<s.length;j++)tramo(g,w,s[j-1],s[j],r)})};
/* vuelve a dibujarlo; las pausas largas se acortan y nunca dura más de nueve segundos */
const repite=(c,S)=>{const[g,w]=prepara(c);let t=0,ant=0;const P=[];S.forEach((s,i)=>{const r=azar(i+1);s.forEach((p,j)=>{t+=Math.min(p[3]-ant,j?200:450);ant=p[3];P.push([t,s[Math.max(0,j-1)],p,r,!!j||s.length===1])})});
 const f=Math.max(1,t/9000);let n=0,t0=0,vivo=true;const paso=a=>{if(!vivo)return;t0||=a;while(n<P.length&&P[n][0]<=(a-t0)*f){const q=P[n++];if(q[4])tramo(g,w,q[1],q[2],q[3])}if(n<P.length)requestAnimationFrame(paso)};
 requestAnimationFrame(paso);return()=>{vivo=false}};
/* la hoja viva: dedo, ratón, lápiz, y flechas con espacio */
const hoja=(c,alCambiar)=>{let S=[],s=null,id=null,t0=0,r=null,g,w,cur=[.5,.4],baja=false,tec=false;
 const ajusta=()=>{pinta(c,S);g=c.getContext('2d');w=c.clientWidth};
 const pon=(x,y,p)=>{const t=Math.round(performance.now()-t0),a=s.at(-1);let q;if(p!=null)q=.35+p*1.1;else{const v=a?Math.hypot(x-a[0],y-a[1])/Math.max(4,t-a[3])*1000:1;q=(a?a[2]:.8)*.75+.25*Math.max(.5,Math.min(1.15,1.2-v*.32))}
  const n=[+x.toFixed(4),+y.toFixed(4),+q.toFixed(2),t];s.push(n);tramo(g,w,a||n,n,r)};
 const abre=(x,y,p)=>{if(!S.length)t0=performance.now();else if(!t0)t0=performance.now()-S.at(-1).at(-1)[3];s=[];S.push(s);r=azar(S.length);pon(x,y,p);alCambiar(S)};
 const xy=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.width,e.pointerType==='pen'&&e.pressure?e.pressure:null]};
 const dentro=([x,y])=>x>=0&&x<=1&&y>=0&&y<=ALTO;
 c.addEventListener('pointerdown',e=>{if(id!=null||e.button)return;e.preventDefault();c.focus({preventScroll:true});id=e.pointerId;try{c.setPointerCapture(id)}catch{}baja=false;c.parentNode.classList.remove('teclas');abre(...xy(e))});
 c.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const l=e.getCoalescedEvents?.()||[];for(const v of l.length?l:[e]){const q=xy(v);if(!dentro(q))s=null;else if(s)pon(...q);else abre(...q)}});
 for(const n of['pointerup','pointercancel'])c.addEventListener(n,e=>{if(e.pointerId===id){id=null;s=null;alCambiar(S)}});
 const F={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},punta=()=>{const e=c.parentNode;e.classList.add('teclas');e.style.setProperty('--cx',cur[0]*100+'%');e.style.setProperty('--cy',cur[1]/ALTO*100+'%');e.classList.toggle('baja',baja)};
 c.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();if(e.repeat)return;baja=!baja;if(baja)abre(...cur,null);else s=null;punta()}else if(F[e.key]){e.preventDefault();cur=[Math.max(0,Math.min(1,cur[0]+F[e.key][0]*.014)),Math.max(0,Math.min(ALTO,cur[1]+F[e.key][1]*.014))];if(baja&&s)pon(...cur,null);punta()}});
 c.addEventListener('blur',()=>{if(baja){baja=false;s=null;punta()}});
 const ro=new ResizeObserver(ajusta);ro.observe(c);
 return{get S(){return S},deshaz(){S.pop();s=null;ajusta();alCambiar(S)},vacia(){S=[];s=null;t0=0;ajusta();alCambiar(S)}}};
const fecha=t=>new Date(t).toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'});
return{hoja,pinta,repite,fecha,get primero(){return d.primero},get ultimo(){return d.ultimo},pon(n,S){d[n]={S,t:Date.now()};guarda()},salta(){d.salta=1;guarda()},get salta_(){return d.salta},borra(){d={};try{localStorage.removeItem(K)}catch{}}}
})();
