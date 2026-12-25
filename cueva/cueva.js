/* La pared de la cueva: una antorcha que se mueve, un relieve que solo sale con luz de lado y un carbón.
   La altura de la roca, el color y las pinceladas vienen de roca/ (las hace taller/pared.mjs). Aquí se calcula la luz en directo:
   cada pincelada toma una sola, la de su centro, y por eso las sombras avanzan a brochazos. */
{
const $=s=>document.querySelector(s),lim=(v,a,b)=>v<a?a:v>b?b:v,mez=(a,b,t)=>a+(b-a)*t,sua=(a,b,v)=>{v=lim((v-a)/(b-a),0,1);return v*v*(3-2*v)},calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* bis: dónde está el bisonte (x, y, tamaño), en puntos de la pared. Los mismos números que en el taller. mira: qué altura de la pared queda en el centro */
const PARED={ancha:{W:1600,H:1000,bis:[360,135,590],mira:.44},alta:{W:1000,H:1800,bis:[140,600,480],mira:.475}},ALTO=.5;

const VS=`#version 300 es
in vec2 p;uniform vec4 E;out vec2 u;void main(){vec2 q=p*.5+.5;u=E.xy+vec2(q.x,1.-q.y)*E.zw;gl_Position=vec4(p,0,1);}`;
/* primera pasada: cuánta luz llega. Las medidas van en miles de puntos y z sale hacia quien mira */
const LUZ=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D Z,Q;uniform vec2 t;uniform vec3 L;uniform float fuerza,saca;
float al(vec2 q){return texture(Z,q).r;}
vec2 mira(vec2 q){vec2 e=vec2(3.)/t,m=t/1000.;float z=al(q);vec3 p=vec3(q*m,z),n=normalize(vec3(saca,saca,1.)*vec3(-(al(q+vec2(e.x,0))-al(q-vec2(e.x,0)))/.006,-(al(q+vec2(0,e.y))-al(q-vec2(0,e.y)))/.006,1.));
  vec3 l=L-p;float D=length(l);l/=D;float k=max(dot(n,l),0.)*fuerza/pow(D*D+.03,.85);
  /* sombra: se camina de la roca a la llama y se mira si algo se pone delante */
  if(k>.002){float s=1.;for(int i=1;i<27;i++){float f=float(i)/27.;f*=f;float d=f*D;vec3 a=p+l*d;float h=a.z-al(a.xy/m)+.0035;s=min(s,1.+h/(d*.085+.004));if(s<=0.)break;}k*=mix(mix(.62,.06,smoothstep(.35,1.1,saca)),1.,smoothstep(0.,1.,s));}
  float b=pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),34.)*min(k,1.);return vec2(k,b);}
