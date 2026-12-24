/* Alguien en la habitación. Se arrastra el sillón por un cuarto vacío; la luz y la sombra se calculan en directo.
   La persona es un relieve pintado: cada punto sabe hacia dónde mira y a qué distancia está. Para la sombra
   hay además un volumen pequeño (64 × 60 × 76) que dice, en cada sitio, cuánto falta para tocar la figura. */
{
const $=s=>document.querySelector(s),J=window.Juego,{calma}=J,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const sala=$('#cuarto'),cv=$('#cuarto canvas'),otro=$('#gira'),fin=$('#deja-cuarto'),asa=$('#asa-sillon'),asaL=$('#asa-limon2'),asaF=$('#asa-llama');
/* cámara: la misma que en taller/figura */
const nn=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],D=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const co=[0,2.5,5.8],ad=nn([0,-1.88,-6]),de=nn(X(ad,[0,1,0])),ar=X(de,ad),VP=[-.135,.155,-.19,.15],MODOS={alta:[-.20,.20,-.375,.375],ancha:[-.459,.459,-.27,.27]},ZP=-1.7,RL=.062;
const n3=v=>`vec3(${v.map(x=>x.toFixed(6))})`;
const VS=`#version 300 es
in vec2 p;out vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler3D;in vec2 u;out vec4 o;
uniform sampler2D CO,RE,TZ,PC,PR,PM,PS;uniform sampler3D VO;
uniform vec4 E,V;uniform vec3 P,L,M;uniform float gi,fu,llama,asp;/* E: trozo del cuadro que se ve; V: su ventana; P: el sillón; gi: ±1, hacia qué lado mira; M: el limón */
const vec3 co=${n3(co)},ad=${n3(ad)},de=${n3(de)},ar=${n3(ar)};const vec4 VP=vec4(${VP.map(v=>v.toFixed(4))});
const vec3 tinte=vec3(1.25,.93,.60),lo=vec3(-.80,0.,-.75),ta=vec3(1.6,1.5,1.9);
vec3 li(vec3 c){return pow(c,vec3(2.2));}
float vol(vec3 q){return texture(VO,(q-lo)/ta).r*.45-.10;}
/* de 0 (sombra) a 1: se camina desde el punto hacia la llama, dentro de la caja de la figura */
float sombra(vec3 p,float t0,float bl){vec3 a=p-P,l=L-p;a.x*=gi;l.x*=gi;float D=length(l);l/=D;vec3 i=1./(l+sign(l)*1e-5+1e-6),s=(lo-a)*i,e=(lo+ta-a)*i,mi=min(s,e),ma=max(s,e);
  float t=max(max(mi.x,mi.y),max(mi.z,t0)),f=min(min(ma.x,ma.y),min(ma.z,D)),r=1.;
  for(int k=0;k<34;k++){if(t>=f)break;float h=vol(a+l*t);r=min(r,.5+h*bl/(t*.55+.25));if(r<.02)return 0.;t+=clamp(h,.022,.20);}
  r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float sombraM(vec3 p,vec3 l,float D){vec3 a=M-p;float t=dot(a,l);if(t<0.||t>D)return 1.;return smoothstep(.7,1.35,length(a-l*t)/${RL});}
float hueco(vec3 p,vec3 n){if(any(greaterThan(abs(p-P-vec3(0,.6,.2)),vec3(1.25,1.3,1.5))))return 1.;float s=0.,w=1.;for(int k=1;k<4;k++){float h=.07*float(k)*float(k)*.6+.03;vec3 q=p+n*h-P;q.x*=gi;vec3 c=clamp(q,lo+.013,lo+ta-.013);s+=max(h*1.5-(vol(c)+length(q-c)),0.)*w;w*=.55;}return clamp(1.-s*3.4,.12,1.);}
vec3 luz(vec3 p,vec3 n,float ao,float t0,bool propia){vec3 l=L-p;float D=length(l);l/=D;float k=max(dot(n,l),0.);if(k>0.){k*=fu/pow(sqrt(D*D+.35),2.1);k*=sombra(p+n*(propia?.06:.012),t0,propia?5.:9.);k*=sombraM(p,l,D);}
  /* rebote: lo que devuelven el suelo y la pared cerca de la llama */
  float re=.05/(1.+D*D*.5);return tinte*k+vec3(.040,.052,.062)*ao*(.62+.38*n.y)+vec3(.085,.036,.012)*ao*max(.5-n.y*.5,0.)+tinte*re*ao;}
void suelo(vec2 q,out vec3 p,out vec3 n){vec3 r=ad+de*mix(V.x,V.y,q.x)+ar*mix(V.w,V.z,q.y);float a=(${ZP}-co.z)/r.z,b=r.y<0.?-co.y/r.y:1e5;if(a<b){p=co+r*a;n=vec3(0,0,1);}else{p=co+r*b;n=vec3(0,1,0);}}
float rel(sampler2D t,vec2 q,vec2 e,vec2 d){return clamp(1.+((texture(t,q+vec2(e.x,0)).r-texture(t,q-vec2(e.x,0)).r)*d.x+(texture(t,q+vec2(0,e.y)).r-texture(t,q-vec2(0,e.y)).r)*d.y)*.55,.72,1.4);}
vec2 enpant(vec3 p){vec3 v=p-co;float z=dot(v,ad);return vec2(dot(v,de),dot(v,ar))/z;}
void main(){vec2 w=E.xy+u*E.zw,s=vec2(mix(V.x,V.y,w.x),mix(V.w,V.z,w.y)),lp=enpant(L);
  /* el sillón, como una pintura recortada que se agranda al acercarse */
  vec2 a=enpant(P),a0=enpant(vec3(0));float z=dot(P-co,ad),z0=dot(-co,ad),k=z/z0;vec2 q=(s-a)*k;q.x*=gi;q+=a0;q=vec2((q.x-VP.x)/(VP.y-VP.x),(VP.w-q.y)/(VP.w-VP.z));
  float m=0.;vec4 si=vec4(0);if(all(greaterThan(q,vec2(.002)))&&all(lessThan(q,vec2(.998)))){si=texture(PS,q);m=smoothstep(.38,.62,si.b);si.r=texelFetch(PS,ivec2(q*vec2(textureSize(PS,0))),0).r;}
  vec3 r=ad+de*s.x+ar*s.y,c=vec3(0);
  /* el limón, por delante o por detrás */
  vec3 dl=normalize(r),b=(co-M)/vec3(1.28,1.,1.),dd=dl/vec3(1.28,1.,1.);float A=dot(dd,dd),B=dot(b,dd),Q=B*B-A*(dot(b,b)-${RL*RL}),tl=(-B-sqrt(max(Q,0.)))/A;bool hl=Q>0.;
  float hf=(5.+si.r*2.)*(z/z0);if(hl&&m>.5&&tl*dot(dl,ad)>hf)hl=false;
  if(m<1.||hl){vec2 g=texture(TZ,w).rg*255.-128.;ivec2 ts=textureSize(TZ,0);g=(floor(texelFetch(TZ,ivec2(w*vec2(ts)),0).rg*255.+.5)-128.)/vec2(ts);vec3 p,n,p2,n2;suelo(w,p,n);suelo(w+g,p2,n2);if(n2.y!=n.y)p2=p;p2=mix(p,p2,.6);
    float ao=hueco(p2,n)*(n.y>.5?mix(.45,1.,smoothstep(0.,.35,p.z-(${ZP}))):mix(.55,1.,smoothstep(0.,.4,p.y)));if(n.y>.5)ao*=1.-.65*exp(-dot(p.xz-M.xz,p.xz-M.xz)*170.);
    c=li(texture(CO,w).rgb)*luz(p2,n,ao,.0,false)*rel(RE,w,1./vec2(textureSize(RE,0)),vec2(sign(lp.x-s.x)*.8,-.6));}
  if(m>0.){vec3 n=normalize(texture(PM,q).rgb*2.-1.),f=co+(ad+de*mix(VP.x,VP.y,q.x)+ar*mix(VP.w,VP.z,q.y))*(5.+si.r*2.);n.x*=gi;f.x*=gi;f+=P;
    vec3 h=li(texture(PC,q).rgb)*luz(f,n,si.g,.05,true)*rel(PR,q,1./vec2(textureSize(PR,0)),vec2(sign(lp.x-s.x)*.8*gi,-.6));c=mix(c,h,m);}
  if(hl){vec3 p=co+dl*tl,n=normalize((p-M)/vec3(1.6,1.,1.));n=normalize(floor(n*4.5+.5)/4.5+n);float v=fract(sin(dot(floor(n.xy*5.),vec2(12.9,78.2)))*43758.5);vec3 h=mix(vec3(.82,.60,.04),vec3(.93,.74,.08),v)*luz(p,n,.55+.45*n.y,.02,false);c=mix(c,h,smoothstep(0.,.00045,Q/A));}
  /* la llama */
  if(llama>.01){vec2 d=(s-lp)*vec2(1.,1.);d*=dot(L-co,ad);float y=d.y+.015,g=length(d);c+=vec3(1.,.55,.20)*.16*llama*exp(-g*g*26.);float w2=.034*smoothstep(-.065,-.01,y)*(1.-smoothstep(-.01,.125,y));float f=smoothstep(1.,.35,abs(d.x)/max(w2,1e-4))*step(1e-4,w2);c=mix(c,mix(vec3(1.6,.75,.22),vec3(3.2,2.6,1.7),smoothstep(.11,-.02,y)),f*llama);}
  c=1.-exp(-c*1.55);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1);}`;

