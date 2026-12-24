/* Taller: pinta la mesa vacía y la piel del limón y de la jarra con blanco/pintura.js y las deja en ../escena/.
   node taller/mesa.mjs alta|ancha|piel|jarra [salida]     (necesita ImageMagick: convert)
   Aquí no se pinta ninguna luz: solo el color de las cosas, el relieve del óleo y el centro de cada
   pincelada. La luz la calcula mesa.js en directo, una por pincelada. */
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import os from 'node:os';
import{execFileSync}from'node:child_process';import{fileURLToPath}from'node:url';
const AQUI=path.dirname(fileURLToPath(import.meta.url));
globalThis.window=globalThis;vm.runInThisContext(fs.readFileSync(AQUI+'/../../blanco/pintura.js','utf8'));
const{Superficie,Pincel,mezcla,lineal,azar,lim,mez}=Pintura;
const modo=process.argv[2]||'alta',SAL=process.argv[3]||AQUI+'/../escena';
const v3={s:(a,b)=>a.map((v,i)=>v-b[i]),d:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],n:a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]};

/* ---- cámaras: alto = altura del encuadre a distancia 1 ---- */
const FZ=3.1,CANTO=.17;
const E={alta:{W:960,H:1700,cam:[0,4.0,8.9],mira:[0,.98,0],alto:.70},ancha:{W:1600,H:1000,cam:[0,3.3,8.4],mira:[0,.62,0],alto:.55},piel:{W:768,H:512},jarra:{W:640,H:768}}[modo];
const{W,H}=E,w=W/2,h=H/2,JARRA=modo==='jarra',PIEL=JARRA||modo==='piel';/* desarrollos: a lo ancho, el eje; a lo alto, la vuelta entera */
const C=PIEL?null:(()=>{const ad=v3.n(v3.s(E.mira,E.cam)),de=v3.n(v3.x(ad,[0,1,0])),ar=v3.x(de,ad),a=E.alto*W/H;return{cam:E.cam,ad,de:de.map(v=>v*a),ar:ar.map(v=>v*E.alto),fz:FZ,canto:CANTO}})();
const pant=p=>{const q=v3.s(p,C.cam),z=v3.d(q,C.ad);return[(v3.d(q,C.de)/z/v3.d(C.de,C.de)+.5)*W,(.5-v3.d(q,C.ar)/z/v3.d(C.ar,C.ar))*H]};

/* ---- qué hay en cada punto, su color y hacia dónde va el pincel ---- */
const ID=new Uint8Array(w*h),AL=new Float32Array(w*h*3),AN=new Float32Array(w*h);
const TABLA=.74,ra=n=>azar(n*7919+13)();
for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=j*w+i,X=(i+.5)/w,Y=(j+.5)/h;let al,an,id;
  if(JARRA){const y=X*1.3,t=Y*6.2832,s=.5+.5*Math.sin(y*19+Math.sin(t*2)*.5),q=.5+.5*Math.sin(t*3+y*4),c=mez(.84,1.14,s*.55+q*.45);
    al=[.62*c,mez(.21,.29,q)*c,mez(.085,.135,s)*c];if(y>1.19)al=al.map(v=>v*1.18);id=1;an=1.57+.16*Math.sin(t*2+y*5)}
  else if(PIEL){const u=(X-.5)*2.34,t=Y*6.2832,s=.5+.5*Math.sin(u*3.1+Math.sin(t)*1.3),q=.5+.5*Math.sin(t*2+u*2.2);
    al=[mez(.86,.98,s),mez(.63,.76,s*.6+q*.4),mez(.035,.085,q)];const v=lim((Math.abs(u)-.80)/.24,0,1);al=al.map((c,b)=>mez(c,[.62,.60,.07][b],v*.75));if(u<-.95)al=[.30,.33,.09];
    id=1;an=1.57+.5*Math.sin(t*2+u*3)}
  else{const d=C.ad.map((v,b)=>v+C.de[b]*(X-.5)+C.ar[b]*(.5-Y)),tp=-C.cam[2]/d[2],tm=-C.cam[1]/d[1],tc=(FZ-C.cam[2])/d[2],zm=C.cam[2]+d[2]*tm,yc=C.cam[1]+d[1]*tc;
    if(!(tm>0)||zm<0){const x=d[0]*tp,y=C.cam[1]+d[1]*tp,s=.5+.5*Math.sin(x*1.4+y*1.1+Math.sin(y*2)),q=.5+.5*Math.sin(x*2.3-y*1.7+2);id=0;
      al=[mez(.20,.31,s),mez(.33,.42,s*.5+q*.5),mez(.28,.33,q)];an=-.85+.6*Math.sin(x*1.2+y*.8)}
    else if(zm<=FZ){const x=C.cam[0]+d[0]*tm,k=Math.floor(x/TABLA+.31),f=(x/TABLA+.31)-k,v=.5+.5*Math.sin(x*21+Math.sin(zm*1.3+k)*2.2);id=1;
      const c=mez(.85,1.18,ra(k+40))*mez(.88,1.08,v);al=[.47*c,.225*c,.115*c*mez(.8,1.25,ra(k+90))];if(f<.030||f>.985)al=al.map(c=>c*.33);
      const a=pant([x,0,zm]),b=pant([x,0,zm+.1]);an=Math.atan2(b[1]-a[1],b[0]-a[0])}
    else if(yc>-CANTO){id=2;const x=C.cam[0]+d[0]*tc,c=mez(.75,1.05,ra(Math.floor(x/TABLA+.31)+40));al=[.52*c,.27*c,.15*c];an=0}
    else{id=3;al=[.060,.055,.060];an=1.4}}
  ID[n]=id;AL.set(al,n*3);AN[n]=an}