void main(){ivec2 s=textureSize(Q,0),i=clamp(ivec2(u*vec2(s)),ivec2(0),s-1);vec2 c=floor(texelFetch(Q,i,0).rg*255.+.5)-128.;
  vec2 r=mix(mira(u),mira((vec2(i)+.5+c)/vec2(s)),.8);o=vec4(sqrt(r.x/6.),sqrt(r.y),0,1);}`;
/* segunda: color, relieve del óleo, carbón y la antorcha */
const FIN=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D C,O,I,K;uniform vec2 t,P,pie;uniform vec4 V;uniform float viva,tiempo,pasa;
float az(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+1.),f.x),f.y);}
vec3 li(vec3 c){return pow(c,vec3(2.2));}
float ol(vec2 q){return texture(O,q).r*3.2;}
/* la llama, en su sitio: x de lado, y hacia arriba, 1 de alto más o menos */
float fuego(vec2 q){float y=q.y+.16,v=tiempo*2.1;if(y<0.||y>1.7)return 0.;
  q.x+=(ru(vec2(y*2.3-v,3.+tiempo*.3))-.5)*.62*y+(ru(vec2(y*6.-v*1.9,9.))-.5)*.17*y;
  float a=.42*pow(smoothstep(0.,.34,y),.7)*pow(max(1.-y/1.45,0.),.72),d=1.-abs(q.x)/max(a,.001);
  return d*.9+.15-(ru(vec2(q.x*7.,y*3.4-v*1.6))-.32)*1.25*smoothstep(.12,.9,y);}
void main(){vec2 e=1./t,m=t/1000.,v=(P-u)*m;vec3 l=normalize(vec3(v/max(length(v),.1)*min(1.,length(v)*2.6),.55));
  vec2 s=texture(I,(u-V.xy)/V.zw).rg;s*=s;s.x*=6.;vec3 a=li(texture(C,u).rgb);
  vec3 n=normalize(vec3((ol(u-vec2(e.x,0))-ol(u+vec2(e.x,0)))*.5,(ol(u-vec2(0,e.y))-ol(u+vec2(0,e.y)))*.5,1));float r=.5+.5*min(max(dot(n,l),0.)/l.z,1.9);
  /* el carbón se agarra a lo que sobresale y deja limpio el surco */
  float k=texture(K,u).r,g=texture(O,u).r*.55+ru(u*t*.42)*.30+ru(u*t*.16)*.15;k=smoothstep(g-.12,g+.26,k*1.12)*min(1.,k*3.);a=mix(a,vec3(.0075,.0065,.006),k*.95);
  vec3 fue=vec3(1.30,.60,.205),c=a*s.x*fue*r+s.y*fue*.055*(1.-k)*r;
  vec2 q=(u-P)*m/.185;q.y=-q.y;
  /* humo: ensucia un poco lo que hay encima */
  float hu=smoothstep(.55,1.6,q.y)*smoothstep(5.,1.8,q.y)*exp(-pow(q.x/(.32+.24*q.y),2.))*ru(vec2(q.x*1.6+sin(q.y+tiempo*.6),q.y*1.1-tiempo*1.1));c*=1.-.38*hu*viva;
  c=c/(1.+c*.42);
  /* el haz de ramas: baja desde el fuego hacia la mano, que queda fuera */
  vec2 dir=normalize(vec2((pie.x-P.x)*m.x,(pie.y-P.y)*m.y));vec2 w=(u-P)*m/.185;float lo=dot(w,dir),la=dot(w,vec2(-dir.y,dir.x)),an=.155-.018*min(lo,3.)+.02*(ru(vec2(lo*3.,la*9.))-.5);
  if(lo>-.1&&abs(la)<an){float h=la/an,ra=floor((h+1.)*2.5+.35*sin(lo*1.2)),fr=fract((h+1.)*2.5+.35*sin(lo*1.2)),re=1.-pow(abs(fr-.5)*2.,3.),vet=ru(vec2(lo*2.5+ra*7.,h*9.));
    float at=max(smoothstep(.075,.05,abs(lo-.62-.05*h)),smoothstep(.06,.04,abs(lo-.82+.06*h)));vec3 ma=mix(vec3(.17,.085,.04),vec3(.34,.20,.10),vet)*(.35+.65*re);ma=mix(ma,vec3(.42,.32,.19)*(.7+.3*sin(h*22.)),at);
    float cer=exp(-max(lo-.05,0.)*1.25);ma=mix(vec3(.012,.008,.006),ma,smoothstep(.05,.42,lo+.12*vet));float bra=smoothstep(.34,0.,lo)*pow(ru(vec2(h*6.,lo*9.+tiempo*.4)),2.2);
    c=mix(c,ma*fue*cer*2.1*viva*sqrt(max(1.-h*h,0.))+vec3(1.6,.34,.04)*bra*viva,smoothstep(1.,.86,abs(h))*smoothstep(-.1,.02,lo)*smoothstep(3.6,1.9,lo));}
  /* resplandor */
  float R=length(q-vec2(0,.3));c+=vec3(1.,.44,.12)*(exp(-R*1.15)*.30+exp(-R*.33)*.035)*viva;
  /* el fuego también va a pinceladas: cada una sube con él y lleva un solo tono */
  if(abs(q.x)<1.&&q.y>-.4&&q.y<1.9&&viva>.01){for(int cp=0;cp<2;cp++){vec2 ce=cp==0?vec2(.13,.42):vec2(.07,.30),b=vec2(q.x,q.y-tiempo*(cp==0?.9:1.25)+float(cp)*7.);b+=(vec2(ru(b*vec2(5.,3.)),ru(b*vec2(4.,3.)+9.))-.5)*vec2(.16,.2);vec2 i=floor(b/ce);float md=9.;vec2 mc=vec2(0);
      for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 j=i+vec2(x,y),z=(j+.5+(vec2(az(j+3.1),az(j+8.7))-.5)*.8);float d=length((b/ce-z)*vec2(1.,.9));if(d<md){md=d;mc=z*ce;}}
      mc.y+=tiempo*(cp==0?.9:1.25)-float(cp)*7.;float me=(1.-viva)*.9+(cp==0?.0:.20),fp=fuego(mc)-me,f=mix(fp,fuego(q)-me,.78);float to=lim1(mix(fp,f,.5)-.42*smoothstep(.25,1.35,mc.y));
      vec3 co=mix(vec3(.72,.10,.012),vec3(1.,.36,.045),smoothstep(.0,.26,to));co=mix(co,vec3(1.,.70,.20),smoothstep(.22,.50,to));co=mix(co,vec3(1.,.93,.66),smoothstep(.46,.80,to));
      c=mix(c,co*1.12,smoothstep(.02,.12,f)*smoothstep(-.2,-.1,q.y)*(cp==0?.94:.9));}}
  /* chispas */
  for(int i=0;i<7;i++){float f=float(i),vd=.35+.3*az(vec2(f,2.)),h=tiempo*vd+az(vec2(f,5.)),ci=floor(h);h=fract(h);float on=step(.45,az(vec2(ci,f)));vec2 z=vec2((az(vec2(f,ci))-.5)*.5+sin(h*7.+f*2.)*.16*h+(az(vec2(ci,f+4.))-.5)*h*1.5,.5+h*3.);c+=vec3(1.,.5,.12)*on*(1.-h)*smoothstep(.038,.008,length((q-z)*vec2(1.,.6)))*viva*pasa*1.4;}
  o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1);}`.replace('void main','float lim1(float x){return clamp(x,0.,1.);}\nvoid main');