/* ---- estado ---- */
let g,U,tx={},modo='',listo=false,on=false,W=1,H=1,E=[0,0,1,1],escala=1,T=0,lentos=0,buenos=0,tocado=false,movido=0;
const s={p:[.1,-.15],q:[.1,-.15],v:[0,0],gi:1,gm:1},M={p:[.62,.75],q:[.62,.75]};let L=[-1,1.5],LQ=[-1,1.5],viva=1,vq=1;const ZL=.95;
const V=()=>MODOS[modo];
const punto=(x,y)=>{const v=V(),a=E[0]+x/W*E[2],b=E[1]+y/H*E[3];const X=v[0]+(v[1]-v[0])*a,Y=v[3]+(v[2]-v[3])*b;return ad.map((k,i)=>k+de[i]*X+ar[i]*Y)};
const enSuelo=(x,y)=>{const r=punto(x,y),t=r[1]<-.05?-co[1]/r[1]:60;return[co[0]+r[0]*t,co[2]+r[2]*t]};
const pant=p=>{const d=p.map((k,i)=>k-co[i]),z=D(d,ad),v=V();return[((D(d,de)/z-v[0])/(v[1]-v[0])-E[0])/E[2]*W,((v[3]-D(d,ar)/z)/(v[3]-v[2])-E[1])/E[3]*H,z]};
const ancho=()=>{const a=punto(0,H*.62),b=punto(W,H*.62);return b[0]/ad[2]*0+Math.abs(b[0])*6.1};/* media anchura visible, a la altura del sillón */
const topes=()=>({x:ancho()+.45,z0:-.80,z1:1.55});

