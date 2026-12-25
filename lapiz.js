/* Lápices, tintas y pinceles sobre papel. Lo usan Trazo y Sin línea: deja el objeto Lapiz.
   new Lapiz.Hoja(canvas,{u:'sanguina',demo,abre,cierra,mueve,mide,debajo,guarda}) hace de un lienzo una hoja en la que se dibuja con el material u. */
const Lapiz=(()=>{
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),mez=(a,b,t)=>a+(b-a)*t;
const azar=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* grano del papel */
const N=256,grano=(()=>{const r=azar(7),a=Float32Array.from({length:N*N},r),b=new Float32Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)s+=a[((y+j+N)%N)*N+(x+i+N)%N];b[y*N+x]=lim((s/9-.5)*2.6+.5,0,1)}return b})();
const gr=(x,y)=>grano[((y*1.3|0)&255)*N+((x*1.3|0)&255)];

/* materiales. k: t tiza, l línea de tinta, p pincel. w ancho, pw cuánto pesa la presión, n granos, a opacidad, g cuánto papel cubre */
const TIPO={
  plata:{k:'t',c:'#6d574b',w:.45,pw:.15,n:4,a:.42,g:.75,s:.7},
  sanguina:{k:'t',c:'#a03f22',w:1,pw:2.1,n:10,a:.34,g:.48,s:.95},
  negra:{k:'t',c:'#2a211d',w:1,pw:2.4,n:11,a:.38,g:.44,s:.95},
  blanca:{k:'t',c:'#fffaf0',w:1.2,pw:2.6,n:13,a:.55,g:.5,s:1},
  humo:{k:'t',c:'#38312d',w:1.6,pw:4.6,n:12,a:.16,g:.5,s:1,humo:1},
  grafito:{k:'t',c:'#46423f',w:.55,pw:1.1,n:7,a:.36,g:.5,s:.75},
  conte:{k:'t',c:'#17120f',w:2.6,pw:5.6,n:34,a:.42,g:.3,s:1},
  pluma:{k:'l',c:'#3d2313',w:.5,pw:1.5},gouache:{k:'l',c:'#fff9ec',w:.9,pw:1.2},cana:{k:'l',c:'#4a3018',w:1.5,pw:1.1,seco:1},
  aguada:{k:'p',c:'#5a3a20'},clara:{k:'p',c:'#fff9ec'}};
