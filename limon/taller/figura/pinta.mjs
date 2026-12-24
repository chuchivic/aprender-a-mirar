/* Ensayo de «Alguien en la habitación»: pinta al óleo lo que modela figura.cpp. La página todavía no lo usa.
   g++ -O3 -march=native -ffast-math -o figura figura.cpp -lpthread && ./figura 1600 1812 f && node pinta.mjs f.g 1600 1812 f   (necesita ImageMagick) */
import fs from'node:fs';import vm from'node:vm';import{execFileSync}from'node:child_process';
globalThis.window=globalThis;vm.runInThisContext(fs.readFileSync(new URL('../../../blanco/pintura.js',import.meta.url),'utf8'));
const{Superficie,Pincel,mezcla,lineal,azar,lim,mez}=Pintura;
const[,,gf,W_,H_,sal]=process.argv,W=+W_,H=+H_,N=W*H,b=fs.readFileSync(gf),G=new Float32Array(b.buffer,b.byteOffset,N*11);
const L=[-1.02,1.42,1.42];const ID=new Uint8Array(N),AL=new Float32Array(N*3),LU=new Float32Array(N*3),AN=new Float32Array(N),PO=new Float32Array(N*3);
// cámara, para saber qué es «arriba» en la pantalla
const co=[0,2.35,4.6],mi=[.07,.5,.05],nn=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],D=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const ad=nn(mi.map((v,i)=>v-co[i])),de=nn(X(ad,[0,1,0])),ar=X(de,ad);
for(let i=0;i<N;i++){const o=i*11;ID[i]=G[o];const n=[G[o+4],G[o+5],G[o+6]],p=[G[o+7],G[o+8],G[o+9]],so=Math.floor(G[o+10]/2)/100,ao=G[o+10]-Math.floor(G[o+10]/2)*2,l=p.map((v,k)=>L[k]-v),d=Math.hypot(...l),nl=Math.max(D(n,l)/d,0),k=nl*so*5.7/Math.pow(d,2.7);
  const am=ao*(.62+.38*n[1]),re=ao*Math.max(.5-n[1]*.5,0),t=[1.25,.93,.60],a=[.040,.052,.062],q=[.085,.036,.012];
  for(let c=0;c<3;c++){AL[i*3+c]=G[o+1+c];LU[i*3+c]=t[c]*k+a[c]*am+q[c]*re;PO[i*3+c]=p[c]}
  const sx=D(n,de),sy=-D(n,ar),pl=Math.hypot(sx,sy);const id=ID[i];
  const pr=c=>{const v=c.map((k,j)=>k-co[j]),z=D(v,ad);return[D(v,de)/z,-D(v,ar)/z]};let f1,f2;AN[i]=id===1?(f1=pr(p),f2=pr([p[0],p[1],p[2]+.05]),Math.atan2(f2[1]-f1[1],f2[0]-f1[0])):id===0?-.85+.6*Math.sin(p[0]*2.4+p[1]*1.6):pl>.12?Math.atan2(sx,-sy)+Math.PI/2+Math.PI/2:.6}