/* ---- paleta y pinceladas (como en blanco/taller/ventana.mjs) ---- */
const f3=v=>v>.008856?Math.cbrt(v):7.787*v+16/116;
const lab=c=>{const x=f3((c[0]*.4124+c[1]*.3576+c[2]*.1805)/.9505),y=f3(c[0]*.2126+c[1]*.7152+c[2]*.0722),z=f3((c[0]*.0193+c[1]*.1192+c[2]*.9505)/1.089);return[116*y-16,500*(x-y),200*(y-z)]};
const PAL=JARRA?['ocre','ocre','bermellon','bermellon','laca','sombra','sombra','blanco','naranja']:PIEL?['amarillo','amarillo','amarillo','ocre','naranja','viridiana','sombra','blanco']:['ocre','sombra','sombra','bermellon','laca','viridiana','ultramar','negro','blanco','blanco'];
const G=(()=>{const r=azar(6),L=[];for(let i=0;i<9000;i++){const o={},k=1+(r()*3|0);for(let j=0;j<k;j++)o[PAL[r()*PAL.length|0]]=Math.pow(r(),2.2)+.004;const q=mezcla(o);L.push([lab(lineal(q)),q])}return L})();
const cache=new Map,busca=c=>{const l=lab(c),k=l.map(v=>Math.round(v/1.5)).join();let m=cache.get(k);if(m)return m;let b=1e9;for(const g of G){const d=(g[0][0]-l[0])**2+(g[0][1]-l[1])**2+(g[0][2]-l[2])**2;if(d<b){b=d;m=g[1]}}cache.set(k,m);return m};
const falso={getContext:t=>t==='2d'?{}:null,addEventListener(){}};
const S=new Superficie(falso,W,H,{fondo:mezcla(JARRA?{ocre:3,bermellon:2,sombra:2}:PIEL?{ocre:3,amarillo:4}:{ocre:2,sombra:4,blanco:1})});
const QX=new Uint16Array(w*h),QY=new Uint16Array(w*h),r=azar(21),J=a=>(r()-.5)*2*a,pin=new Pincel;let total=0;
const capa=(R,paso,largo,carga,borde)=>{const P=[];for(let y=-paso/2;y<H+paso;y+=paso)for(let x=-paso/2;x<W+paso;x+=paso)P.push([x+J(paso*.5),y+J(paso*.5),r()]);P.sort((a,b)=>a[2]-b[2]);
  for(const[x,y]of P){if(r()<borde)continue;const X=lim(x,1,W-2),Y=lim(y,1,H-2),n=(Y/2|0)*w+(X/2|0),id=ID[n];
    const camino=[[],[]];for(const s of[0,1]){let px=X,py=Y,an=AN[n]+J(id===0?.4:.09)+(s?Math.PI:0);const L=largo*R*(.6+r()*.6)*(id===1&&!PIEL?1.5:1);
      for(let l=0;l<L;l+=R*.5){px+=Math.cos(an)*R*.5;py+=Math.sin(an)*R*.5;if(px<-R||px>W+R||!PIEL&&(py<-R||py>H+R))break;const Yy=PIEL?((py%H)+H)%H:lim(py,0,H-1),m=(Yy/2|0)*w+lim(px/2|0,0,w-1);
        if(ID[m]!==id)break;const e=lim((py+Math.sin(an)*R*.7)/2|0,0,h-1)*w+lim((px+Math.cos(an)*R*.7)/2|0,0,w-1);if(!PIEL&&ID[e]!==id)break;camino[s].push([px,py])}}
    const cam=[...camino[1].reverse(),[X,Y],...camino[0]];if(cam.length<2)cam.push([X+Math.cos(AN[n])*R*.6,Y+Math.sin(AN[n])*R*.6]);
    const v=J(1),z=J(1),cl=1+J(PIEL?.12:.16),c=[AL[n*3]*cl*(1+.10*v),AL[n*3+1]*cl*(1+.05*z),AL[n*3+2]*cl*(1-.12*v+.06*z)].map(c=>lim(c,.008,1)),q=busca(c),ca=carga*(.8+.4*r());
    const vueltas=PIEL?[-H,0,H]:[0];
    for(const o of vueltas){if(PIEL&&!cam.some(p=>p[1]+o>-R*2&&p[1]+o<H+R*2))continue;
      for(let i=0;i<cam.length;i++){const[ax,ay]=cam[Math.max(0,i-1)],[bx,by]=cam[i],Q=R/2*.85;for(let t=0;t<=1;t+=.25){const cx=(ax+(bx-ax)*t)/2,cy=(ay+(by-ay)*t+o)/2;for(let b=Math.max(0,cy-Q|0);b<=Math.min(h-1,cy+Q);b++)for(let a=Math.max(0,cx-Q|0);a<=Math.min(w-1,cx+Q);a++)if((a-cx)**2+(b-cy)**2<Q*Q&&ID[b*w+a]===id){QX[b*w+a]=n%w;QY[b*w+a]=n/w|0}}}
      pin.moja(q,ca,0);pin.baja(S,cam[0][0],cam[0][1]+o,.55,R);for(let i=1;i<cam.length;i++)pin.mueve(cam[i][0],cam[i][1]+o,.55+.25*Math.sin(i/cam.length*3.14));pin.sube()}
    total++}};