const PASO={t:1.1,l:.7,p:2};
function pincelada(c,s){
  const T=TIPO[s.u],r=azar(s.s);let q=null,m=null,pq=0,d=0,resto=0,ang=null;
  const pelos=T.k==='p'&&Array.from({length:38},()=>({o:r()+r()-1,k:r(),x:null,y:0}));
  const punto=(x,y,p,a)=>{c.fillStyle=c.strokeStyle=T.c;
    if(T.k==='t'){const P=Math.min(p,1),w=T.w+T.pw*P;
      if(T.humo&&d%9<1.1){c.globalAlpha=.035;for(const R of[w*2.1,w*3.2]){c.beginPath();c.arc(x+r()*3-1.5,y+r()*3-1.5,R,0,6.3);c.fill()}}
      c.globalAlpha=T.a*(.6+.6*P);const n=T.n*(T.pw>1?.5+P*.7:1),z=T.s;
      for(let i=0;i<n;i++){const u=r()*6.283,v=Math.sqrt(r())*w,X=x+Math.cos(u)*v,Y=y+Math.sin(u)*v;if(gr(X,Y)<T.g+.36*P)c.fillRect(X-z/2,Y-z/2,z,z)}}
    else if(T.k==='l'){const carga=T.seco?1-(d%150)/150:1,w=(p<=1?T.w+T.pw*p*p:T.w+T.pw+2.3*(p-1))*(T.seco?.72+.4*carga:1);
      c.globalAlpha=T.seco?.45+.55*carga:.93;c.beginPath();c.arc(x,y,w,0,6.3);c.fill()}
    else{const P=Math.min(p,1),w=20*(.25+.75*P),carga=Math.max(0,1-d/560),nx=-Math.sin(a),ny=Math.cos(a);
      if(d%4<2){c.globalAlpha=.05+.045*carga;c.beginPath();c.arc(x,y,w*1.1,0,6.3);c.fill()}
      c.globalAlpha=.3;c.lineWidth=2.1;c.lineCap='round';c.beginPath();
      for(const h of pelos){const X=x+nx*h.o*w,Y=y+ny*h.o*w,seco=(1-carga)*.85+(1-P)*.2;if(h.x!=null&&h.k*.62+gr(X,Y)*.5>seco){c.moveTo(h.x,h.y);c.lineTo(X,Y)}h.x=X;h.y=Y}
      c.stroke()}
    c.globalAlpha=1};
  const tramo=(A,C,B,p0,p1)=>{const L=Math.hypot(C[0]-A[0],C[1]-A[1])+Math.hypot(B[0]-C[0],B[1]-C[1]);if(!L)return;
    const e=PASO[T.k];let l=e-resto;for(;l<=L;l+=e){const t=l/L,u=1-t,x=u*u*A[0]+2*u*t*C[0]+t*t*B[0],y=u*u*A[1]+2*u*t*C[1]+t*t*B[1];
      const b=Math.atan2(u*(C[1]-A[1])+t*(B[1]-C[1]),u*(C[0]-A[0])+t*(B[0]-C[0]));
      if(ang==null)ang=b;else{let k=b-ang;k=Math.atan2(Math.sin(k),Math.cos(k));ang+=k*.25}
      d+=e;punto(x,y,mez(p0,p1,t),ang)}
    resto=L-(l-e)};
  return{pon(x,y,p){
    if(!q){q=m=[x,y];pq=p;punto(x,y,p,0);return}
    const n=[mez(q[0],x,.6),mez(q[1],y,.6)];
    if(Math.hypot(n[0]-q[0],n[1]-q[1])<.3){if(p>1)punto(q[0],q[1],p,0);pq=p;return}
    const k=[(q[0]+n[0])/2,(q[1]+n[1])/2];tramo(m,q,k,pq,p);m=k;q=n;pq=p},
  fin(x,y){if(q)tramo(m,q,[x,y],pq,pq*.7)}}
}
function pinta(c,s,k){if(s.salta){const b0=[];let t=[];for(const p of s.p){if(p[4]){b0.push(t);t=[]}t.push(p)}b0.push(t);b0.forEach((p,i)=>pinta(c,{...s,salta:0,s:s.s+i,p},k));return}
  const b=pincelada(c,s);c.save();c.scale(k,k);for(const p of s.p)b.pon(p[0],p[1],p[2]);const u=s.p.at(-1);b.fin(u[0],u[1]);c.restore()}

/* quien quiera oír el roce de la mano pone aquí su función (velocidad, material) */
const L={roce:()=>{}};

