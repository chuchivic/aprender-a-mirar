/* Lo que comparten el telar (caso.js) y el estudio (color.js): la hebra, las telas y el gesto de tirar. */
{
const $=s=>document.querySelector(s),{PIG,mezcla,css,lab,azar,lim,mez}=Pintura;
const calma=matchMedia('(prefers-reduced-motion:reduce)').matches,suave=t=>t*t*(3-2*t);

/* El tubo naranja es un cadmio oscuro, algo rojizo: con ultramar da un gris más limpio que el cadmio claro. */
PIG.naranja=mezcla({naranja:.75,bermellon:.25});
/* El gris de toda la página: lana y pintura salen de esta mezcla. */
const GRIS=mezcla({naranja:.37,ultramar:.63,blanco:1.3}),GRISCSS=css(GRIS),GL=lab(GRIS);
const NEUTRO=mezcla({blanco:9,negro:.2,sombra:.1}),NEUTROCSS='#d6d6d4';

/* ---- lana ---- */
/* pts: puntos seguidos; g: grosor; des: cuánto se ha deslizado. El color base nunca cambia. */
function hebra(c,pts,g,des=0){
  c.save();c.lineJoin='round';c.lineCap='butt';c.strokeStyle=GRISCSS;c.lineWidth=g;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();
  const paso=g*.42;let resto=((des%(paso*2))+paso*2)%(paso*2),n=0;c.lineCap='round';
  for(let i=1;i<pts.length;i++){const[ax,ay]=pts[i-1],[bx,by]=pts[i],l=Math.hypot(bx-ax,by-ay);if(!l)continue;const tx=(bx-ax)/l,ty=(by-ay)/l;
    for(;resto<l;resto+=paso,n++){const x=ax+tx*resto,y=ay+ty*resto,k=g*.47,q=(u,v)=>[x+tx*u-ty*v,y+ty*u+tx*v];
      for(const[d,col,w]of[[0,'rgba(0,0,0,.17)',.09],[g*.16,'rgba(255,255,255,.15)',.1]]){c.strokeStyle=col;c.lineWidth=g*w;c.beginPath();c.moveTo(...q(d-g*.42,-k));c.bezierCurveTo(...q(d-g*.1,-k*.7),...q(d+g*.1,k*.7),...q(d+g*.42,k));c.stroke()}
      c.strokeStyle=GRISCSS;c.globalAlpha=.6;c.lineWidth=Math.max(.5,g*.018);for(let m=0;m<6;m++){const s=m&1?1:-1,j=(n*7+m*5)%11/11,u0=(m/6-.5)*paso;c.beginPath();c.moveTo(...q(u0,s*k));c.quadraticCurveTo(...q(u0+g*.12*j,s*g*.56),...q(u0+g*(.1+.22*j),s*g*(.53+.1*j)));c.stroke()}c.globalAlpha=1}
    resto-=l}
  c.restore()}
const curva=(a,b,c,d,n=40)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k])});
function ajusta(cv){const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);return[c,w,h]}
function anima(de,a,ms,f,fin){if(calma){f(a);fin&&fin();return()=>{}}let t0,vivo=true;requestAnimationFrame(function p(t){if(!vivo)return;t0??=t;const u=lim((t-t0)/ms,0,1);f(mez(de,a,suave(u)));u<1?requestAnimationFrame(p):fin&&fin()});return()=>{vivo=false}}

const tejido=(q,s)=>{const p=document.createElement('canvas');p.width=p.height=96;const c=p.getContext('2d'),r=azar(s);c.fillStyle=css(q);c.fillRect(0,0,96,96);
  for(let y=0;y<96;y+=3)for(let x=0;x<96;x+=3){const e=((x+y)/3)&1;c.fillStyle=e?`rgba(255,255,255,${.03+r()*.06})`:`rgba(0,0,0,${.04+r()*.08})`;c.fillRect(x,y,3,3)}return p};
const alVer=(el,f)=>{const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();f()}},{rootMargin:'500px'});o.observe(el)};
const redondea=(P,r)=>{const o=[P[0]];for(let i=1;i<P.length-1;i++){const[a,b,c]=[P[i-1],P[i],P[i+1]],d=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1]),u=Math.min(r,d(a,b)/2,d(b,c)/2),k=(p)=>{const l=d(b,p)||1;return[b[0]+(p[0]-b[0])/l*u,b[1]+(p[1]-b[1])/l*u]},s=k(a),e=k(c);for(let j=0;j<=10;j++){const t=j/10,v=1-t;o.push([v*v*s[0]+2*v*t*b[0]+t*t*e[0],v*v*s[1]+2*v*t*b[1]+t*t*e[1]])}}o.push(P.at(-1));return o};
/* puntos a distancia regular, para que el grosor cambie poco a poco */
const denso=(P,d)=>P.flatMap((q,i)=>{const b=P[i+1];if(!b)return[q];const n=Math.max(1,Math.ceil(Math.hypot(b[0]-q[0],b[1]-q[1])/d));return Array.from({length:n},(_,j)=>[mez(q[0],b[0],j/n),mez(q[1],b[1],j/n)])});