/* ---- pintar ---- */
const mapa=async f=>createImageBitmap(await(await fetch('cuarto/'+f+'.webp')).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
const UN={CO:0,RE:1,TZ:2,PC:3,PR:4,PM:5,PS:6,VO:7};
const sube=(u,i,lin=true)=>{g.activeTexture(g.TEXTURE0+u);tx[u]??=g.createTexture();g.bindTexture(g.TEXTURE_2D,tx[u]);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,i);const f=lin?g.LINEAR:g.NEAREST;for(const n of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,n,f);for(const n of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,n,g.CLAMP_TO_EDGE)};
async function empieza(){g=cv.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!g)return false;
  const Q=g.createProgram();for(const[t,c]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const h=g.createShader(t);g.shaderSource(h,c);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(h));g.attachShader(Q,h)}
  g.bindAttribLocation(Q,0,'p');g.linkProgram(Q);g.useProgram(Q);const c={};U=n=>c[n]??=g.getUniformLocation(Q,n);for(const n in UN)g.uniform1i(U(n),UN[n]);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const[pc,pr,pm,ps,vo]=await Promise.all(['persona-color','persona-relieve','persona-mira','persona-sitio','volumen'].map(mapa));sube(3,pc);sube(4,pr);sube(5,pm);sube(6,ps);
  /* el volumen llega en láminas, ocho por fila */
  const k=document.createElement('canvas');k.width=vo.width;k.height=vo.height;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(vo,0,0);const d=x.getImageData(0,0,k.width,k.height).data,v=new Uint8Array(64*60*76);
  for(let z=0;z<76;z++)for(let y=0;y<60;y++)for(let i=0;i<64;i++)v[(z*60+y)*64+i]=d[(((z/8|0)*60+y)*k.width+(z%8)*64+i)*4];
  g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_3D,g.createTexture());g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage3D(g.TEXTURE_3D,0,g.R8,64,60,76,0,g.RED,g.UNSIGNED_BYTE,v);for(const n of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_3D,n,g.LINEAR);for(const n of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T,g.TEXTURE_WRAP_R])g.texParameteri(g.TEXTURE_3D,n,g.CLAMP_TO_EDGE);return true}