const imagen=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src='roca/'+s+'.webp'}),cache={},trae=m=>cache[m]||=Promise.all(['altura','trazo','color','oleo'].map(n=>imagen(m+'-'+n)));

/* ---------- la pared ---------- */
class Pared{
  constructor(cv,al){Object.assign(this,{cv,al,L:[.8,.5,.6],fuerza:1,saca:1,viva:0,t:0,finura:.62});this.k=document.createElement('canvas');this.k2=this.k.getContext('2d');
    this.gl=cv.getContext('webgl2',{alpha:false,antialias:false});if(!this.gl)return;this.prepara();
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lista=false});cv.addEventListener('webglcontextrestored',()=>{this.prepara();this.m='';this.mide()});
    new ResizeObserver(()=>this.mide()).observe(cv);this.mide()}
  prepara(){const g=this.gl,pr=f=>{const P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(h));g.attachShader(P,h)}g.bindAttribLocation(P,0,'p');g.linkProgram(P);const u={};return[P,n=>u[n]??=g.getUniformLocation(P,n)]};
    this.p1=pr(LUZ);this.p2=pr(FIN);this.T=[];this.fb=null;g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.pixelStorei(g.UNPACK_ALIGNMENT,1)}
  async mide(){const cv=this.cv,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,1.75),m=w/h<.95?'alta':'ancha',{W,H,mira}=PARED[m];
    if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
    const k=Math.max(w/W,h/H),vw=w/W/k,vh=h/H/k;this.vista=[.5-vw/2,lim(mira-vh/2,0,1-vh),vw,vh];
    if(m!==this.m){this.m=m;this.lista=false;let im;try{im=await trae(m)}catch{return}if(m!==this.m)return;this.D=PARED[m];this.sube(im);this.lista=true;this.nueva?.()}
    if(this.lista)this.al()}
  textura(u,f){const g=this.gl;g.activeTexture(g.TEXTURE0+u);if(this.T[u])g.deleteTexture(this.T[u]);g.bindTexture(g.TEXTURE_2D,this.T[u]=g.createTexture());for(const q of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,q,f);for(const q of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,q,g.CLAMP_TO_EDGE)}
  sube([al,tr,co,ol]){const g=this.gl,{W,H}=this.D,w=al.width,h=al.height;
    /* la altura viene en dos bytes; se pasa a números y se queda también aquí, para saber dónde está la roca bajo la mano */
    const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(al,0,0);const D=x.getImageData(0,0,w,h).data;this.z=new Float32Array(w*h);for(let i=0;i<w*h;i++)this.z[i]=(D[i*4]*256+D[i*4+1])/65535*ALTO;this.zw=w;this.zh=h;
    this.textura(0,g.LINEAR);g.texImage2D(g.TEXTURE_2D,0,g.R16F,w,h,0,g.RED,g.FLOAT,this.z);
    this.textura(1,g.NEAREST);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,tr);
    this.textura(2,g.LINEAR);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,co);this.textura(3,g.LINEAR);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,ol);
    this.k.width=W*.75;this.k.height=H*.75;this.tizna()}
  /* lo dibujado con carbón, a la tarjeta */
  tizna(){const g=this.gl;if(!g||!this.D)return;this.textura(5,g.LINEAR);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,this.k)}
  altura(x,y){const X=lim(x*this.zw|0,0,this.zw-1),Y=lim(y*this.zh|0,0,this.zh-1);return this.z[Y*this.zw+X]}
  /* de la pantalla (0..1) a la pared (0..1), y al revés */
  aqui(x,y){const v=this.vista;return[v[0]+x*v[2],v[1]+y*v[3]]}
  pant(x,y){const v=this.vista;return[(x-v[0])/v[2],(y-v[1])/v[3]]}
  /* si el aparato va justo, la luz se calcula con menos puntos */
  marcha(dt){if(dt>200)return;this.dt=mez(this.dt??16,dt,.06);if(this.dt>30&&this.finura>.3&&++this.lento>40){this.finura-=.1;this.lento=0;this.dt=16}else if(this.dt<=30)this.lento=0}
  dibuja(){if(!this.lista)return;const g=this.gl,{cv,D:{W,H},vista:v}=this,lw=Math.round(Math.min(cv.width,v[2]*W*1.2)*this.finura),lh=Math.round(lw*cv.height/cv.width);
    if(lw!==this.lw||lh!==this.lh||!this.fb){this.lw=lw;this.lh=lh;this.textura(4,g.LINEAR);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,lw,lh,0,g.RGBA,g.UNSIGNED_BYTE,null);this.fb??=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.T[4],0)}
    let[P,U]=this.p1;g.useProgram(P);g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,null);g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.viewport(0,0,lw,lh);
    /* esta pasada cubre solo lo que se ve, con la v hacia abajo */
    g.uniform4f(U('E'),v[0],v[1]+v[3],v[2],-v[3]);g.uniform1i(U('Z'),0);g.uniform1i(U('Q'),1);g.uniform2f(U('t'),W,H);g.uniform3fv(U('L'),this.L);g.uniform1f(U('fuerza'),this.fuerza*this.viva);g.uniform1f(U('saca'),this.saca);g.drawArrays(g.TRIANGLES,0,3);
    [P,U]=this.p2;g.useProgram(P);g.bindTexture(g.TEXTURE_2D,this.T[4]);g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,cv.width,cv.height);g.uniform4f(U('E'),...v);g.uniform4f(U('V'),...v);
    [['C',2],['O',3],['I',4],['K',5]].forEach(([n,i])=>g.uniform1i(U(n),i));g.uniform2f(U('t'),W,H);g.uniform2f(U('P'),this.L[0]*1000/W,this.L[1]*1000/H);g.uniform1f(U('viva'),this.viva);g.uniform1f(U('tiempo'),this.t);g.uniform1f(U('pasa'),calma?0:1);
    g.uniform2f(U('pie'),mez(v[0]+v[2]*.5,this.L[0]*1000/W,.55),v[1]+v[3]*1.5);g.drawArrays(g.TRIANGLES,0,3)}
}

