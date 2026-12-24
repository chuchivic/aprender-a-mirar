/* Taller de «Alguien en la habitación»: pinta a la persona y el cuarto vacío, sin luz, para que habitacion.js los ilumine.
   sh hazlo.sh   (necesita g++ e ImageMagick)   ·   node cuarto.mjs persona|alta|ancha salida [persona.g] */
import fs from'node:fs';import vm from'node:vm';import os from'node:os';import{execFileSync}from'node:child_process';
globalThis.window=globalThis;vm.runInThisContext(fs.readFileSync(new URL('../../../blanco/pintura.js',import.meta.url),'utf8'));
const{Superficie,Pincel,mezcla,lineal,azar,lim,mez}=Pintura;
const[,,modo,SAL,gf]=process.argv,PER=modo==='persona';
/* cámara: la misma que en figura.cpp y habitacion.js. ven: ventana del encuadre, en tangentes */
const V={persona:{W:800,H:938,ven:[-.135,.155,-.19,.15]},alta:{W:960,H:1800,ven:[-.20,.20,-.375,.375]},ancha:{W:1700,H:1000,ven:[-.459,.459,-.27,.27]}}[modo],{W,H,ven}=V,N=W*H,ZP=-1.7;
const nn=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],D=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const co=[0,2.5,5.8],ad=nn([0,-1.88,-6]),de=nn(X(ad,[0,1,0])),ar=X(de,ad);
const ID=new Uint8Array(N),AL=new Float32Array(N*3),NO=new Float32Array(N*3),DE=new Float32Array(N),AO=new Float32Array(N).fill(1),AN=new Float32Array(N),PO=new Float32Array(N*3);
const ra=(a,b=0)=>azar(a*7919+b*104729+13)(),on=(x,y)=>.5+.25*Math.sin(x*1.7+Math.sin(y*1.3)*2)+.25*Math.sin(y*2.1-x*.8+2);
const pr=c=>{const v=c.map((k,j)=>k-co[j]),z=D(v,ad);return[D(v,de)/z,-D(v,ar)/z]};
if(PER){const b=fs.readFileSync(gf),G=new Float32Array(b.buffer,b.byteOffset,N*11);for(let i=0;i<N;i++){const o=i*11;ID[i]=G[o]<2?0:G[o];const n=[G[o+4],G[o+5],G[o+6]],p=[G[o+7],G[o+8],G[o+9]];
    for(let c=0;c<3;c++){AL[i*3+c]=G[o+1+c];NO[i*3+c]=n[c];PO[i*3+c]=p[c]}AO[i]=G[o+10];DE[i]=D(p.map((v,k)=>v-co[k]),ad);const sx=D(n,de),sy=-D(n,ar);AN[i]=Math.hypot(sx,sy)>.12?Math.atan2(sx,-sy):.6}}
else for(let j=0;j<H;j++)for(let i=0;i<W;i++){const n=j*W+i,x=mez(ven[0],ven[1],(i+.5)/W),y=mez(ven[3],ven[2],(j+.5)/H),r=ad.map((v,k)=>v+de[k]*x+ar[k]*y),tp=(ZP-co[2])/r[2],ts=r[1]<0?-co[1]/r[1]:1e9;
    if(tp<ts){const p=co.map((v,k)=>v+r[k]*tp);if(p[1]<.13){ID[n]=2;AL.set([.30,.31,.24].map(v=>v*(p[1]>.115?1.25:p[1]<.012?.3:1)),n*3);AN[n]=0}else{ID[n]=0;const s=on(p[0]*1.1,p[1]*1.2),q=on(p[1]*3+4,p[0]*2.4);AL.set([mez(.17,.27,s),mez(.235,.315,s*.6+q*.4),mez(.185,.225,q)],n*3);AN[n]=-.85+.7*Math.sin(p[0]*1.6+p[1]*1.3)}PO.set(p,n*3)}
    else{const p=co.map((v,k)=>v+r[k]*ts),t=p[0]/.21+.35,k=Math.floor(t),f=t-k,l=Math.floor(p[2]/1.7+ra(k)*3),fz=p[2]/1.7+ra(k)*3-l,c=mez(.74,1.16,ra(k,l))*mez(.9,1.1,.5+.5*Math.sin(p[0]*70+Math.sin(p[2]*2+k)*2));ID[n]=1;
      AL.set([.35*c,.215*c,.125*c*mez(.85,1.2,ra(k,l+40))].map(v=>f<.05||fz<.008?v*.30:v),n*3);const a=pr(p),b=pr([p[0],0,p[2]+.05]);AN[n]=Math.atan2(b[1]-a[1],b[0]-a[0]);PO.set(p,n*3)}}