/* las entradas: por dónde llega y por dónde sale la hebra, y el título grande */
const apaisado=()=>innerWidth>innerHeight;
const ENTRA={sale:()=>apaisado()?.8:.925,arriba:{gramatica:()=>apaisado()?.64:.5,oleo:()=>apaisado()?.6:.5,cuadros:()=>apaisado()?.56:.42,turno:()=>apaisado()?.44:.5},tapiz:w=>w>700?w*.8:w-Math.max(w*.04,16)*.46,grosorTapiz:w=>w>700?lim(w*.03,20,38):12};
function letrero(c,t,w,h,y){const ap=w>h;let q=ap?Math.min(w*.235,h*.46):w*.265;const f=()=>{c.font=`${q}px "IM Fell Double Pica",Georgia,serif`};f();const m=c.measureText(t).width,tope=w*(ap?.71:.79);if(m>tope){q*=tope/m;f()}c.fillText(t,w*.055,h*(y??(ap?.76:.79)))}

/* un ovillo: capas de vueltas en distintas direcciones, y luz */
function ovillo(c,x,y,r,col,s=1){const R=azar(s*31+7);c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();c.fillStyle=col;c.fillRect(x-r,y-r,r*2,r*2);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x-r,y-r,r*2,r*2);c.translate(x,y);
  for(let v=0;v<7;v++){c.save();c.rotate(R()*6.3);const a=v<2?-1.1:-.75+R()*.7,b=v<2?1.1:a+.5+R()*.35,p=.085;for(let i=a;i<b;i+=p){const e=r*i*1.32,l=()=>{c.beginPath();c.moveTo(-r*1.02,e*.42);c.bezierCurveTo(-r*.5,e*1.12,r*.5,e*1.12,r*1.02,e*.42);c.stroke()};
      c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=r*p*1.55;l();c.strokeStyle=col;c.lineWidth=r*p*1.2;l();c.save();c.translate(0,-r*.012);c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=r*p*.3;l();c.restore()}c.restore()}
  const g=c.createRadialGradient(-r*.35,-r*.42,r*.1,0,0,r*1.05);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(.4,'rgba(255,255,255,0)');g.addColorStop(.72,'rgba(0,0,0,.14)');g.addColorStop(1,'rgba(0,0,0,.6)');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()}
/* muestras para los botones: un ovillo, un retal o un papel */
function muestra(tipo,q,s=1){const p=document.createElement('canvas');p.width=p.height=132;const c=p.getContext('2d'),R=azar(s*17+3);if(tipo==='lana')ovillo(c,66,66,56,css(q),s);else{c.translate(66,66);c.rotate((R()-.5)*.24);c.beginPath();if(tipo==='tela'){const n=9,l=52;for(let k=0;k<4;k++){for(let i=0;i<n;i++){const u=-l+i/n*2*l,v=-l-(i&1?6:0);c.lineTo(...[[u,v],[-v,u],[-u,-v],[v,-u]][k])}}}else{c.moveTo(-54,-50);c.lineTo(52,-54);c.lineTo(55,51);c.lineTo(-51,54)}c.closePath();c.fillStyle=tipo==='tela'?c.createPattern(tejido(q,s),'repeat'):css(q);c.fill()}return p.toDataURL()}
/* botón con su muestra y su nombre */
const conMuestra=(n,src,t,p)=>`<button data-n="${n}"${p==null?'':` aria-pressed="${p}"`}><img src="${src}" alt=""><span>${t}</span></button>`;
/* memoria: lo tejido, tu ley y por dónde ibas. Solo en este aparato. Antes iba en sessionStorage: lo que quede ahí se aprovecha */
const recuerda=k=>{try{return localStorage.getItem(k)??sessionStorage.getItem(k)}catch{return null}},apunta=(k,v)=>{try{if(v==null){localStorage.removeItem(k);sessionStorage.removeItem(k)}else localStorage.setItem(k,v)}catch{}};
window.Taller={recuerda,apunta,redondea,denso,ENTRA,letrero,ovillo,muestra,conMuestra,GRIS,GRISCSS,GL,NEUTRO,NEUTROCSS,hebra,curva,ajusta,anima,tejido,alVer,calma,$};
}