/* ---------- la antorcha y el carbón ---------- */
const cv=$('#pared'),voz=$('#voz'),punta=$('#punta');let q=[.5,.42],p=[...q],modo='luz',encendida=false,pid=0,u=0,n0=0;
const di=t=>{if(voz.textContent!==t)voz.textContent=t};
const S=new Pared(cv,()=>pide());
const pide=()=>{if(!pid&&!document.hidden)pid=requestAnimationFrame(paso)};
const cen=()=>{const{W,H,bis:[x,y,k]}=S.D;return[(x+k*.74)/W,(y+k*.47)/H]};
/* de frente al bulto, el brazo se queda más lejos de la pared; hacia los lados se arrima. Así, de frente, la roca parece lisa.
   Es una trampa a medias: además, S.saca aplana o exagera el relieve y aclara u oscurece las sombras según el lado */
const lado=()=>{const{W,H,bis}=S.D,[x,y]=S.aqui(...p),c=cen(),k=bis[2];return sua(.42,.92,Math.hypot((x-c[0])*W/k,(y-c[1])*H/k*1.25))};
const paso=t=>{pid=0;const dt=Math.min(250,t-u||16);if(dt<13&&!calma)return pide();u=t;if(!S.lista)return;const d=Math.min(dt,60)/1000;n0+=d;if(encendida&&!calma)S.marcha(dt);
  S.viva=encendida?(calma?1:Math.min(1,S.viva+d/1.6)):0;const k=calma?1:1-Math.exp(-d*1000/85);p=p.map((v,i)=>v+(q[i]-v)*k);
  const{W,H}=S.D,[x,y]=S.aqui(...p),j=calma?0:1,la=lado(),z=S.altura(x,y)*.4+.06+mez(1.05,.36,la);
  /* el fuego no se está quieto: tiembla la fuerza y tiembla el sitio, y con él las sombras */
  const a=n0,f=1+j*(.07*Math.sin(a*9.1)+.05*Math.sin(a*23+1)+.06*Math.sin(a*3.7)+.05*Math.sin(a*14.3+2)),s=S.viva*S.viva*(3-2*S.viva);
  S.L=[x*W/1000+j*(.006*Math.sin(a*7.3)+.004*Math.sin(a*17)),y*H/1000-.045+j*(.007*Math.sin(a*6.1+1)+.004*Math.sin(a*19)),z+j*.008*Math.sin(a*8.7)];S.saca=mez(.32,1.7,la);S.fuerza=mez(.98,.50,la)*f*(encendida&&s<1?.4+.6*s:1);S.t=calma?2.4:n0;S.dibuja();
  if(encendida){asa(x,y);cuentame(d,la)}
  if(copia(dt/1000)||!calma||S.viva<1&&encendida)pide()};
