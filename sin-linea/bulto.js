/* Una silueta plana, una mancha y el relieve que sale de ella. */
{const $=s=>document.querySelector(s),W=500,H=600,GW=150,GH=180,VW=GW+1,VH=GH+1,N=VW*VH,CE=W/GW,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* siluetas; boca y base son bordes libres: ahí la forma se corta, no se cierra */
const F=[{n:'jarra',R:128,boca:84,base:548,ej:[[262,95],[268,190],[300,265],[335,350],[325,440],[285,535]],
 d:'M150 80H305C303 130 296 165 305 192C345 235 372 290 372 355C372 440 330 500 312 552H148C130 500 88 440 88 355C88 290 115 235 152 192C162 165 157 125 150 80ZM300 120C370 88 452 120 452 205C452 285 415 330 362 345L354 306C392 292 414 262 414 208C414 152 365 134 306 160Z'},
{n:'pera',R:140,ej:[[262,120],[272,210],[320,310],[350,400],[325,490],[270,540]],d:'M246 50C290 50 306 95 310 150C316 230 402 290 402 405C402 510 330 562 250 562C170 562 98 510 98 405C98 290 184 230 190 150C194 95 204 50 246 50Z'},
{n:'limón',R:145,ej:[[270,175],[330,210],[372,290],[350,370],[280,430]],d:'M46 300C62 280 78 272 92 248C130 180 190 150 255 150C325 150 385 184 416 246C428 270 444 280 458 298C444 318 428 328 416 352C385 416 325 450 255 450C190 450 130 420 92 352C78 328 62 320 46 300Z'}];
/* si en la portada dibujaste un limón y se cierra, también se puede manchar */
try{const l=JSON.parse(localStorage.getItem('mi-limon'))?.primero?.S;if(l){const w=250,ht=200,c=document.createElement('canvas');c.width=w;c.height=ht;const g=c.getContext('2d',{willReadFrequently:true});g.lineCap=g.lineJoin='round';
 for(const gr of[5,10,18]){g.clearRect(0,0,w,ht);g.lineWidth=gr;g.beginPath();for(const s of l){g.moveTo(s[0][0]*w,s[0][1]*w);for(const p of s)g.lineTo(p[0]*w,p[1]*w)}g.stroke();const d=g.getImageData(0,0,w,ht),f=new Uint8Array(w*ht),q=[];const mete=i=>{if(!f[i]&&d.data[i*4+3]<100){f[i]=1;q.push(i)}};for(let x=0;x<w;x++){mete(x);mete((ht-1)*w+x)}for(let y=0;y<ht;y++){mete(y*w);mete(y*w+w-1)}
  while(q.length){const i=q.pop(),x=i%w;if(x)mete(i-1);if(x<w-1)mete(i+1);if(i>=w)mete(i-w);if(i<w*(ht-1))mete(i+w)}
  let dn=0,a=w,b=0,t=ht,o=0;for(let i=0;i<w*ht;i++)if(!f[i]){if(d.data[i*4+3]<100)dn++;const x=i%w,y=i/w|0;a=Math.min(a,x);b=Math.max(b,x);t=Math.min(t,y);o=Math.max(o,y)}
  if(dn<w*ht*.02)continue;for(let i=0;i<w*ht;i++){d.data[i*4+3]=f[i]?0:255}g.putImageData(d,0,0);const k=Math.min(430/(b-a+1),430/(o-t+1)),M=document.createElement('canvas');M.width=W;M.height=H;const mg=M.getContext('2d');mg.imageSmoothingQuality='high';mg.drawImage(c,a,t,b-a+1,o-t+1,W/2-(b-a+1)*k/2,H/2-(o-t+1)*k/2,(b-a+1)*k,(o-t+1)*k);
  const ej=[];for(let n=0;n<6;n++){const y=t+(o-t)*(.06+.88*n/5)|0;let x=b;while(x>a&&f[y*w+x])x--;ej.push([W/2+(x-(a+b)/2)*k-95,H/2+(y-(t+o)/2)*k])}
  F.push({n:'tu limón',R:Math.min(b-a,o-t)*k/2,mask:M,ej});break}}}catch{}
let dem=0,fi=0,nivel=.88,hay=false,modo=0,ang=0,vang=0,inc=0,m=0,barro=0,barroV=0,auto=null;
/* tono: blanco = papel, negro = sombra */
const T=document.createElement('canvas');T.width=W;T.height=H;const tg=T.getContext('2d',{willReadFrequently:true});
const limpia=()=>{tg.fillStyle='#fff';tg.fillRect(0,0,W,H);hay=false};
const sello=(x,y,r,n)=>{const v=Math.round(255*(1-n));for(let k=0;k<3;k++){const X=x+(Math.random()-.5)*r*.34,Y=y+(Math.random()-.5)*r*.34,g=tg.createRadialGradient(X,Y,r*.35,X,Y,r);g.addColorStop(0,`rgba(${v},${v},${v},.34)`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);tg.fillStyle=g;tg.fillRect(X-r,Y-r,2*r,2*r)}};
const linea=(a,b,r,n)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),q=Math.max(1,Math.ceil(L/(r*.2)));for(let i=1;i<=q;i++)sello(a[0]+(b[0]-a[0])*i/q,a[1]+(b[1]-a[1])*i/q,r,n);sucia=true;hay=true;$('#gi').disabled=false};
/* ---- malla de la silueta ---- */
let M,px,py,dentro,celdas,muros,sucia=true;
const silueta=()=>{const c=document.createElement('canvas');c.width=VW;c.height=VH;const g=c.getContext('2d',{willReadFrequently:true});g.filter='blur(1.4px)';g.setTransform(1/CE,0,0,1/CE,.5,.5);F[fi].mask?g.drawImage(F[fi].mask,0,0):g.fill(new Path2D(F[fi].d));const D=g.getImageData(0,0,VW,VH).data;M=new Float32Array(N);for(let i=0;i<N;i++)M[i]=D[i*4+3]/255;
 if(M.every(v=>v===0||v===1)||!('filter'in g)){let a=M;for(let k=0;k<3;k++){const b=new Float32Array(N);for(let y=1;y<GH;y++)for(let x=1;x<GW;x++){const i=y*VW+x;b[i]=(a[i]*4+(a[i-1]+a[i+1]+a[i-VW]+a[i+VW])*2+a[i-VW-1]+a[i-VW+1]+a[i+VW-1]+a[i+VW+1])/16}a=b}M=a}
 dentro=new Uint8Array(N);px=new Float32Array(N);py=new Float32Array(N);for(let i=0;i<N;i++){dentro[i]=M[i]>.5;px[i]=i%VW;py[i]=i/VW|0}
 const en=(x,y)=>x>=0&&y>=0&&x<GW&&y<GH&&!!(dentro[y*VW+x]|dentro[y*VW+x+1]|dentro[(y+1)*VW+x]|dentro[(y+1)*VW+x+1]);celdas=[];muros=[];
 for(let y=1;y<GH-1;y++)for(let x=1;x<GW-1;x++)if(en(x,y)){const a=y*VW+x;celdas.push(a);if(!en(x,y-1))muros.push(a,a+1);if(!en(x,y+1))muros.push(a+VW+1,a+VW);if(!en(x-1,y))muros.push(a+VW,a);if(!en(x+1,y))muros.push(a+1,a+VW+1)}
 const X=px.slice(),Y=py.slice();for(let y=1;y<GH;y++)for(let x=1;x<GW;x++){const i=y*VW+x;if(dentro[i])continue;const gx=(M[i+1]-M[i-1])/2,gy=(M[i+VW]-M[i-VW])/2,q=gx*gx+gy*gy;if(q<1e-4)continue;const s=(.5-M[i])/q,l=Math.min(1.3,Math.hypot(gx,gy)*s)/(Math.hypot(gx,gy)*s||1);X[i]+=gx*s*l;Y[i]+=gy*s*l}px=X;py=Y};