let pidiendo='';async function escenario(){const n=W/H>1?'ancha':'alta';if(n===modo||n===pidiendo)return;pidiendo=n;const[a,b,c]=await Promise.all(['color','relieve','trazo'].map(k=>mapa(n+'-'+k)));if(pidiendo!==n)return;sube(0,a);sube(1,b);sube(2,c,false);modo=n;pidiendo='';encaja();if(!listo){listo=true;coloca()}J.pide()}
function encaja(){if(!modo)return;const v=V(),a=(v[1]-v[0])/(v[3]-v[2]),b=W/H;/* llena la pantalla; si sobra alto, se quita más de pared que de suelo */
  E=b>a?[0,(1-a/b)*.45,1,a/b]:[(1-b/a)/2,0,b/a,1];const m=.006;E=[E[0]+E[2]*m,E[1]+E[3]*m,E[2]*(1-2*m),E[3]*(1-2*m)]}
function mide(){W=cv.clientWidth||1;H=cv.clientHeight||1;const d=Math.min(devicePixelRatio||1,2)*escala,w=Math.round(W*d),h=Math.round(H*d);if(w!==cv.width||h!==cv.height){cv.width=w;cv.height=h}encaja();escenario()}
function dibuja(){if(!listo)return;const lx=L[0]+(calma?0:.012*Math.sin(T*2.3)+.008*Math.sin(T*7.1)),ly=L[1]+(calma?0:.012*Math.sin(T*3.1));g.viewport(0,0,cv.width,cv.height);g.uniform4f(U('E'),...E);g.uniform4f(U('V'),...V());g.uniform3f(U('P'),s.p[0],0,s.p[1]);g.uniform3f(U('L'),lx,ly,ZL);g.uniform3f(U('M'),M.p[0],RL,M.p[1]);
  g.uniform1f(U('gi'),s.gi);g.uniform1f(U('fu'),5.2*(calma?1:1+.045*Math.sin(T*8.3)+.035*Math.sin(T*21+1)+.03*Math.sin(T*3.1)));g.uniform1f(U('llama'),viva);g.drawArrays(g.TRIANGLES,0,3)}

/* ---- lo que se ve, en una frase ---- */
Object.assign(J.frases,{
  rCentro:'En el centro. Parece que va a dar una noticia.',rAire:'A un lado. El cuarto se ha hecho más grande.',rLejos:'Al fondo. Ahora manda el suelo.',rCerca:'Tan cerca que casi hay que pedirle permiso.',
  rCorta:'Se sale del cuadro. Estaba antes de que llegaras.',rFuera:'Se ha ido. Queda un cuarto y alguien al lado.',rEspalda:'De espaldas a la luz. Ya no se le ve la cara.',rRincon:'Arrinconado. Nadie lo ha castigado.',
  rLimon:'El limón, a sus pies. No parecen conocerse.',rLimonLejos:'Cada uno en su lado. El suelo se queda en medio.',rSombra:'La sombra ocupa más que quien la hace.'});