const asa=(x,y)=>{const[a,b]=S.pant(x,y),e=$('#asa').style;e.left=a*100+'%';e.top=b*100+'%'};
document.addEventListener('visibilitychange',()=>{u=0;pide()});

/* carbón. Cada trazo son puntos de la pared, [x, y, grueso], en puntos de la imagen */
let mios=[],trazos=mios,vivo=null,ej=null,antes=null;/* antes: lo que había al vaciar, por si se deshace */
const mancha=(T,i)=>{const c=S.k2,a=T[Math.max(0,i-1)],b=T[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/2));for(let j=1;j<=n;j++){const f=j/n,x=mez(a[0],b[0],f),y=mez(a[1],b[1],f),r=mez(a[2],b[2],f),z=Math.sin(x*12.9898+y*78.233)*43758.5453,m=z-Math.floor(z);
    c.globalAlpha=.34+.3*m;c.fillStyle='#fff';c.beginPath();c.ellipse((x+(m-.5)*r*.5)*.75,(y+(m*7%1-.5)*r*.5)*.75,r*.75*(.7+.4*m),r*.55*(.7+.4*m),m*3,0,7);c.fill()}};
const limpia=()=>{const c=S.k2;c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,S.k.width,S.k.height)};
const rehaz=()=>{limpia();for(const T of trazos)T.forEach((_,i)=>mancha(T,i));S.tizna();pide()};
/* al girar el móvil cambia la pared: lo dibujado se lleva al bisonte de la otra */
let pm=null;S.nueva=()=>{const b=S.D.bis;if(pm&&pm!==b){const f=b[2]/pm[2],v=T=>T.map(([x,y,r])=>[(x-pm[0])*f+b[0],(y-pm[1])*f+b[1],r*f]);mios=mios.map(v);antes&&=antes.map(v);if(ej){ej.quedan=ej.quedan.map(v);trazos=trazos.map(v)}else trazos=mios;vivo=null}pm=b;rehaz();botones()};

