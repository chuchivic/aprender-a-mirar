/* Una mesa a oscuras, un limón, una jarra y una llama.
   El taller deja pintados el color, el relieve y el centro de cada pincelada. Aquí se calcula la luz en directo:
   cada pincelada toma una sola luz, la de su centro, y por eso la escena sigue pareciendo pintada al moverse.
   El limón es un volumen de verdad: rueda, tapa la luz y mancha de amarillo la madera. */
window.Mesa=(()=>{
const LA=.44,RA=.735*LA;/* medio largo y radio del limón */
const K=1.08;/* tamaño de la jarra */
/* perfil de la jarra, el mismo de blanco/taller/ventana.mjs, en 256 pasos de 0 a 1,3 */
const PJ=[[-.05,.2],[0,.25],[.12,.36],[.38,.47],[.66,.42],[.9,.26],[1.06,.215],[1.2,.25],[1.27,.29],[1.4,.29]];
const rj=y=>{let i=1;while(i<PJ.length-3&&PJ[i+1][0]<y)i++;const[a,b,c,d]=[PJ[i-1],PJ[i],PJ[i+1],PJ[i+2]],t=Math.max(0,Math.min(1,(y-b[0])/(c[0]-b[0])));return.5*(2*b[1]+(c[1]-a[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*t*t+(3*b[1]-a[1]-3*c[1]+d[1])*t**3)};
const VS=`#version 300 es
in vec2 p;uniform highp vec4 E;out vec2 u;void main(){vec2 q=p*.5+.5;u=E.xy+vec2(q.x,1.-q.y)*E.zw;gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 u;out vec4 o;
uniform sampler2D CO,RE,TZ,PC,PR,PT,JC,JR,JT,JP;uniform vec3 J;uniform vec2 giroJ,inc;uniform float hay,velo;uniform highp vec4 E,marco;
uniform vec3 cam,ad,de,ar,L,M,tinte,amb;uniform vec2 giro,P,t;uniform float rueda,fuerza,llama,tiempo,asp,fz,canto,px;
const float LA=${LA},K=${K},PI=3.14159265;
vec3 li(vec3 c){return pow(c,vec3(2.2));}
/* la luz se apaga pronto: en una pantalla estrecha también hay rincones a oscuras */
float cae(float d){return fuerza/pow(max(d,.75),2.6);}
float az(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+1.),f.x),f.y);}
/* perfil del limón: cuerpo, pezón y rabito */
float perfil(float a){float r=abs(a)<1.?.735*pow(1.-a*a,.56):0.;
  if(a>.8&&a<1.17){float q=(a-.95)/.22;r=max(r,.17*sqrt(max(0.,1.-q*q)));}
  if(a<-.86&&a>-1.07){float q=(a+.96)/.11;r=max(r,.10*sqrt(max(0.,1.-q*q)));}return r;}
vec3 dentro(vec3 p){vec3 q=(p-M)/LA;return vec3(dot(q.xz,giro),q.y,dot(q.xz,vec2(-giro.y,giro.x)));}
vec3 fuera(vec3 n){return vec3(n.x*giro.x-n.z*giro.y,n.y,n.x*giro.y+n.z*giro.x);}
float dl(vec3 q){float r=length(q.yz),e=max(abs(q.x)-1.17,0.);return max((r-perfil(clamp(q.x,-1.06,1.16)))*.6,e);}
/* la jarra: cuerpo de torno hueco y un asa; al empujarla se inclina un poco */
float pj(float y){return texture(JP,vec2(clamp(y,0.,1.3)/1.3*(255./256.)+.5/256.,.5)).r;}
vec3 dentroJ(vec3 p){vec3 q=(p-J)/K;q.xz-=inc*q.y;return vec3(dot(q.xz,giroJ),q.y,dot(q.xz,vec2(-giroJ.y,giroJ.x)));}
vec3 fueraJ(vec3 n){return vec3(n.x*giroJ.x-n.z*giroJ.y,n.y,n.x*giroJ.y+n.z*giroJ.x);}
float dAsa(vec3 q){float a=length(vec2(q.x-.40,(q.y-.83)*.82))-.255;return max(length(vec2(a,q.z))-.050,.26-q.x)*.9;}
float dCuerpo(vec3 q){float r=length(q.xz),R=pj(q.y),d=max(max((r-R)*.72,q.y-1.27),-q.y);return max(d,-max((r-R+.045)*.72,1.0-q.y));}
float dj(vec3 q){return min(dCuerpo(q),dAsa(q));}
const float RJ=.76*K;
float sombraJ(vec3 p,vec3 l,float D){if(hay<.5)return 1.;vec3 m=J+vec3(0,.66*K,0)-p;float b=dot(m,l);if(b<-RJ||b>D+RJ)return 1.;float d=length(m-l*clamp(b,0.,D));if(d>RJ*1.35)return 1.;
  float s=1.,r=max(.03,b-RJ*1.3);for(int i=0;i<34;i++){if(r>min(D,b+RJ*1.3))break;float h=dj(dentroJ(p+l*r))*K;if(h<.004)return 0.;s=min(s,13.*h/r+.10);r+=clamp(h,.02,.3);}
  return smoothstep(0.,1.,clamp(s,0.,1.));}
/* cuánta luz deja pasar el limón entre p y la llama */
float sombra(vec3 p,vec3 l,float D){vec3 m=M-p;float b=dot(m,l);if(b<-LA||b>D+LA)return 1.;float d=length(m-l*clamp(b,0.,D));if(d>LA*2.1)return 1.;
  float s=1.,r=max(.02,b-LA*1.6);for(int i=0;i<30;i++){if(r>min(D,b+LA*1.6))break;float h=dl(dentro(p+l*r))*LA;s=min(s,13.*h/r+.30);if(s<.02)return 0.;r+=clamp(h,.018,.25);}
  return smoothstep(0.,1.,clamp(s,0.,1.));}
/* suelo y pared: punto y normal de una pincelada */
void sitio(vec2 q,out vec3 p,out vec3 n){vec3 d=ad+de*(q.x-.5)+ar*(.5-q.y);float a=-cam.y/d.y,z=cam.z+d.z*a;
  if(d.y>=0.||z<0.){p=cam+d*(-cam.z/d.z);n=vec3(0,0,1);}else if(z<=fz){p=cam+d*a;n=vec3(0,1,0);}else{p=cam+d*((fz-cam.z)/d.z);n=vec3(0,0,1);}}
vec4 mira(vec2 q){vec3 p,n;sitio(q,p,n);vec3 l=L-p;float D=length(l);l/=D;float k=max(dot(n,l),0.)*cae(D);
  if(k>.003){vec3 a=p+n*.012;float s=sombra(a,l,D);if(s>.01)s*=sombraJ(a,l,D);k*=mix(.025,1.,s);}
  /* contacto con el limón y su reflejo amarillo */
  vec3 m=M-p;float d=length(m),oc=1.;if(n.y>.5){float s=length(m.xz);oc=1.-.62*exp(-s*s*9.);}else oc=1.-.35*exp(-d*d*4.);
  float rj=0.;if(hay>.5){vec3 w=J+vec3(0,.45*K,0)-p;float e=length(w);if(n.y>.5){float s=max(length(w.xz)-.22*K,0.);oc*=1.-.62*exp(-s*s*13.);}else oc*=1.-.3*exp(-e*e*2.);
    rj=max(dot(n,w/e),0.)*max(.12,dot(normalize(L-J-vec3(0,.45*K,0)),-w/e)*.5+.5)*cae(length(L-J))*.10/(e*e);}
  if(p.y<-.03)k*=.55,oc*=.6;
  vec3 lm=normalize(L-M);float re=max(dot(n,m/d),0.)*max(.15,dot(lm,-m/d)*.5+.5)*cae(length(L-M))*.085/(d*d);
  return vec4(k,re*oc,oc,rj*oc);}
float rel(sampler2D s,vec2 q,vec2 e,vec2 L){vec2 g=vec2(texture(s,q+vec2(e.x,0)).r-texture(s,q-vec2(e.x,0)).r,texture(s,q+vec2(0,e.y)).r-texture(s,q-vec2(0,e.y)).r)*1.45;
  vec3 n=normalize(vec3(-g,1)),l=normalize(vec3(L,.6));return .5+.5*min(max(dot(n,l),0.)/l.z,1.9);}
vec2 centro(sampler2D s,vec2 q){ivec2 z=textureSize(s,0);vec3 c=floor(texelFetch(s,clamp(ivec2(q*vec2(z)),ivec2(0),z-1),0).rgb*255.+.5);return(vec2(c.r+mod(c.b,16.)*256.,c.g+floor(c.b/16.)*256.)+.5)/vec2(z);}
vec3 norma(float a,float t){float e=.02,g=(perfil(clamp(a+e,-1.06,1.16))-perfil(clamp(a-e,-1.06,1.16)))/(2.*e);return normalize(vec3(-clamp(g,-3.,3.),cos(t),sin(t)));}
void main(){
  vec2 v=(P-u)*vec2(asp,1.);vec2 l2=v/max(length(v),.12)*min(1.,length(v)*2.);
  vec3 c;float hondo=1e5;
  /* la jarra, si está: por dónde entra el rayo */
  bool esJ=false;float hj=1e5;vec3 dJ;if(hay>.5){vec3 c0=J+vec3(0,.66*K,0)-cam;float z=dot(c0,ad);vec2 w=(u-vec2(dot(c0,de)/dot(de,de),-dot(c0,ar)/dot(ar,ar))/z-.5)*vec2(asp,1.);
    vec2 a=(vec2(ru(w*vec2(60.,130.)+9.),ru(w*vec2(130.,60.)+70.))-.5)*.0052;dJ=normalize(ad+de*(u.x+a.x/asp-.5)+ar*(.5-u.y-a.y));
    float b=dot(c0,dJ),h=dot(c0,c0)-b*b;if(h<RJ*RJ){float s=b-sqrt(RJ*RJ-h),f=2.*b-s;for(int i=0;i<64;i++){float g=dj(dentroJ(cam+dJ*s))*K;if(g<.002){esJ=true;hj=s;break;}s+=g;if(s>f)break;}}}
  /* el borde del limón tiembla como una pincelada */
  vec3 dm=M-cam;float zm=dot(dm,ad);vec2 um=vec2(dot(dm,de)/dot(de,de),-dot(dm,ar)/dot(ar,ar))/zm+.5,lo=(u-um)*vec2(asp,1.);
  vec2 te=(vec2(ru(lo*vec2(95.,150.)+3.),ru(lo*vec2(150.,95.)+40.))-.5)*.0055;
  vec3 d=normalize(ad+de*(u.x+te.x/asp-.5)+ar*(.5-u.y-te.y));
  float b=dot(dm,d),h2=dot(dm,dm)-b*b,R=LA*1.2;bool es=false;
  if(h2<R*R){float s=b-sqrt(R*R-h2),f=b+R;for(int i=0;i<44;i++){vec3 q=dentro(cam+d*s);float h=dl(q)*LA;if(h<.0016){es=true;hondo=s;break;}s+=h;if(s>f)break;}}
  if(esJ&&hj<hondo){es=false;hondo=hj;vec3 q=dentroJ(cam+dJ*hj),n,p;vec2 s,k;float oc=1.;bool asa=dAsa(q)<dCuerpo(q),hueco=false;
    if(asa){/* el asa toma prestado un trozo de la misma piel */
      float f=atan((q.y-.83)*.82,q.x-.40),g=atan(q.z,length(vec2(q.x-.40,(q.y-.83)*.82))-.255);s=vec2(.45+g*.036,.5+f*.10);k=centro(JT,s);float g2=mix((k.x-.45)/.036,g,.35),f2=mix((k.y-.5)/.10,f,.4);
      vec3 no=vec3(cos(g2)*cos(f2),cos(g2)*sin(f2),sin(g2));n=no;p=vec3(.40+cos(f2)*.255,.83+sin(f2)*.255/.82,0.)+no*.05;}
    else{float t=atan(q.z,q.x),R=pj(q.y);hueco=length(q.xz)<R-.022&&q.y>.99;s=vec2(q.y/1.3,fract(t/(2.*PI)));k=centro(JT,s);float y=clamp(k.x*1.3,.0,1.27),a=k.y*2.*PI;
      float g=(pj(y+.025)-pj(y-.025))/.05,g0=(pj(q.y+.025)-pj(q.y-.025))/.05;n=normalize(normalize(vec3(cos(a),-g,sin(a)))*.62+normalize(vec3(cos(t),-g0,sin(t)))*.38);p=vec3(cos(a)*pj(y),y,sin(a)*pj(y));
      if(q.y>1.262)n=vec3(0,1,0),p=q;if(hueco){n=-n;n.y=abs(n.y);p=q;oc=.18+.75*smoothstep(1.02,1.27,q.y);}}
    n=fueraJ(n);vec3 w=fueraJ(p);w.xz+=inc*p.y;p=J+w*K;
    vec3 l=L-p;float D=length(l);l/=D;float nl=dot(n,l),lu=max(nl*.95+.05,0.)*cae(D);
    if(lu>.004){vec3 a=p+n*.055;float z=sombra(a,l,D);if(z>.01)z*=sombraJ(a,l,D);lu*=mix(.03,1.,z);}
    vec3 al=li(textureLod(JC,s,0.).rgb);float r=rel(JR,s,1./vec2(textureSize(JR,0)),vec2(l.y,dot(l,normalize(cross(vec3(0,1,0),n+vec3(.001,0,0))))));
    vec3 pie=vec3(p.x,0,p.z)+vec3(n.x,0,n.z)*.35,lp=L-pie;float Dp=length(lp),kp=max(lp.y/Dp,0.)*cae(Dp);
    oc*=mix(.45,1.,smoothstep(0.,.45*K,p.y))*mix(.6,1.,smoothstep(-.9,.3,n.y));
    c=al*(tinte*lu*r+vec3(.040,.038,.040)*oc*(1.+.5*n.y)+vec3(.60,.27,.12)*kp*max(-n.y*.6+.32,0.)*exp(-p.y*1.3)*.45*oc);
    /* el limón, cerca, se refleja en el barro */
    vec3 m=M-p;float dm2=length(m);c+=al*vec3(1.5,1.0,.05)*max(dot(n,m/dm2),0.)*max(.12,dot(normalize(L-M),-m/dm2)*.5+.5)*cae(length(L-M))*.16/(dm2*dm2)*oc;
    vec3 hv=normalize(l-dJ);float br=pow(max(dot(n,hv),0.),70.)*.5+pow(max(dot(n,hv),0.),12.)*.07;if(!hueco)c+=br*min(lu*1.4,1.1)*tinte*vec3(1.,1.15,1.35)*r;
  }else if(es){vec3 q=dentro(cam+d*hondo);float a=clamp(q.x,-1.06,1.16),t0=atan(q.z,q.y);
    vec2 s=vec2(a/2.34+.5,fract((t0-rueda)/(2.*PI))),e=1./vec2(textureSize(PC,0)),k=centro(PT,s);
    float ta=k.y*2.*PI+rueda,ac=(k.x-.5)*2.34;
    vec3 n=fuera(normalize(norma(ac,ta)*.62+norma(a,t0)*.38)),p=M+fuera(vec3(ac,cos(ta)*perfil(ac),sin(ta)*perfil(ac)))*LA;
    vec3 l=L-p;float D=length(l);l/=D;float nl=dot(n,l),lu=max(nl*.93+.07,0.)*cae(D),tapa=mix(.03,1.,sombraJ(p+n*.01,l,D));lu*=tapa;
    vec3 al=li(textureLod(PC,s,0.).rgb);vec3 ta2=normalize(fuera(vec3(0,-sin(t0),cos(t0)))),ax=vec3(giro.x,0,giro.y);
    float r=rel(PR,s,e,vec2(dot(l,ax),dot(l,ta2)));
    /* la madera iluminada le devuelve un poco de rojo por debajo */
    vec3 pie=vec3(p.x,0,p.z)+vec3(l.x,0,l.z)*.35,lp=L-pie;float Dp=length(lp),kp=max(lp.y/Dp,0.)*cae(Dp);
    float oc=mix(.30,1.,smoothstep(-.95,.35,n.y));
    c=al*(tinte*lu*r+vec3(.058,.046,.030)*oc*(1.+.4*n.y)+vec3(.72,.36,.10)*kp*max(-n.y*.7+.42,0.)*.42*oc);
    /* en la sombra el amarillo tira a tostado, no a verde */
    c*=mix(vec3(1.22,.90,.75),vec3(1.),smoothstep(.0,.55,lu));
    if(hay>.5){vec3 w=J+vec3(0,.45*K,0)-p;float e=length(w);c+=al*vec3(1.2,.32,.12)*max(dot(n,w/e),0.)*max(.12,dot(normalize(L-J-vec3(0,.45*K,0)),-w/e)*.5+.5)*cae(length(L-J))*.22/(e*e)*oc;c*=1.-.35*exp(-max(e-.62,0.)*7.)*max(dot(n,w/e),0.);}
    /* la luz atraviesa un poco la cáscara */
    c+=tapa*vec3(.50,.22,.01)*pow(max(1.-abs(nl),0.),3.)*cae(D)*.10;
    vec3 hv=normalize(l-d);float br=pow(max(dot(n,hv),0.),34.)*.42+pow(max(dot(n,hv),0.),9.)*.05;c+=br*min(lu*1.5,1.2)*tinte*vec3(1.,1.15,1.35)*r;
  }else{
    vec2 k=centro(TZ,u);vec4 q=mira(k)*.52+mira(u)*.48;float r=rel(RE,u,1./t,l2);
    vec3 al=li(texture(CO,u).rgb);c=al*(tinte*q.x*r+vec3(1.,.72,.05)*q.y*1.3+vec3(1.,.26,.10)*q.w*1.2+amb*q.z*(.6+.4*r));}
  c=c/(1.+c*.35);
  if(llama>.002){vec2 q=(u-P)*vec2(asp,1.)/.043;float y=-q.y,on=sin(tiempo*5.+y*2.)*.05*max(y,0.);vec3 lz=L-cam;float ver=hondo<length(lz)?0.:llama;
    float cu=smoothstep(.30,.24,abs(q.x))*step(.62,q.y);vec3 ce=vec3(.78,.55,.30)*(exp(-(q.y-.6)*.9)*.9+.012)*(1.-.5*abs(q.x)/.26);c=mix(c,ce,cu*exp(-max(q.y-2.2,0.)*1.1)*ver);
    c=mix(c,vec3(.01),step(abs(q.x),.035)*step(.2,q.y)*step(q.y,.64)*ver);
    float an=.36*sqrt(clamp((y+.55)/.5,0.,1.))*pow(clamp((1.35-y)/1.5,0.,1.),.85),dd=abs(q.x-on)-an,ll=smoothstep(.09,-.06,dd)*step(-.6,y)*step(y,1.4);
    vec3 fu=mix(vec3(1.,.93,.66),vec3(1.,.62,.18),clamp(y*.75-.1,0.,1.));fu=mix(vec3(.30,.32,.75),fu,smoothstep(-.55,-.1,y));c=mix(c,fu*1.1,ll*ver);
    c+=vec3(1.,.52,.18)*(exp(-length(q)*.75)*.30+exp(-length(q)*.17)*.04)*llama;}
  /* lo que queda fuera del marco se apaga */
  if(velo>0.){vec2 w=(u-E.xy)/E.zw;float f=(w.x<marco.x||w.x>marco.z||w.y<marco.y||w.y>marco.w)?velo:0.;c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(.17,.20,.20),f);}
  o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1);}`;
/* las cámaras salen de escena/alta.json y escena/ancha.json */
const TAM={alta:[960,1700],ancha:[1600,1000]},cache={};
/* por fetch y blob: así las texturas valen también dentro de un marco aislado */
const imagen=async s=>{let q='escena/'+s;try{const r=await fetch(q);if(r.ok)q=URL.createObjectURL(await r.blob())}catch{}return new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=q})};
const trae=m=>cache[m]||=Promise.all([fetch(`escena/${m}.json`).then(r=>r.json()),...['color','relieve','trazo'].map(n=>imagen(`${m}-${n}.webp`))]);
const piel=()=>cache.piel||=Promise.all(['piel','jarra'].flatMap(p=>['color','relieve','trazo'].map(n=>imagen(`${p}-${n}.webp`))));
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),D3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
class M{
  constructor(cv,al){Object.assign(this,{cv,al,L:[-1,1.6,1.8],M:[.2,RA,1.5],yaw:.5,rueda:0,J:[0,0,1.2],yawJ:-.35,inc:[0,0],hay:0,velo:0,marco:[0,0,1,1],fuerza:0,tinte:[1.05,.64,.29],amb:[.020,.030,.034],llama:0,t:0,escala:1});
    this.gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!this.gl)return;this.prepara();
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.listo=false});cv.addEventListener('webglcontextrestored',()=>{this.prepara();this.m='';this.mide()});
    new ResizeObserver(()=>this.mide()).observe(cv)}
  prepara(){const g=this.gl,Q=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)&&!g.isContextLost())console.error(g.getShaderInfoLog(h));g.attachShader(Q,h)}
    g.bindAttribLocation(Q,0,'p');g.linkProgram(Q);g.useProgram(Q);const c={};this.U=n=>c[n]??=g.getUniformLocation(Q,n);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);
    ['CO','RE','TZ','PC','PR','PT','JC','JR','JT','JP'].forEach((n,i)=>g.uniform1i(this.U(n),i));this.tx=[];
    g.activeTexture(g.TEXTURE9);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.R16F,256,1,0,g.RED,g.FLOAT,Float32Array.from({length:256},(_,i)=>rj(i/255*1.3)));for(const q of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,q,g.LINEAR);for(const q of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,q,g.CLAMP_TO_EDGE)}
  pon(i,im,f,rep){const g=this.gl;g.activeTexture(g.TEXTURE0+i);if(this.tx[i])g.deleteTexture(this.tx[i]);g.bindTexture(g.TEXTURE_2D,this.tx[i]=g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,im);
    for(const q of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,q,f);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,rep?g.REPEAT:g.CLAMP_TO_EDGE)}
  async mide(){const cv=this.cv,W=cv.clientWidth,H=cv.clientHeight,g=this.gl;if(!W||!H||!g)return;const m=W/H<.95?'alta':'ancha',d=Math.min(devicePixelRatio||1,1.75)*this.escala,a=Math.round(W*d),b=Math.round(H*d);
    if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}
    const[w,h]=TAM[m],k=Math.max(W/w,H/h)*1.006,vw=W/w/k,vh=H/h/k;this.vista=[.5-vw/2,.003+(.994-vh)*.86,vw,vh];
    if(m!==this.m){this.m=m;this.listo=false;let im,pi;try{[im,pi]=await Promise.all([trae(m),piel()])}catch(e){this.m='';this.falla?.();return}if(m!==this.m)return;this.c=im[0];const N=g.NEAREST,L=g.LINEAR;
      this.pon(0,im[1],L);this.pon(1,im[2],L);this.pon(2,im[3],N);this.pon(3,pi[0],L,1);this.pon(4,pi[1],L,1);this.pon(5,pi[2],N,1);this.pon(6,pi[3],L,1);this.pon(7,pi[4],L,1);this.pon(8,pi[5],N,1);this.listo=true}
    if(this.listo)this.al?.()}
  /* de pantalla (0..1) a un rayo, y de la habitación a la pantalla */
  rayo(x,y){const{ad,de,ar}=this.c,u=this.vista[0]+x*this.vista[2]-.5,v=.5-this.vista[1]-y*this.vista[3];return ad.map((c,i)=>c+de[i]*u+ar[i]*v)}
  corta(x,y,eje,val){const d=this.rayo(x,y),k=(val-this.c.cam[eje])/d[eje];return this.c.cam.map((c,i)=>c+d[i]*k)}
  uv(p){const{cam,ad,de,ar}=this.c,q=p.map((v,i)=>v-cam[i]),z=D3(q,ad);return[D3(q,de)/z/D3(de,de)+.5,.5-D3(q,ar)/z/D3(ar,ar)]}
  pant(p){const[u,v]=this.uv(p);return[(u-this.vista[0])/this.vista[2],(v-this.vista[1])/this.vista[3]]}
  /* pinta solo un trozo (x0,y0,x1,y1 de la pantalla), a su propio tamaño, y lo devuelve en un lienzo aparte */
  recorta([a,b,c,d],lado){const{cv,vista,velo,llama,fuerza}=this,w0=cv.width,h0=cv.height,r=(c-a)*cv.clientWidth/((d-b)*cv.clientHeight),o=document.createElement('canvas');o.width=Math.round(r>1?lado:lado*r);o.height=Math.round(r>1?lado/r:lado);
    cv.width=o.width;cv.height=o.height;this.vista=[vista[0]+a*vista[2],vista[1]+b*vista[3],(c-a)*vista[2],(d-b)*vista[3]];this.velo=0;this.llama=0;/* colgado, con un foco encima */this.fuerza*=1.3;this.dibuja();o.getContext('2d').drawImage(cv,0,0);
    cv.width=w0;cv.height=h0;Object.assign(this,{vista,velo,llama,fuerza});this.dibuja();return o}
  dibuja(){if(!this.listo)return;const g=this.gl,{cv,U,c}=this,[w,h]=TAM[this.m];g.viewport(0,0,cv.width,cv.height);g.uniform4f(U('E'),...this.vista);for(const n of['cam','ad','de','ar'])g.uniform3fv(U(n),c[n]);for(const n of['L','M','J','tinte','amb'])g.uniform3fv(U(n),this[n]);
    g.uniform2f(U('giroJ'),Math.cos(this.yawJ),Math.sin(this.yawJ));g.uniform2f(U('inc'),...this.inc);g.uniform1f(U('hay'),this.hay);g.uniform1f(U('velo'),this.velo);g.uniform4f(U('marco'),...this.marco);
    g.uniform2f(U('giro'),Math.cos(this.yaw),Math.sin(this.yaw));g.uniform2f(U('P'),...this.uv(this.L));g.uniform2f(U('t'),w,h);g.uniform1f(U('rueda'),this.rueda%(2*Math.PI));g.uniform1f(U('fuerza'),this.fuerza);g.uniform1f(U('llama'),this.llama);g.uniform1f(U('tiempo'),this.t);g.uniform1f(U('asp'),w/h);g.uniform1f(U('fz'),c.fz);
    g.drawArrays(g.TRIANGLES,0,3)}
}
Object.assign(M,{LA,RA,K});return M})();