/* paleta */
const f3=v=>v>.008856?Math.cbrt(v):7.787*v+16/116,lab=c=>{const x=f3((c[0]*.4124+c[1]*.3576+c[2]*.1805)/.9505),y=f3(c[0]*.2126+c[1]*.7152+c[2]*.0722),z=f3((c[0]*.0193+c[1]*.1192+c[2]*.9505)/1.089);return[116*y-16,500*(x-y),200*(y-z)]};
const PAL=['ocre','ocre','sombra','sombra','bermellon','laca','viridiana','ultramar','negro','blanco','blanco','naranja','amarillo'];
const T=(()=>{const r=azar(6),L=[];for(let i=0;i<14000;i++){const o={},k=1+(r()*4|0);for(let j=0;j<k;j++)o[PAL[r()*PAL.length|0]]=Math.pow(r(),2.2)+.004;const q=mezcla(o);L.push([lab(lineal(q)),q])}return L})();
const cache=new Map,busca=c=>{const l=lab(c),k=l.map(v=>Math.round(v/1.5)).join();let m=cache.get(k);if(m)return m;let b=1e9;for(const g of T){const d=(g[0][0]-l[0])**2+(g[0][1]-l[1])**2+(g[0][2]-l[2])**2;if(d<b){b=d;m=g[1]}}cache.set(k,m);return m};
const S=new Superficie({getContext:t=>t==='2d'?{}:null,addEventListener(){}},W,H,{fondo:mezcla({ocre:2,sombra:4,blanco:1})});
const Q=new Uint32Array(N).map((_,i)=>i),r=azar(21),J=a=>(r()-.5)*2*a,pin=new Pincel;let total=0,fino=false;
const igual=(a,b)=>(ID[a]===ID[b]||fino&&ID[a]+ID[b]===13&&ID[a]>5&&ID[a]<8&&r()<.8)&&(!PER||Math.hypot(PO[a*3]-PO[b*3],PO[a*3+1]-PO[b*3+1],PO[a*3+2]-PO[b*3+2])<.075);
const borde=new Float32Array(N);if(PER)for(let y=3;y<H-3;y++)for(let x=3;x<W-3;x++){const i=y*W+x;let m=0;for(const q of[-3,3,-3*W,3*W]){const j=i+q;m=Math.max(m,ID[i]===ID[j]?0:.5,(1-(NO[i*3]*NO[j*3]+NO[i*3+1]*NO[j*3+1]+NO[i*3+2]*NO[j*3+2]))*2.2,Math.abs(AL[i*3]-AL[j*3])*3)}borde[i]=lim(m,0,1)}
const capa=(R,paso,largo,carga,deja)=>{const P=[];for(let y=-paso/2;y<H+paso;y+=paso)for(let x=-paso/2;x<W+paso;x+=paso)P.push([x+J(paso*.5),y+J(paso*.5),r()]);P.sort((a,b)=>a[2]-b[2]);
  for(const[x,y]of P){const Xx=lim(x,1,W-2)|0,Y=lim(y,1,H-2)|0,n=Y*W+Xx,id=ID[n];if(PER&&!id||r()<deja(id,borde[n]))continue;
    const c2=[[],[]];for(const s of[0,1]){let px=Xx,py=Y,an=AN[n]+J(PER?(id===6?.45:.22):id===0?.4:.08)+(s?Math.PI:0);const Lg=largo*R*(.6+r()*.6)*(id===6?.75:1);
      for(let l=0;l<Lg;l+=R*.4){px+=Math.cos(an)*R*.4;py+=Math.sin(an)*R*.4;if(px<0||py<0||px>=W||py>=H)break;const m=(py|0)*W+(px|0),ex=lim(px+Math.cos(an)*R*.55|0,0,W-1),ey=lim(py+Math.sin(an)*R*.55|0,0,H-1);if(!igual(m,n)||!igual(ey*W+ex,n))break;c2[s].push([px,py])}}
    const cam=[...c2[1].reverse(),[Xx,Y],...c2[0]];if(cam.length<2)cam.push([Xx+Math.cos(AN[n])*R*.4,Y+Math.sin(AN[n])*R*.4]);
    const v=J(1),z=J(1),cl=1+J(.14),q=busca([AL[n*3]*cl*(1+.10*v),AL[n*3+1]*cl*(1+(id===6?.09:.05)*z),AL[n*3+2]*cl*(1-(id===6&&PER?.20:.12)*v+.06*z)].map(c=>lim(c,.008,1)));
    for(let i=0;i<cam.length;i++){const[ax,ay]=cam[Math.max(0,i-1)],[bx,by]=cam[i],K=R*.43;for(let t=0;t<=1;t+=.34){const cx=ax+(bx-ax)*t,cy=ay+(by-ay)*t;for(let b=Math.max(0,cy-K|0);b<=Math.min(H-1,cy+K);b++)for(let a=Math.max(0,cx-K|0);a<=Math.min(W-1,cx+K);a++)if((a-cx)**2+(b-cy)**2<K*K&&ID[b*W+a]===id)Q[b*W+a]=n}}
    pin.moja(q,carga*(.8+.4*r()),0);pin.baja(S,cam[0][0],cam[0][1],.55,R);for(let i=1;i<cam.length;i++)pin.mueve(cam[i][0],cam[i][1],.55+.25*Math.sin(i/cam.length*3.14));pin.sube();total++}};