/* nuestro ejemplo, sobre el bisonte: ojo, cuerno, y lo justo del contorno. Medidas como en el taller */
const EJ=[[[.215,.30,5],[.17,.26,7],[.135,.20,7],[.135,.14,5],[.16,.105,3]],[[.285,.265,5],[.265,.215,6],[.245,.165,5],[.262,.125,3]],[[.150,.425,6],[.172,.41,8],[.192,.422,6],[.172,.437,6],[.152,.427,5]],
  [[.20,.28,5],[.115,.36,7],[.058,.48,8],[.026,.58,8],[.05,.645,7],[.12,.655,5]],[[.045,.575,5],[.062,.585,5]],[[.12,.655,6],[.155,.72,9],[.19,.785,10],[.235,.795,9],[.28,.71,7],[.32,.64,5]],
  [[.30,.255,7],[.38,.145,10],[.50,.055,12],[.63,.05,11],[.80,.145,8],[1.02,.22,7],[1.22,.22,8],[1.36,.295,9],[1.42,.43,7]],[[1.395,.32,7],[1.455,.40,8],[1.475,.52,8],[1.46,.65,10]],[[.62,.75,6],[.80,.725,9],[1.02,.665,8],[1.16,.655,5]],
  [[.485,.74,7],[.512,.86,8],[.503,.965,8],[.585,.968,7],[.577,.88,7],[.605,.78,6]],[[1.21,.72,6],[1.245,.86,8],[1.25,.968,8],[1.33,.97,7],[1.326,.86,7],[1.305,.76,7],[1.37,.62,6]]];
const suave=T=>{const O=[];for(let i=0;i<T.length-1;i++){const[a,b,c,d]=[T[Math.max(0,i-1)],T[i],T[i+1],T[Math.min(T.length-1,i+2)]];for(let j=0;j<8;j++){const t=j/8;O.push([0,1,2].map(e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t**3)))}}O.push(T.at(-1));return O};
const copia=d=>{if(!ej||!ej.quedan.length)return false;ej.n+=calma?1e9:d*62;while(ej.n>=1&&ej.quedan.length){const T=ej.quedan[0];if(!ej.va){ej.va=[];trazos.push(ej.va)}ej.va.push(T[ej.va.length]);mancha(ej.va,ej.va.length-1);ej.n--;if(ej.va.length===T.length){ej.va=null;ej.quedan.shift();ej.n-=calma?0:7}}S.tizna();
  if(!ej.quedan.length){di('Nosotros vimos un bisonte. Mueve la luz.');return false}return true};

/* ---------- lo que dice y los botones ---------- */
const bC=$('#carbon'),bD=$('#deshacer'),bE=$('#ejemplo'),bV=$('#vacia');let anda=0,tl=0,tq=0,ofrece=false,fin=false,vueltas=0,lp=1;
const botones=()=>{bC.hidden=!ofrece;bC.textContent=modo==='luz'?'Coger un carbón':'Coger la antorcha';bE.hidden=!(ofrece&&(modo==='carbon'||ej||mios.length));bE.textContent=ej?'Volver a lo mío':'Ver un ejemplo';bD.hidden=!(modo==='carbon'&&!ej);bD.disabled=!mios.length&&!antes;bV.hidden=!(modo==='carbon'&&!ej&&mios.length);cv.dataset.modo=modo;punta.hidden=modo!=='carbon'||!teclas};
const coge=m=>{modo=m;teclas=false;if(m==='carbon')di(mios.length?'Lo tuyo sigue ahí.':'Con poco basta. Un ojo, un cuerno, el lomo.');else di('Mueve la luz.');vueltas=0;botones();$('#asa').focus({preventScroll:true});pide()};
/* sin prisa: primero se busca, luego se sugiere el lado y al final se ofrece el carbón */
const cuentame=(d,la)=>{if(modo!=='luz')return;tq+=d;if(la>.6)tl+=d;
  if(!ofrece){if(tl>5&&anda>.6||tq>26&&anda>.3){ofrece=true;di('Si ves algo, ponle un ojo.');botones()}else if(tq>8&&tl<1.5)di('Prueba a alumbrar desde un lado.')}
  /* dibujado algo, la luz vuelve a ponerse de frente: ahora sí se ve */
  else if(!fin&&(mios.length||ej&&!ej.quedan.length)){if((la>.6)!==(lp>.6)){vueltas++}if(vueltas>1&&la<.25){fin=true;di('De frente tampoco se va. Ya no puedes dejar de verlo.')}}lp=la};