/* ---- de la mancha al bulto ----
   La sombra dice que la superficie baja alejándose de la luz. Buscamos la altura h cuya
   pendiente se parece más a esa, con el contorno fijo a cero. Sin mancha, h = 0: un recorte.
   Hay muchas formas posibles para una misma mancha; esta es la más sencilla. */
let h=new Float32Array(N),lee='';const UX=.95,UY=.3,A=2.35;
const levanta=()=>{const f=F[fi],D0=tg.getImageData(0,0,W,H).data;let D=new Float32Array(N);for(let y=0;y<VH;y++)for(let x=0;x<VW;x++)D[y*VW+x]=1-D0[(Math.min(H-1,Math.round(y*CE))*W+Math.min(W-1,Math.round(x*CE)))*4]/255;
 for(let k=0;k<7;k++){const b=D.slice();for(let y=1;y<GH;y++)for(let x=1;x<GW;x++){const i=y*VW+x;if(!dentro[i])continue;let s=D[i]*2,q=2;for(const j of[i-1,i+1,i-VW,i+VW])if(dentro[j]){s+=D[j];q++}b[i]=s/q}D=b}
 const L=[],B=[],Q=[],V=[];for(let i=0;i<N;i++)if(dentro[i]){const y=(i/VW|0)*CE;let b=0,q=0;const v=[-1,-1,-1,-1];[[1,UX],[-1,-UX],[VW,UY],[-VW,-UY]].forEach(([o,u],k)=>{const j=i+o;if(!dentro[j]&&((o===-VW&&f.boca&&y<f.boca+12)||(o===VW&&f.base&&y>f.base-12)))return;q++;b+=A*u*(D[i]+(dentro[j]?D[j]:D[i]))/2;if(dentro[j])v[k]=j});L.push(i);B.push(b);Q.push(q);V.push(...v)}
 const z=new Float32Array(N+1),n=L.length;
 /* sobrerrelajación en damero */
 const par=[[],[]];for(let k=0;k<n;k++)par[(L[k]%VW+(L[k]/VW|0))&1].push(k);const w=1.93;
 for(let it=0;it<240;it++)for(const P of par)for(const k of P){const i=L[k],a=k*4;let s=B[k];for(let c=0;c<4;c++)if(V[a+c]>=0)s+=z[V[a+c]];z[i]+=w*(s/Q[k]-z[i])}
 const R=f.R/CE;let mas=0,men=0;h=new Float32Array(N);for(const i of L){const s=Math.sign(z[i]),a=Math.abs(z[i]),r=a<R?Math.sqrt(a*(2*R-a)):R+(a-R)*.25,p=Math.min(1,a/(R*.012));h[i]=s*(r*.8*p+a*.2)*(s<0?.75:1);s>0?mas+=h[i]:men-=h[i]}
 /* bordes libres: heredan la altura del vecino */
 for(let i=VW;i<N-VW;i++)if(!dentro[i]){const y=(i/VW|0)*CE;if(f.boca&&y<f.boca+4&&dentro[i+VW])h[i]=h[i+VW];if(f.base&&y>f.base-4&&dentro[i-VW])h[i]=h[i-VW]}
 mas/=n*R;men/=n*R;lee=mas+men<.12?'casi plana':men>mas*1.4?'hueca':men>mas*.35?'a medias':'bulto'};