// donde hay un borde de luz, el pincel lo sigue en vez de cruzarlo
{const lu=new Float32Array(N);for(let i=0;i<N;i++)lu[i]=Math.pow((AL[i*3]+AL[i*3+1])*.5*LU[i*3],.45);const k=5,tm=new Float32Array(N);
for(let v=0;v<2;v++){for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0,c=0;for(let d=-k;d<=k;d++){const q=x+d;if(q>=0&&q<W){s+=lu[y*W+q];c++}}tm[y*W+x]=s/c}for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0,c=0;for(let d=-k;d<=k;d++){const q=y+d;if(q>=0&&q<H){s+=tm[q*W+x];c++}}lu[y*W+x]=s/c}}
for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=y*W+x,gx=lu[i+2]-lu[i-2],gy=lu[i+2*W]-lu[i-2*W],g=Math.hypot(gx,gy),t=lim((g-.012)/.03,0,1);if(t>0){const b=Math.atan2(gx,-gy);let d=b-AN[i];d-=Math.PI*Math.round(d/Math.PI);AN[i]+=d*t}}}
// colores de la paleta
const f3=v=>v>.008856?Math.cbrt(v):7.787*v+16/116,lab=c=>{const x=f3((c[0]*.4124+c[1]*.3576+c[2]*.1805)/.9505),y=f3(c[0]*.2126+c[1]*.7152+c[2]*.0722),z=f3((c[0]*.0193+c[1]*.1192+c[2]*.9505)/1.089);return[116*y-16,500*(x-y),200*(y-z)]};
const PAL=['ocre','ocre','sombra','sombra','bermellon','laca','viridiana','ultramar','negro','blanco','blanco','naranja','amarillo'];
const T=(()=>{const r=azar(6),L=[];for(let i=0;i<14000;i++){const o={},k=1+(r()*4|0);for(let j=0;j<k;j++)o[PAL[r()*PAL.length|0]]=Math.pow(r(),2.2)+.004;const q=mezcla(o);L.push([lab(lineal(q)),q])}return L})();
const cache=new Map,busca=c=>{const l=lab(c),k=l.map(v=>Math.round(v/1.5)).join();let m=cache.get(k);if(m)return m;let b=1e9;for(const g of T){const d=(g[0][0]-l[0])**2+(g[0][1]-l[1])**2+(g[0][2]-l[2])**2;if(d<b){b=d;m=g[1]}}cache.set(k,m);return m};
const falso={getContext:t=>t==='2d'?{}:null,addEventListener(){}},S=new Superficie(falso,W,H,{fondo:mezcla({ocre:2,sombra:4,blanco:1})});
const Q=new Uint32Array(N).map((_,i)=>i),r=azar(21),J=a=>(r()-.5)*2*a,pin=new Pincel;let total=0;const e=W/1280;
let fino=false;const igual=(a,b)=>(ID[a]===ID[b]||fino&&ID[a]+ID[b]===13&&ID[a]!==5&&ID[a]!==8&&r()<.8)&&Math.hypot(PO[a*3]-PO[b*3],PO[a*3+1]-PO[b*3+1],PO[a*3+2]-PO[b*3+2])<(ID[a]<2?9:.075);
const borde=new Uint8Array(N);// detalle: dónde cambia mucho lo que se ve
{for(let y=3;y<H-3;y++)for(let x=3;x<W-3;x++){const i=y*W+x;let m=0;for(const q of[-3,3,-3*W,3*W]){const j=i+q;m=Math.max(m,ID[i]===ID[j]?0:.5,Math.abs(AL[i*3]*LU[i*3]-AL[j*3]*LU[j*3])*1.6/(.08+AL[i*3]*LU[i*3]))}borde[i]=lim(m*255,0,255)}}
const capa=(R,paso,largo,carga,deja)=>{R*=e;paso*=e;const P=[];for(let y=-paso/2;y<H+paso;y+=paso)for(let x=-paso/2;x<W+paso;x+=paso)P.push([x+J(paso*.5),y+J(paso*.5),r()]);P.sort((a,b)=>a[2]-b[2]);
  for(const[x,y]of P){const Xx=lim(x,1,W-2)|0,Y=lim(y,1,H-2)|0,n=Y*W+Xx,id=ID[n];if(r()<deja(id,borde[n]/255))continue;
    const cam2=[[],[]];for(const s of[0,1]){let px=Xx,py=Y,an=AN[n]+J(id===0?.4:id===6?.45:.22)+(s?Math.PI:0);const Lg=largo*R*(.6+r()*.6)*(id===6?.75:1);
      for(let l=0;l<Lg;l+=R*.4){px+=Math.cos(an)*R*.4;py+=Math.sin(an)*R*.4;if(px<0||py<0||px>=W||py>=H)break;const m=(py|0)*W+(px|0),ex=lim(px+Math.cos(an)*R*.55|0,0,W-1),ey=lim(py+Math.sin(an)*R*.55|0,0,H-1);if(!igual(m,n)||!igual(ey*W+ex,n))break;cam2[s].push([px,py])}}
    const cam=[...cam2[1].reverse(),[Xx,Y],...cam2[0]];if(cam.length<2)cam.push([Xx+Math.cos(AN[n])*R*.4,Y+Math.sin(AN[n])*R*.4]);
    const v=J(1),z=J(1),cl=1+J(.13),piel=id===6,c=[AL[n*3]*cl*(1+(piel?.09:.10)*v),AL[n*3+1]*cl*(1+(piel?.09:.05)*z),AL[n*3+2]*cl*(1-(piel?.20:.12)*v+.06*z)].map(c=>lim(c,.008,1)),q=busca(c);
    for(let i=0;i<cam.length;i++){const[ax,ay]=cam[Math.max(0,i-1)],[bx,by]=cam[i],K=R*.43;for(let t=0;t<=1;t+=.34){const cx=ax+(bx-ax)*t,cy=ay+(by-ay)*t;for(let b=Math.max(0,cy-K|0);b<=Math.min(H-1,cy+K);b++)for(let a=Math.max(0,cx-K|0);a<=Math.min(W-1,cx+K);a++)if((a-cx)**2+(b-cy)**2<K*K&&(ID[b*W+a]===id))Q[b*W+a]=n}}
    pin.moja(q,carga*(.8+.4*r()),0);pin.baja(S,cam[0][0],cam[0][1],.55,R);for(let i=1;i<cam.length;i++)pin.mueve(cam[i][0],cam[i][1],.55+.25*Math.sin(i/cam.length*3.14));pin.sube();total++}};
capa(44,36,3,.8,id=>id===6?1:0);capa(24,23,2.8,.9,(id,b)=>id===6?0:id<2?.25:0);capa(13,13,2.6,1,(id,b)=>id===6?0:id<2?.6:.25-b*.5);
capa(7.5,8,2.4,1.05,(id,b)=>id===6?.05:id<2?.8-b:.7-b*1.4);capa(4.6,5,2.2,1.05,(id,b)=>id===6?.25-b:.96-b*1.1);fino=true;capa(3.4,4,2.6,1.1,(id,b)=>id===7?.35:id===6?.8-b*1.5:1);fino=false;capa(2.1,2.4,2.2,1.15,(id,b)=>id===6?.98-b*1.5:1);
S.colorea(0,0,W,H);
// una luz por pincelada, y el relieve del óleo
const o=Buffer.alloc(N*3),li=v=>Math.pow(v/255,2.2);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,q=Q[i],hx=S.h[y*W+Math.min(W-1,x+1)]-S.h[y*W+Math.max(0,x-1)],hy=S.h[Math.min(H-1,y+1)*W+x]-S.h[Math.max(0,y-1)*W+x],rel=lim(1+(hx*.8+hy*.6)*.34,.72,1.4);
  for(let c=0;c<3;c++){const ra=(LU[q*3]+.05)/(LU[i*3]+.05),w=(ra>2.2||ra<.45)?.16:ID[i]===6?.36:.56,lu=LU[q*3+c]*w+LU[i*3+c]*(1-w);let v=li(S.rgb[i*4+c])*lu*rel;v=1-Math.exp(-v*1.55);o[i*3+c]=255*Math.pow(lim(v,0,1),1/2.2)}}
fs.writeFileSync(sal+'.ppm',Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`),o]));execFileSync('convert',[sal+'.ppm','-quality','93',sal+'.png']);console.log(total,'pinceladas');