bC.onclick=()=>{if(ej&&modo==='luz')vuelve();coge(modo==='luz'?'carbon':'luz')};
const vuelve=()=>{ej=null;trazos=mios;rehaz()};
bE.onclick=()=>{if(ej){vuelve();coge(mios.length?modo:'carbon')}else{const[x,y,k]=S.D.bis;ej={n:0,quedan:EJ.map(T=>suave(T).map(([a,b,r])=>[x+a*k,y+b*k,r*k/590]))};trazos=[];limpia();modo='luz';di('Mira qué poco hace falta.');vueltas=0;fin=false;botones();pide()}};
const deshaz=()=>{if(ej||modo!=='carbon'||!mios.length&&!antes)return;if(mios.length)mios.pop();else{trazos=mios=antes;antes=null}rehaz();botones()};bD.onclick=deshaz;
bV.onclick=()=>{antes=mios;trazos=mios=[];rehaz();di('La roca, como estaba.');botones()};
$('#enciende').onclick=()=>{encendida=true;$('#entrada').classList.add('fuera');$('#mandos').hidden=false;$('#asa').hidden=false;setTimeout(()=>$('#entrada').hidden=true,calma?0:900);di('Mueve la antorcha.');$('#asa').focus({preventScroll:true});Eco.fuego(true);pide()};

/* ---------- la mano ---------- */
let id=null,que=null,teclas=false,kp=[.5,.45],baja=false;
const sitio=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
const llevaLuz=(x,y)=>{x=lim(x,.02,.98);y=lim(y,.06,.95);anda+=Math.hypot(x-q[0],y-q[1]);q=[x,y];pide()};
const pon=(x,y,g)=>{const{W,H}=S.D,[a,b]=S.aqui(x,y),P=[a*W,b*H,g*S.D.bis[2]/590],u=vivo.at(-1);if(u){const l=Math.hypot(P[0]-u[0],P[1]-u[1]);if(l<3)return;P[2]=mez(u[2],P[2]*lim(1.15-l/160,.6,1.1),.4);Eco.roce(l)}vivo.push(P);mancha(vivo,vivo.length-1);S.tizna();pide()};
const grueso=e=>e.pointerType==='pen'&&e.pressure?3+11*e.pressure:7.5;
cv.addEventListener('pointerdown',e=>{if(!encendida||id!==null||e.button)return;id=e.pointerId;try{cv.setPointerCapture(id)}catch{}const[x,y]=sitio(e),r=cv.getBoundingClientRect(),h=e.pointerType==='touch'?62/r.height:0;teclas=false;punta.hidden=true;
  /* con el carbón en la mano, la antorcha sigue clavada: si la tocas, la mueves */
  const cerca=Math.hypot((x-p[0])*r.width,(y-p[1])*r.height)<(h?46:34);
  if(modo==='luz'||cerca){que=[0,h];llevaLuz(x,y-h)}else{que=null;vivo=[];mios.push(vivo);pon(x,y,grueso(e))}});