/* ---- WebGL ---- */
const c=$('#c'),g=c.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});if(!g){$('#p').textContent='Este navegador no puede mostrar el relieve.';$('#sala').remove();throw 0}
const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o},P=g.createProgram();
g.attachShader(P,sh(g.VERTEX_SHADER,`#version 300 es
in vec3 p;in vec3 n;in vec2 t;uniform vec4 r;uniform vec2 e;uniform float m;out vec3 N;out vec2 T;out float K;
void main(){vec3 q=vec3(p.xy,p.z*m),k=normalize(vec3(n.xy*m,n.z));K=t.x<0.?1.:0.;
q=vec3(q.x*r.x+q.z*r.y,q.y,-q.x*r.y+q.z*r.x);q=vec3(q.x,q.y*r.z-q.z*r.w,q.y*r.w+q.z*r.z);k=vec3(k.x*r.x+k.z*r.y,k.y,-k.x*r.y+k.z*r.x);k=vec3(k.x,k.y*r.z-k.z*r.w,k.y*r.w+k.z*r.z);
N=k;T=abs(t);float w=1.-q.z*.16*m;gl_Position=vec4(q.xy*e,-q.z*.3*w,w);}`));
g.attachShader(P,sh(g.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec3 N;in vec2 T;in float K;uniform sampler2D s;uniform float m,b;out vec4 o;
float a(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(a(i),a(i+vec2(1,0)),f.x),mix(a(i+vec2(0,1)),a(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 n=normalize(N);vec2 q=T*vec2(500,600);float d=1.-texture(s,T).r,gr=v(q*.75)*.6+v(q*.22)*.4,nu=v(q*.035);
d=clamp(d+(gr-.5)*.34*smoothstep(0.,.35,d)*(1.-d*.5)+(nu-.5)*.2*d,0.,1.);vec3 pa=vec3(.985,.955,.885)-(gr-.5)*.03;
vec3 col=mix(pa,vec3(.17,.105,.08),pow(d,1.12)*.93);float l=max(0.,dot(n,normalize(vec3(-.72,.34,.6))));col*=mix(1.,.74+.26*l,m*.85);
vec3 ba=vec3(.72,.40,.27)*(.24+.86*l)+vec3(.05,.06,.09)*max(0.,n.x);ba+=pow(l,22.)*.1;col=mix(col,ba*(.96+gr*.08),b);if(K>.5)col=mix(vec3(.13,.085,.07),vec3(.17,.08,.05),b);o=vec4(col,1);}`));
g.linkProgram(P);g.useProgram(P);const U=n=>g.getUniformLocation(P,n),uR=U('r'),uE=U('e'),uM=U('m'),uB=U('b');
const tx=g.createTexture();g.bindTexture(g.TEXTURE_2D,tx);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);
const vb=g.createBuffer(),ib=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,vb);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);[['p',3,0],['n',3,12],['t',2,24]].forEach(([n,k,o])=>{const l=g.getAttribLocation(P,n);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,k,g.FLOAT,false,32,o)});g.enable(g.DEPTH_TEST);
let nI=0;const E=CE/300,G=.01;
const malla=()=>{const v=[],id=[],x=i=>(px[i]-GW/2)*E,y=i=>(GH/2-py[i])*E,u=i=>px[i]/GW||1e-5,w=i=>py[i]/GH,fz=i=>h[i]*E+G/2,bz=i=>(h[i]>0?-h[i]:h[i])*E-G/2;
 /* normales: suma de las caras, cosidas en el canto y alisadas */
 const nn=[0,1].map(k=>{const A=new Float32Array(N*3),z=k?bz:fz,s=k?-1:1,cara=(a,b,c)=>{const ax=x(b)-x(a),ay=y(b)-y(a),az=z(b)-z(a),bx=x(c)-x(a),by=y(c)-y(a),bb=z(c)-z(a),p=[(ay*bb-az*by)*s,(az*bx-ax*bb)*s,(ax*by-ay*bx)*s];for(const i of[a,b,c])for(let q=0;q<3;q++)A[i*3+q]+=p[q]};for(const a of celdas){cara(a,a+VW,a+1);cara(a+1,a+VW,a+VW+1)}return A});
 const norma=A=>{for(let i=0;i<N*3;i+=3){const l=Math.hypot(A[i],A[i+1],A[i+2]);if(l)for(let q=0;q<3;q++)A[i+q]/=l}};nn.forEach(norma);
 for(let i=VW;i<N-VW;i++){if(dentro[i]||!nn[0][i*3+2])continue;if(F[fi].boca&&Math.abs(h[i])>.01)continue;const al=Math.min(1,Math.max(Math.abs(h[i-1]),Math.abs(h[i+1]),Math.abs(h[i-VW]),Math.abs(h[i+VW]))/3);for(let q=0;q<3;q++){const a=nn[0][i*3+q],b=nn[1][i*3+q];nn[0][i*3+q]=a+b*al;nn[1][i*3+q]=b+a*al}}
 for(let v=0;v<3;v++)for(let k=0;k<2;k++){const A=nn[k],b=A.slice();for(const a of celdas)for(let q=0;q<3;q++){const s=(A[a*3+q]+A[a*3+3+q]+A[(a+VW)*3+q]+A[(a+VW)*3+3+q])/4;for(const i of[a,a+1,a+VW,a+VW+1])b[i*3+q]+=s*.5}norma(b);nn[k]=b}
 const idx=[new Int32Array(N).fill(-1),new Int32Array(N).fill(-1)];let n=0;
 const ver=(i,k)=>{if(idx[k][i]>=0)return idx[k][i];const A=nn[k];v.push(x(i),y(i),k?bz(i):fz(i),A[i*3],A[i*3+1],A[i*3+2],u(i),w(i));return idx[k][i]=n++};
 for(const a of celdas){const q=[a,a+1,a+VW,a+VW+1];const A=q.map(i=>ver(i,0)),B=q.map(i=>ver(i,1));id.push(A[0],A[2],A[1],A[1],A[2],A[3],B[0],B[1],B[2],B[1],B[3],B[2])}
 const f=F[fi];for(let k=0;k<muros.length;k+=2){const a=muros[k],b=muros[k+1],dx=x(b)-x(a),dy=y(b)-y(a),l=Math.hypot(dx,dy)||1,X=-dy/l,Y=dx/l,bo=f.boca&&Math.abs(dy)<Math.abs(dx)*.5&&py[a]*CE<f.boca+6&&py[b]*CE<f.boca+6?-1:1;for(const[i,z]of[[a,fz(a)],[b,fz(b)],[a,bz(a)],[b,bz(b)]])v.push(x(i),y(i),z,X,Y,0,u(i)*bo,w(i));id.push(n,n+1,n+2,n+1,n+3,n+2);n+=4}
 g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.DYNAMIC_DRAW);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(id),g.DYNAMIC_DRAW);nI=id.length};
let esc=1,cw=1,ch=1;const mide=()=>{cw=c.clientWidth;ch=c.clientHeight;const k=Math.min(2,devicePixelRatio||1);c.width=cw*k;c.height=ch*k;esc=Math.min(ch/620,cw/520);pide()};
let en=0;const pide=()=>{en||=requestAnimationFrame(cuadro)};let ta=0;
const cuadro=t=>{en=0;const dt=Math.min(40,t-ta||16);ta=t;let mas=false;
 if(auto){auto.t+=dt;const q=Math.min(1,auto.t/auto.d),s=q*q*(3-2*q);ang=auto.f?auto.f(q):auto.a+(auto.b-auto.a)*s;m=auto.m0+(auto.m1-auto.m0)*Math.min(1,s*(auto.m1?3.5:1));inc=auto.i0+(auto.i1-auto.i0)*Math.min(1,s*3);if(q>=1){const f=auto.fin;auto=null;f?.()}else mas=true}
 else if(modo&&!mano&&Math.abs(vang)>.0002){ang+=vang*dt;vang*=.95;mas=true}
 if(Math.abs(barro-barroV)>.004){barroV+=(barro-barroV)*.12;mas=true}else barroV=barro;
 if(sucia){g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,T);sucia=false}
 g.viewport(0,0,c.width,c.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniform4f(uR,Math.cos(ang),Math.sin(ang),Math.cos(inc),Math.sin(inc));g.uniform2f(uE,esc*600/cw,esc*600/ch);g.uniform1f(uM,m);g.uniform1f(uB,barroV);g.drawElements(g.TRIANGLES,nI,g.UNSIGNED_INT,0);if(mas)pide()};
/* ---- lo que se dice ---- */
const D={jarra:'La luz entra por la izquierda. Oscurece el lado al que no llega.',lee:{'casi plana':'Casi no hay sombra, así que sigue siendo un recorte de papel.','hueca':'La sombra está en el lado de la luz. Por eso se hunde, como un molde.','a medias':'Unas partes salen y otras se hunden. Cada sombra levanta lo que tiene al lado.','bulto':'Ese volumen lo has puesto tú, y no has dibujado ni una línea.'}};
const pinta=()=>{modo=0;$('#h').textContent='Mancha solo la sombra';$('#p').textContent=D.jarra;$('#gi').textContent='Gírala';$('#pinta').hidden=false;$('#ver').hidden=true;$('#ot').textContent='Otra forma';$('#p').textContent=F[fi].n==='tu limón'?'Este limón lo dibujaste tú. Dale sombra por la derecha.':D.jarra;$('#e').classList.remove('gira');mandos()};
const gira=()=>{const f=F[fi];levanta();malla();modo=1;vang=0;$('#h').textContent={'casi plana':'Papel','hueca':'Hacia dentro','a medias':'Un bulto raro','bulto':'Tiene bulto'}[lee];$('#p').textContent=D.lee[lee]+' Muévela con el dedo.';$('#gi').textContent='Seguir manchando';mandos();$('#pinta').hidden=true;$('#ver').hidden=false;$('#e').classList.add('gira');$('#k').hidden=true;const bien=lee==='bulto';
 /* si tiene bulto, da la vuelta entera para que se vea, y suena */
 if(bien)setTimeout(()=>{if(modo)window.Roce?.nota()},quieto?0:2000);if(quieto){ang=-.75;m=1;inc=.3;pide()}else{auto={t:0,d:bien?6200:4600,m0:0,m1:1,i0:0,i1:.3,f:q=>-1.15*Math.sin(Math.min(1,q/.42)*1.5708)*(q<.42?1:0)+(q>=.42?(-1.15+(bien?8.033:1.75)*(x=>x*x*(3-2*x))((q-.42)/.58)):0)};pide()}};
const vuelve=f=>{barro=0;$('#ba').setAttribute('aria-pressed',false);pinta();ang=Math.atan2(Math.sin(ang),Math.cos(ang));const fin=()=>{ang=inc=m=0;h.fill(0);malla();f?.();pide()};if(quieto){barroV=0;fin()}else{auto={t:0,d:700,a:ang,b:0,m0:m,m1:0,i0:inc,i1:0,fin};pide()}};
const nueva=s=>{silueta();limpia();if(s){tg.putImageData(s.d,0,0);hay=s.hay}h=new Float32Array(N);malla();sucia=true;$('#gi').disabled=!hay;pide()};
/* volver atrás: una foto de la mancha y de qué forma era, antes de cada trazo, de limpiar y de cambiar de forma. El ejemplo guarda aparte la tuya */
const pasos=[];let ej=null,turno=0;const foto=()=>({d:tg.getImageData(0,0,W,H),hay,fi}),
 mandos=()=>{const d=$('#de'),si=!modo&&!ej&&pasos.length>0;if(!si&&document.activeElement===d)c.focus({preventScroll:true});d.classList.toggle('va',si);$('#ej').textContent=ej?'Lo mío':'Ejemplo'},
 anota=()=>{pasos.push(foto());if(pasos.length>20)pasos.shift();mandos()},
 pon=s=>{const o=s.fi!==fi;fi=s.fi;nueva(s);if(o)pinta()},
 mio=()=>{turno++;dem=0;const s=ej;ej=null;if(s)pon(s);mandos()},
 deshaz=()=>{if(modo||auto||mano||ej||!pasos.length)return;pon(pasos.pop());mandos()},
 borra=()=>{mio();if(hay)anota();nueva()};
/* la forma manchada se cuelga en la pared (../cuelga.js): una foto pequeña, en tonos sobre papel. El ejemplo no, que no es tuyo */
let tc=0;const cuelga=()=>{clearTimeout(tc);tc=setTimeout(()=>{if(ej||!hay)return;const f=F[fi],w=150,H2=H/W*w,a=document.createElement('canvas');a.width=w;a.height=H2;const g=a.getContext('2d');g.scale(w/W,w/W);
  const sil=()=>{if(f.mask)g.drawImage(f.mask,0,0);else{g.fillStyle='#000';g.fill(new Path2D(f.d))}};sil();g.globalCompositeOperation='source-in';g.fillStyle='#f4ead2';g.fillRect(0,0,W,H);
  const m=document.createElement('canvas');m.width=w;m.height=H2;const q=m.getContext('2d');q.drawImage(T,0,0,w,H2);q.globalCompositeOperation='destination-in';q.drawImage(a,0,0);
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='multiply';g.drawImage(m,0,0);if(f.d){g.globalCompositeOperation='source-over';g.scale(w/W,w/W);g.strokeStyle='#33201a';g.lineWidth=9;g.stroke(new Path2D(f.d))}
  /* recortada a la figura, para que en el papelito se vea */
  const D=a.getContext('2d').getImageData(0,0,w,H2).data;let x0=w,x1=0,y0=H2,y1=0;for(let i=3;i<D.length;i+=4)if(D[i]){const x=(i>>2)%w,y=(i>>2)/w|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(x1<=x0||y1<=y0)return;const r=document.createElement('canvas');r.width=x1-x0+1;r.height=y1-y0+1;r.getContext('2d').drawImage(a,-x0,-y0);
  const de={jarra:'la jarra',pera:'la pera','limón':'el limón'}[f.n]||f.n;try{Cuelga.pon('sin-linea',{de,img:r.toDataURL('image/webp',.86)})}catch{}},600)};
$('#de').onclick=()=>{deshaz();cuelga()};
$('#gi').onclick=()=>{if(auto&&!modo)return;modo?vuelve():gira()};$('#li').onclick=()=>modo?vuelve(borra):auto||borra();
const otra=()=>{mio();if(hay)anota();fi=(fi+1)%F.length;nueva();pinta()};$('#ot').onclick=()=>{if(auto&&!modo)return;modo?vuelve(otra):otra()};$('#ba').onclick=e=>{barro=barro?0:1;e.target.setAttribute('aria-pressed',!!barro);pide()};
const bs=[...document.querySelectorAll('[data-n]')];bs.forEach(b=>b.onclick=()=>{nivel=+b.dataset.n;bs.forEach(o=>o.setAttribute('aria-pressed',o===b))});
/* ejemplo: media tinta y luego sombra, siguiendo la forma. El mismo botón devuelve lo tuyo */
$('#ej').onclick=()=>{if(auto)return;if(ej)return mio();ej=foto();mandos();nueva();const tu=++turno,P=F[fi].ej,J=[];for(const[dx,r,n]of[[8,40,.45],[55,48,.45],[62,42,.88],[105,50,.88]])for(let k=1;k<P.length;k++)for(let q=0;q<6;q++){const p=t=>[P[k-1][0]+(P[k][0]-P[k-1][0])*t+dx,P[k-1][1]+(P[k][1]-P[k-1][1])*t];J.push([p(q/6),p((q+1)/6),r,n])}
 if(F[fi].n==='jarra')for(const[a,b]of[[[380,128],[430,170]],[[430,170],[436,240]],[[436,240],[390,325]]])J.push([a,b,20,.8]);
 if(quieto){J.forEach(j=>linea(...j));pide();return}const paso=()=>{if(tu!==turno)return;for(let k=0;k<2&&dem<J.length;k++)linea(...J[dem++]);pide();if(dem<J.length)requestAnimationFrame(paso);else dem=0};paso()};
/* ---- mano y teclado ---- */
/* con el dedo sobre la figura manda la figura; por los lados, la página baja. Al manchar, la figura es la silueta y un dedo más */
const enFigura=e=>Math.abs(e.clientX-c.getBoundingClientRect().left-cw/2)<esc*190,
 enSilueta=([x,y])=>{const r=14/esc;for(let k=0;k<17;k++){const q=k&&(k<9?r/2:r),a=k*.7854,X=Math.round((x+Math.cos(a)*q)/CE),Y=Math.round((y+Math.sin(a)*q)/CE);if(X>=0&&Y>=0&&X<VW&&Y<VH&&dentro[Y*VW+X])return true}return false};
c.addEventListener('touchstart',e=>{const t=e.touches[0];if(e.touches.length===1&&(modo?enFigura(t):!auto&&enSilueta(sitio(t))))e.preventDefault()},{passive:false});
/* antes de un trazo. Tocar el ejemplo devuelve lo tuyo; si no tenías nada, se sigue desde él */
let mano=null;const toca=()=>{if(ej){if(ej.hay){mio();return false}turno++;dem=0;ej=null}anota();return true};const sitio=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left-cw/2)/esc+W/2,(e.clientY-b.top-ch/2)/esc+H/2]},radio=e=>(e.pointerType==='pen'&&e.pressure?18+e.pressure*44:40);
c.addEventListener('pointerdown',e=>{if(mano||e.button)return;if(auto&&!modo)return;e.preventDefault();c.focus({preventScroll:true});$('#k').hidden=true;$('#e').classList.remove('tec');try{c.setPointerCapture(e.pointerId)}catch{}
 if(auto){auto=null;m=1;inc=.3}vang=0;mano={id:e.pointerId,p:sitio(e),x:e.clientX,y:e.clientY,t:e.timeStamp,f:enFigura(e)};if(!modo&&enSilueta(mano.p)){if(!toca()){mano=null;return}mano.n=1;linea(mano.p,mano.p,radio(e),nivel);pide()}});
c.addEventListener('pointermove',e=>{if(e.pointerId!==mano?.id)return;if(modo){if(e.pointerType==='touch'&&!mano.f)mano.y=e.clientY;const d=(e.clientX-mano.x)*.011;ang+=d;inc=Math.max(-.5,Math.min(.95,inc+(e.clientY-mano.y)*.006));vang=vang*.5+.5*d/Math.max(8,e.timeStamp-mano.t);mano.x=e.clientX;mano.y=e.clientY;mano.t=e.timeStamp}else for(const q of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const p=sitio(q);if(enSilueta(p)||enSilueta(mano.p)){if(!mano.n){if(!toca()){mano=null;return}mano.n=1}linea(mano.p,p,radio(q),nivel);window.Roce?.pasa(Math.hypot(p[0]-mano.p[0],p[1]-mano.p[1])/12,1300)}mano.p=p}pide()});
for(const n of['pointerup','pointercancel'])c.addEventListener(n,e=>{if(e.pointerId===mano?.id){if(e.timeStamp-mano.t>90)vang=0;mano=null;pide();cuelga()}});
let cur=[330,300],baja=false;c.addEventListener('keydown',e=>{if(e.key==='z'||e.key==='Z'){e.preventDefault();baja=false;$('#k').style.background='';deshaz();cuelga();return}const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d&&e.key!==' '||auto&&!modo)return;e.preventDefault();$('#e').classList.add('tec');if(modo){if(d){if(auto){auto=null;m=1;inc=.3}ang+=d[0]*.09;inc=Math.max(-.5,Math.min(.95,inc+d[1]*.06));pide()}return}
 const a=cur;if(d)cur=[Math.max(0,Math.min(W,cur[0]+d[0]*12)),Math.max(0,Math.min(H,cur[1]+d[1]*12))];else if(baja)baja=false;else{if(!toca())return;baja=true}if(baja)linea(a,cur,40,nivel);const k=$('#k');k.hidden=false;k.style.background=baja?'#97381f':'';k.style.left=cw/2+(cur[0]-W/2)*esc+'px';k.style.top=ch/2+(cur[1]-H/2)*esc+'px';if(baja||e.key===' ')cuelga();pide()});c.addEventListener('blur',()=>{baja=false;$('#k').hidden=true});
silueta();limpia();malla();pinta();new ResizeObserver(mide).observe(c);mide();
}