function lee(){if(!movido)return null;const c=pant([s.p[0],.6,s.p[1]]),e=pant([s.p[0]+.55,.6,s.p[1]])[0]-c[0],x=c[0]/W,fu=Math.max(0,e-c[0],c[0]+e-W)/(2*e),ml=pant([M.p[0],RL,M.p[1]]),dm=Math.hypot(M.p[0]-s.p[0],M.p[1]-s.p[1]-.4),vis=ml[0]>0&&ml[0]<W;
  if(fu>.93)return'rFuera';if(fu>.22)return'rCorta';if(dm<.62&&ultimo==='limon')return'rLimon';if(ultimo==='limon'&&vis&&dm>1.35)return'rLimonLejos';if(s.p[1]>ZL+.15)return'rEspalda';if(s.p[1]>.95)return'rCerca';
  if(s.p[1]<-.55)return Math.abs(x-.5)>.2?'rRincon':'rLejos';if(ultimo==='luz'&&L[1]<.75)return'rSombra';return Math.abs(x-.5)<.09?'rCentro':'rAire'}

/* ---- mover ---- */
let ultimo='',mano=null,t0=0;
const quien=(x,y,h)=>{const l=pant([M.p[0],RL,M.p[1]]),r=Math.max(18,h?30:0);if(Math.hypot(x-l[0],y-l[1])<r)return'limon';const c=pant([s.p[0],.66,s.p[1]]),e=pant([s.p[0]+.62,.66,s.p[1]])[0]-c[0];return Math.abs(x-c[0])<e&&Math.abs(y-c[1])<e*1.25?'sillon':'luz'};
const pon=(o,x,z)=>{const t=topes();if(o===s)o.q=[lim(x,-t.x-.35,t.x+.35),lim(z,t.z0,t.z1)];else{o.q=[lim(x,-t.x+.45,t.x-.45),lim(z,ZP+.12,2.1)]}};
/* el limón no atraviesa el sillón: rueda a un lado */
const aparta=()=>{const dx=(M.q[0]-s.q[0])/.56,dz=(M.q[1]-s.q[1]-.06)/.66,d=Math.hypot(dx,dz);if(d<1){const k=1/Math.max(d,.05);const t=topes();let x=s.q[0]+dx*k*.56,z=s.q[1]+.06+dz*k*.66;if(z<ZP+.12){z=s.q[1]+.75}M.q=[lim(x,-t.x+.45,t.x-.45),lim(z,ZP+.12,2.1)]}};
const luzA=(x,y)=>{const r=punto(x,y),t=(ZL-co[2])/r[2];LQ=[co[0]+r[0]*t,lim(co[1]+r[1]*t,.28,2.6)]};
const toca=q=>{tocado=true;ultimo=q;movido++;J.habla();J.pide()};
cv.addEventListener('pointerdown',e=>{if(e.button>0||mano||!listo)return;const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,q=quien(x,y,e.pointerType==='touch');try{cv.setPointerCapture(e.pointerId)}catch{}
  const o=q==='sillon'?s:q==='limon'?M:null,f=enSuelo(x,y);mano={id:e.pointerId,q,o,x,y};if(!tocado)s.q=[...s.p];if(o){const a=pant([o.p[0],0,o.p[1]]);mano.dx=a[0]-x;mano.dy=a[1]-y}toca(q);if(q==='luz'){vq=1;luzA(x,y-(e.pointerType==='touch'?46:0));mano.sube=e.pointerType==='touch'?46:0}});
cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;if(!mano){if(listo&&e.pointerType==='mouse')cv.style.cursor=quien(x,y)==='luz'?'default':'grab';return}if(mano.id!==e.pointerId)return;
  if(mano.o){const f=enSuelo(x+mano.dx,y+mano.dy);pon(mano.o,...f);aparta()}else luzA(x,y-mano.sube);J.pide()});
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(mano?.id===e.pointerId){mano=null;J.pide()}});
const FL={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
for(const[b,o,q]of[[asa,s,'sillon'],[asaL,M,'limon']])b.addEventListener('keydown',e=>{const d=FL[e.key];if(!d)return;e.preventDefault();if(!tocado)s.q=[...s.p];toca(q);pon(o,o.q[0]+d[0]*.14,o.q[1]+d[1]*.16);aparta()});
asaF.addEventListener('keydown',e=>{const d=FL[e.key];if(!d)return;e.preventDefault();toca('luz');const p=pant([...LQ,ZL]);luzA(lim(p[0]+d[0]*W*.05,8,W-8),lim(p[1]+d[1]*H*.05,8,H-8))});
otro.addEventListener('click',()=>{toca('sillon');s.gm*=-1});
function coloca(){const t=ancho();s.p=[t*.05,-.10];s.q=[...s.p];s.v=[0,0];s.gi=s.gm=1;M.p=[t*.70,.95];M.q=[...M.p];luzA(W*.13,H*.34);L=[...LQ];viva=1;vq=1;t0=0;aparta();M.p=[...M.q]}
const asas=()=>{const c=pant([s.p[0],.66,s.p[1]]),e=pant([s.p[0]+.6,.66,s.p[1]])[0]-c[0],l=pant([M.p[0],RL,M.p[1]]);asa.style.cssText=`left:${c[0]}px;top:${c[1]}px;width:${e*2}px;height:${e*2.5}px`;asaL.style.cssText=`left:${l[0]}px;top:${l[1]}px;width:44px;height:44px`;const f=pant([...L,ZL]);asaF.style.cssText=`left:${f[0]}px;top:${f[1]}px;width:44px;height:60px`};
J.antes.push(dt=>{if(!on||!listo)return;const h=Math.min(dt,50)/1000;T+=h;t0+=h;
  /* mientras nadie lo toca, el sillón se pasea un poco */
  if(!tocado&&!calma){const c=(t0-1.6)%7,a=ancho();s.q=t0<1.6||c>5?[a*.05,-.10]:c<2.5?[a*.52,-.45]:[-a*.45,.45];}
  /* pesa: arranca y frena con calma */
  if(calma){s.p=[...s.q];M.p=[...M.q];L=[...LQ];viva=vq}else{const k=1-Math.exp(-h*(mano?.o===s?11:tocado?7:1.7)),m=1-Math.exp(-h*14),l=1-Math.exp(-h*9);s.p=s.p.map((v,i)=>v+(s.q[i]-v)*k);M.p=M.p.map((v,i)=>v+(M.q[i]-v)*m);L=L.map((v,i)=>v+(LQ[i]-v)*l);viva+=(vq-viva)*(1-Math.exp(-h*(vq?11:2.4)))}
  s.gi=s.gm;J.vivo=false;
  /* si el aparato no llega, menos puntos */
  if(!calma){if(dt>30){buenos=0;if(++lentos>14&&escala>.45){escala*=.84;lentos=0;mide()}}else{lentos=Math.max(0,lentos-1)}}
  dibuja();asas()});
const sale=()=>{on=false;sala.hidden=true;J.mesa()};
fin.addEventListener('click',sale);
let hecho=null;
J.habitacion=()=>{sala.hidden=false;on=true;tocado=false;movido=0;ultimo='';document.body.classList.add('fijo');J.parte('cuarto',lee,'Alguien en una habitación. Mueve el sillón, o la llama.');
  hecho??=empieza().catch(()=>false);hecho.then(b=>{if(!b){J.di('Este cuarto no se puede pintar en este aparato.');return}mide();if(listo)coloca();J.pide()});asa.focus({preventScroll:true})};
new ResizeObserver(()=>{if(on&&g){mide();if(listo){pon(s,...s.q);pon(M,...M.q)}J.pide()}}).observe(sala);
window.pruebaCuarto=()=>!listo?{listo}:({listo,s:s.p,M:M.p,L,modo,E,sillon:pant([s.p[0],.66,s.p[1]]),limon:pant([M.p[0],RL,M.p[1]]),escala,ancho:ancho()});
}