cv.addEventListener('pointermove',e=>{if(!encendida)return;const[x,y]=sitio(e);if(id===null){if(modo==='luz'&&e.pointerType==='mouse')llevaLuz(x,y);return}if(e.pointerId!==id)return;if(que)llevaLuz(x,y-que[1]);else if(vivo)for(const c of e.getCoalescedEvents?.()||[e]){const s=sitio(c);pon(...s,grueso(c))}});
const suelta=()=>{id=null;que=null;if(vivo){if(vivo.length===1){const[x,y,g]=vivo[0];vivo.push([x+2,y+1,g*1.25]);mancha(vivo,1);S.tizna()}vivo=null;if(mios.length===1)di('Coge la antorcha cuando quieras y mira.');botones();pide()}};
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId===id)suelta()});
/* con teclado: flechas para mover; con el carbón, Espacio lo apoya y lo levanta */
$('#asa').addEventListener('keydown',e=>{const D={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(modo==='luz'){if(D){e.preventDefault();llevaLuz(q[0]+D[0]*.03,q[1]+D[1]*.04)}return}
  const c=()=>{punta.hidden=false;punta.style.left=kp[0]*100+'%';punta.style.top=kp[1]*100+'%';punta.classList.toggle('baja',baja)};
  if(D){e.preventDefault();teclas=true;const f=innerHeight/innerWidth;kp=[lim(kp[0]+D[0]*.012*Math.min(1,f*1.4),.02,.98),lim(kp[1]+D[1]*.014,.04,.95)];if(baja&&vivo)pon(...kp,7.5);c()}
  else if(e.key===' '||e.key==='Enter'){e.preventDefault();teclas=true;baja=!baja;if(baja){vivo=[];mios.push(vivo);pon(...kp,7.5)}else suelta();c()}});
$('#asa').addEventListener('blur',()=>{if(baja){baja=false;suelta()}punta.hidden=true});
addEventListener('keydown',e=>{if((e.key==='z'||e.key==='Z')&&!e.altKey&&!vivo){e.preventDefault();deshaz()}});

/* ---------- sonido: fuego, gotas con eco y el roce del carbón. Apagado al entrar ---------- */
const Eco=(()=>{const b=$('#sonido');let c=null,ruido,sala,gf,rg,arde=false,tc=0,tg=0;
  const suena=(f,q,v,d,donde)=>{const s=c.createBufferSource(),i=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;s.buffer=ruido;i.type='bandpass';i.frequency.value=f;i.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+d);s.connect(i).connect(g);g.connect(c.destination);g.connect(sala);s.start(t,Math.random()*1.8,d+.02)};
  const chasca=()=>{clearTimeout(tc);if(!c)return;if(arde)suena(500+Math.random()*2600,1.6,.08+Math.random()*.2,.01+Math.random()*.05);tc=setTimeout(chasca,40+Math.random()**2*600)};
  const gota=()=>{clearTimeout(tg);if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime,f=750+Math.random()*700;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.7,t+.05);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.006);g.gain.exponentialRampToValueAtTime(.0002,t+.11);o.connect(g);g.connect(sala);o.start(t);o.stop(t+.13);tg=setTimeout(gota,2200+Math.random()*6500)};
  const abre=()=>{c=new AudioContext;const n=c.sampleRate;ruido=c.createBuffer(1,n*2,n);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const im=c.createBuffer(2,n*3,n);for(let k=0;k<2;k++){const a=im.getChannelData(k);let v=0;for(let i=0;i<a.length;i++){v+=((Math.random()*2-1)-v)*.35;a[i]=v*Math.pow(1-i/a.length,3.2)}}sala=c.createConvolver();sala.buffer=im;const gs=c.createGain();gs.gain.value=.8;sala.connect(gs).connect(c.destination);
    const lazo=(t,f,q)=>{const s=c.createBufferSource(),i=c.createBiquadFilter(),g=c.createGain();s.buffer=ruido;s.loop=true;i.type=t;i.frequency.value=f;i.Q.value=q;g.gain.value=0;s.connect(i).connect(g);g.connect(c.destination);s.start();return g};
    gf=lazo('lowpass',260,.8);rg=lazo('bandpass',2300,.8);fuego(arde);chasca();gota()};
  const fuego=v=>{arde=v;if(c)gf.gain.setTargetAtTime(v?.11:0,c.currentTime,.5)};
  const roce=l=>{if(!c)return;const t=c.currentTime;rg.gain.cancelScheduledValues(t);rg.gain.setTargetAtTime(Math.min(.09,.02+l*.0025),t,.02);rg.gain.setTargetAtTime(0,t+.07,.04)};
  b.onclick=()=>{if(c){c.close();c=null;clearTimeout(tc);clearTimeout(tg)}else try{abre()}catch{c=null}b.setAttribute('aria-pressed',!!c)};
  document.addEventListener('visibilitychange',()=>{if(c)document.hidden?c.suspend():c.resume()});return{fuego,roce}})();
if(!S.gl){$('#enciende').hidden=true;$('#lema').textContent='Este navegador no puede encender la antorcha: le falta WebGL2.'}
window.pruebaC={S,ir:(x,y)=>{q=[x,y];p=[x,y];pide()},get modo(){return modo},get mios(){return mios}};
}