if(PER){capa(26,20,2.6,.8,id=>id===6?1:0);capa(16,15,2.6,.9,id=>id===6?1:0);capa(9.5,9.5,2.5,1,(id,b)=>id===6?.1:.25-b*.5);capa(6,6.4,2.3,1.05,(id,b)=>id===6?.05:.6-b*1.2);fino=true;capa(3.9,4.4,2.3,1.05,(id,b)=>id===6?.2-b:id===7?.3:.93-b);fino=false;capa(2.5,2.9,2,1.1,(id,b)=>id===6?.75-b*1.5:1)}
else{capa(44,38,3,.8,()=>0);capa(24,24,2.8,.9,()=>.05);capa(13,15,3,1,()=>.4);capa(7,11,3,1.05,()=>.72)}
/* el pincel se sale un poco: el color de fuera de la silueta copia el del borde, para que no quede cerco */
S.colorea(0,0,W,H);
const tmp=fs.mkdtempSync(os.tmpdir()+'/cuarto-'),sale=(n,w,h,k,f,...o)=>{const b=Buffer.alloc(w*h*k);for(let i=0;i<w*h;i++)f(i,b,i*k);fs.writeFileSync(tmp+'/o.pnm',Buffer.concat([Buffer.from(`P${k===3?6:5}\n${w} ${h}\n255\n`),b]));execFileSync('convert',[tmp+'/o.pnm',...o,`${SAL}/${modo}-${n}.webp`])};
const by=v=>lim(Math.round(v*255),0,255);
if(PER){/* dónde copiar: el punto de la figura más cercano, a pocos píxeles */
  const C=new Int32Array(N).map((_,i)=>ID[i]?i:-1);for(let v=0;v<10;v++){const d=C.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(d[i]<0)for(const q of[-1,1,-W,W])if(d[i+q]>=0){C[i]=d[i+q];break}}}
  const w=.58;sale('color',W,H,3,(i,b,o)=>{const c=C[i]<0?0:C[i];for(let k=0;k<3;k++)b[o+k]=C[i]<0?90:S.rgb[c*4+k]},'-quality','88');
  sale('mira',W,H,3,(i,b,o)=>{const c=C[i];if(c<0){b[o]=b[o+1]=b[o+2]=128;return}const q=Q[c],m=nn([0,1,2].map(k=>NO[q*3+k]*w+NO[c*3+k]*(1-w)));for(let k=0;k<3;k++)b[o+k]=by(m[k]*.5+.5)},'-quality','93');
  sale('sitio',W,H,3,(i,b,o)=>{const c=C[i];if(c<0){b[o]=128;b[o+1]=255;b[o+2]=0;return}const q=Q[c];b[o]=by((DE[q]*.12+DE[c]*.88-5)/2);b[o+1]=by(AO[q]*.35+AO[c]*.65);b[o+2]=ID[i]?255:0},'-define','webp:lossless=true')}
else{sale('color',W,H,3,(i,b,o)=>{for(let k=0;k<3;k++)b[o+k]=S.rgb[i*4+k]},'-quality','84');
  const w=W/2,h=H/2;sale('trazo',w,h,3,(i,b,o)=>{const x=i%w*2,y=(i/w|0)*2,q=Q[y*W+x];b[o]=lim(Math.round((q%W-x)/2)+128,0,255);b[o+1]=lim(Math.round(((q/W|0)-y)/2)+128,0,255);b[o+2]=ID[y*W+x]*80},'-define','webp:lossless=true','-define','webp:exact=true')}
sale('relieve',W,H,1,(i,b,o)=>{b[o]=by(S.h[i]/1.4)},'-quality',PER?'82':'70');
fs.rmSync(tmp,{recursive:true});console.log(modo,total,'pinceladas');