/* una hoja en la que se dibuja. o.des: el botón de deshacer · o.fijo: aquí no se vuelve atrás · o.cambia(z): hay más o menos trazos · o.deshecho(z): se ha vuelto atrás */
class Hoja{
  constructor(cv,o){Object.assign(this,{cv,o,u:o.u,st:[],demo:true,w:0,pasos:[]});this.c=cv.getContext('2d');if(o.des)o.des.onclick=()=>this.deshaz();
    new ResizeObserver(()=>this.mide()).observe(cv);
    cv.addEventListener('pointerdown',e=>{if(this.a||e.button)return;this.id=e.pointerId;try{cv.setPointerCapture(e.pointerId)}catch{}this.abre(...this.xy(e),e)});
    cv.addEventListener('pointermove',e=>{const xy=this.xy(e);o.mueve?.(...xy,e);if(!this.a||e.pointerId!==this.id)return;const l=e.getCoalescedEvents?.()||[];for(const x of l.length?l:[e])this.sigue(...this.xy(x),x)});
    const fin=e=>{if(this.a&&e.pointerId===this.id)this.cierra()};
    cv.addEventListener('pointerup',fin);
    cv.addEventListener('pointercancel',e=>{if(!this.a||e.pointerId!==this.id)return;clearInterval(this.tic);L.roce(0,this.u);this.a=null;this.atras()});
    cv.addEventListener('keydown',e=>{const D={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
      if(e.key==='z'||e.key==='Z'){e.preventDefault();if(this.a&&this.tecla)this.cierra();this.deshaz();return}
      if(e.key===' '){e.preventDefault();if(this.a)this.cierra();else this.k=this.k||[this.w/2,this.h/2],this.abre(...this.k,{timeStamp:performance.now()},1);return}
      if(!D)return;e.preventDefault();if(!this.k)this.k=[this.w/2,this.h/2];if(!this.a)this.abre(...this.k,{timeStamp:performance.now()},1);
      this.k=[lim(this.k[0]+D[0]*9,2,this.w-2),lim(this.k[1]+D[1]*9,2,this.h-2)];this.sigue(...this.k,{timeStamp:performance.now()});o.mueve?.(...this.k,e)});
    cv.addEventListener('blur',()=>this.a&&this.tecla&&this.cierra())}
  xy(e){const r=this.cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
  mide(){const w=this.cv.clientWidth,h=this.cv.clientHeight;if(!w||w===this.w&&h===this.h)return;this.w=w;this.h=h;const d=Math.min(devicePixelRatio||1,2);this.cv.width=w*d;this.cv.height=h*d;this.c.setTransform(d,0,0,d,0,0);
    if(this.demo&&this.o.demo)this.st=this.o.demo(w,h);this.o.mide?.(this);this.todo()}
  todo(){const c=this.c;c.clearRect(0,0,this.w,this.h);this.o.debajo?.(c,this.w,this.h);for(const s of this.st)pinta(c,s,this.w/s.w)}
  abre(x,y,e,tecla){this.anota();if(this.demo){this.demo=false;if(this.o.demo&&!this.o.guarda){this.st=[];this.todo()}}
    this.tecla=tecla;const p=e.pointerType==='pen'&&e.pressure?e.pressure:.6;
    this.a={u:this.u,s:Math.random()*1e9|0,w:this.w,p:[[x,y,p,0]]};this.t0=this.tu=e.timeStamp;this.v=p;this.st.push(this.a);this.b=pincelada(this.c,this.a);this.b.pon(x,y,p);this.o.abre?.(this);this.mandos();
    this.tic=setInterval(()=>{const u=this.a?.p.at(-1);if(!u)return;const t=performance.now();if(t-this.tu<110||this.tecla)return;L.roce(0,this.u);const q=lim(Math.max(1,u[2])+.05,1,2.7);this.a.p.push([u[0],u[1],q,t-this.t0]);this.b.pon(u[0],u[1],q)},60)}
  sigue(x,y,e){const u=this.a.p.at(-1),dt=Math.max(1,e.timeStamp-this.tu),D=Math.hypot(x-u[0],y-u[1]);if(D<.6)return;const v=D/dt;this.tu=e.timeStamp;
    const meta=e.pointerType==='pen'&&e.pressure?e.pressure:lim(1.02-v*.33,.22,1);this.v=mez(this.v,meta,.22);
    const q=[+x.toFixed(1),+y.toFixed(1),+this.v.toFixed(2),Math.round(e.timeStamp-this.t0)];this.a.p.push(q);this.b.pon(...q);L.roce(v,this.u)}
  cierra(){clearInterval(this.tic);L.roce(0,this.u);const u=this.a.p.at(-1);this.b.fin(u[0],u[1]);const s=this.a;this.a=null;this.o.cierra?.(s,this)}
  /* limpiar es un paso más: también se deshace */
  limpia(){if(this.st.length)this.anota();this.st=[];this.demo=false;this.k=null;this.todo();this.mandos()}
  anota(){this.pasos.push([this.st.slice(),this.demo]);if(this.pasos.length>200)this.pasos.shift()}
  atras(){const p=this.pasos.pop();if(!p)return;[this.st,this.demo]=p;if(this.demo&&this.o.demo&&this.w)this.st=this.o.demo(this.w,this.h);this.o.deshecho?.(this);this.todo();this.mandos()}
  deshaz(){if(!this.a&&!this.o.fijo&&this.pasos.length)this.atras()}
  mandos(){const d=this.o.des;if(d){const si=this.pasos.length>0;if(!si&&document.activeElement===d)this.cv.focus({preventScroll:true});d.classList.toggle('va',si)}this.o.cambia?.(this)}
}

const curva=(u,w,s,n,f)=>({u,s,w,p:Array.from({length:n+1},(_,i)=>f(i/n,i))});
/* trazos cortos repetidos, para las muestras */
const raya=(u,w,s,x,y,l,al,n,dx,p,cur=0)=>{const P=[];for(let i=0;i<n;i++)for(let j=0;j<=8;j++){const t=j/8;P.push([x+i*dx+t*l+Math.sin(t*3.14)*cur,y+t*al+Math.sin(i*1.7)*3,p(i/n,t),0,j===0&&i?1:0])}return{u,w,s,salta:1,p:P}};
return Object.assign(L,{lim,mez,azar,TIPO,pincelada,pinta,Hoja,curva,raya})})();