for(let n=0;n<w*h;n++){QX[n]=n%w;QY[n]=n/w|0}
if(PIEL){capa(30,26,1.6,.8,0);capa(19,19,1.5,.95,0);capa(12,15,1.6,1,.25)}
else{capa(46,40,3,.8,0);capa(25,25,2.8,.9,.05);capa(13,15,3,1,.35);capa(7,11,3,1.05,.6)}
S.colorea(0,0,W,H);

/* ---- salida ---- */
/* el pincel no llega a la última fila: se copia la vecina, para que la piel cierre sin costura */
for(const[a,b]of[[0,2],[1,2],[H-1,H-3],[H-2,H-3]]){S.rgb.copyWithin(a*W*4,b*W*4,(b+1)*W*4);S.h.copyWithin(a*W,b*W,(b+1)*W)}
const T=fs.mkdtempSync(os.tmpdir()+'/mesa-');
const sale=(n,b,W,H,k,...o)=>{fs.writeFileSync(T+'/o.pnm',Buffer.concat([Buffer.from(`P${k===3?6:5}\n${W} ${H}\n255\n`),b]));execFileSync('convert',[T+'/o.pnm',...o,`${SAL}/${modo}-${n}.webp`])};
const bc=Buffer.alloc(W*H*3);for(let i=0;i<W*H;i++)for(let b=0;b<3;b++)bc[i*3+b]=S.rgb[i*4+b];sale('color',bc,W,H,3,'-quality','88');
sale('relieve',Buffer.from(Uint8Array.from(S.h,v=>lim(v/1.4,0,1)*255)),W,H,1,'-quality','82');
const bq=Buffer.alloc(w*h*3);for(let n=0;n<w*h;n++){bq[n*3]=QX[n]&255;bq[n*3+1]=QY[n]&255;bq[n*3+2]=QX[n]>>8|(QY[n]>>8)<<4}
sale('trazo',bq,w,h,3,'-define','webp:lossless=true','-define','webp:exact=true');
if(C){fs.writeFileSync(`${SAL}/${modo}.json`,JSON.stringify(C,(k,v)=>typeof v==='number'?+v.toFixed(6):v))}
fs.rmSync(T,{recursive:true});console.log(modo,total,'pinceladas');
