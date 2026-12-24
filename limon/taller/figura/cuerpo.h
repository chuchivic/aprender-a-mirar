static V kI,kD,tI,tD,cI,cD,mI,mD;
static void prepara(){CAB=marco({.035f,1.245f,-.140f},18,15,-14);
  MI=marco({-.418f,.768f,.190f},4,13,6);MD=marco({.150f,.722f,.110f},-58,9,10);}
static F dedo(V p,V a,V d1,V d2,V d3,F l,F r){V b=a+d1*l,c=b+d2*(l*.72f),e=c+d3*(l*.55f);F d=cono(p,a,b,r*1.05f,r);d=smin(d,cono(p,b,c,r*1.02f,r*.92f),.004f);return smin(d,cono(p,c,e,r*.93f,r*.78f),.004f);}
// mano: z hacia los dedos, y hacia el dorso; s=1 pulgar a +x
static F mano(V p,F s,F cu){p.x*=s;F d=caja(p-V{0,0,.045f},{.040f,.014f,.045f},.013f);d=smin(d,elip(p-V{.012f,-.004f,.02f},{.034f,.020f,.034f}),.02f);d=smin(d,cono(p,{0,.0f,-.05f},{0,0,.01f},.026f,.024f),.03f);
  const F X[4]={.031f,.0105f,-.0105f,-.0305f},Lg[4]={.038f,.043f,.040f,.031f},Z[4]={.088f,.093f,.089f,.080f};
  for(int i=0;i<4;i++){F q=cu+.08f*i,sp=X[i]*5.f;auto dir=[&](F a){return V{sp*cosf(a),-sinf(a),cosf(a)};};d=smin(d,dedo(p,{X[i],0.002f,Z[i]},dir(q*.6f),dir(q*1.5f),dir(q*2.1f),Lg[i],.0090f-.0008f*(i==3)),.0045f);
    d=smin(d,len(p-V{X[i],.009f,Z[i]})-.0075f,.012f);}
  d=smin(d,cono(p,{.030f,-.006f,.022f},{.062f,-.014f,.060f},.015f,.011f),.018f);d=smin(d,cono(p,{.062f,-.014f,.060f},{.070f,-.024f,.096f},.0105f,.008f),.006f);return d;}
static F cabeza(V p,F&pelo){// mira a +z; alto total .23
  V q=p;q.x=sqrtf(q.x*q.x+1e-6f);
  F d=elip(p-V{0,.030f,-.018f},{.076f,.081f,.093f});// cráneo
  d=smin(d,elip(p-V{0,-.030f,.030f},{.058f,.078f,.058f}),.045f);// cara
  d=smin(d,elip(p-V{0,-.082f,.052f},{.032f,.024f,.030f}),.035f);// mentón
  d=smin(d,cono(q,{.052f,-.040f,-.006f},{.026f,-.086f,.044f},.017f,.015f),.030f);// mandíbula
  d=smin(d,elip(q-V{.043f,-.018f,.052f},{.021f,.016f,.020f}),.026f);// pómulo
  d=smax(d,-elip(q-V{.031f,.010f,.093f},{.022f,.014f,.024f}),.018f);// cuenca
  d=smin(d,cono(q,{.010f,.026f,.083f},{.046f,.024f,.062f},.0085f,.007f),.014f);// ceja
  d=smin(d,elip(q-V{.031f,.007f,.0685f},{.0165f,.0135f,.0145f}),.004f);// párpado caído
  d=smax(d,-cono(q,{.019f,.0005f,.084f},{.043f,.0005f,.076f},.0016f,.0012f),.003f);// raya del ojo
  d=smin(d,cono(p,{0,.018f,.082f},{.001f,-.026f,.109f},.0080f,.0118f),.014f);// nariz
  d=smin(d,elip(q-V{.0105f,-.027f,.094f},{.0085f,.0075f,.010f}),.006f);// aletas
  d=smax(d,-elip(q-V{.0060f,-.034f,.096f},{.0038f,.003f,.005f}),.004f);
  d=smin(d,elip(p-V{0,-.050f,.080f},{.024f,.017f,.014f}),.014f);
  d=smin(d,elip(p-V{0,-.0475f,.0925f},{.0205f,.0052f,.0080f}),.005f);d=smin(d,elip(p-V{0,-.0580f,.0905f},{.0175f,.0062f,.0085f}),.005f);// labios
  d=smax(d,-cono(q,{0,-.0525f,.1015f},{.0215f,-.0540f,.088f},.0014f,.0010f),.003f);
  d=smax(d,-cono(q,{.021f,-.033f,.088f},{.032f,-.052f,.072f},.0025f,.0015f),.012f);// surco
  V e=q-V{.074f,-.004f,-.012f};F or_=smax(elip(e,{.012f,.034f,.021f}),-elip(e-V{.008f,.004f,.004f},{.007f,.019f,.010f}),.006f);d=smin(d,or_,.006f);// oreja
  // pelo corto, con entradas
  F n=ruido(V{p.x*95+p.z*30,p.y*28,p.z*34})*.010f+ruido(p*30.f)*.013f-.006f;pelo=elip(p-V{0,.036f,-.024f},{.0830f,.0870f,.0985f})-n;
  F lin=p.z*.80f-p.y*.52f-.024f+.30f*fabsf(p.x)-.022f*ss(.030f,.052f,fabsf(p.x))*ss(.075f,.055f,fabsf(p.x))+.016f*(ruido(V{p.x*60,p.y*20,p.z*20})-.5f);F lado=smax(p.z-.018f+.0f*p.y,-(p.y+.06f),.01f);pelo=smax(pelo,min(lin,.2f),.022f);pelo=smax(pelo,-(p.y+.052f+.3f*(p.z+.05f)),.012f);
  pelo=smax(pelo,-elip(e,{.016f,.034f,.022f}),.004f);return d;}
static F plg(F x){x-=floorf(x);x=fabsf(x*2-1);return x*x*(3-2*x);}// pliegue
static S escena(V w){V p=G.in(w);S r{1e3f,0,0};auto pon=[&](F d,int m,F u=0){if(d<r.d)r={d,m,u};};
  F env=caja(p-V{0,.66f,.16f},{.64f,.84f,.98f},.05f);if(env>.25f)return{env,-1,0};
  // ---- sillón ----
  F bl=ruido(p*5.f)*.018f;V b=p-V{0,.27f,-.10f};F s=caja(b,{.47f,.155f,.44f},.05f);
  V co=p-V{0,.425f-.045f*expf(-(p.x*p.x*14+(p.z)*(p.z)*9)),.02f};s=smin(s,caja(co,{.315f,.085f,.36f},.06f),.015f);// cojín hundido
  {V q=p-V{0,.76f,-.50f};F c=cosf(.20f),n=sinf(.20f);q={q.x,q.y*c+q.z*n,-q.y*n+q.z*c};F h=caja(q,{.45f-.05f*ss(.1f,.45f,q.y),.46f,.115f},.10f);h-=.012f*expf(-powf((fabsf(q.x)-.20f)*9,2));s=smin(s,h,.03f);}
  for(int k=-1;k<=1;k+=2){V q=p-V{.415f*k,.52f,-.09f};F h=caja(q,{.085f,.17f,.43f},.05f);h=smin(h,cono(p,{.425f*k,.655f,-.40f},{.425f*k,.640f,.29f},.088f,.092f),.03f);s=smin(s,h,.012f);}
  pon(s-bl*.6f,SILLON);for(int k=0;k<4;k++){V a={k&1?.38f:-.38f,.12f,k&2?.27f:-.46f};pon(cono(p,a,{a.x*1.03f,.0f,a.z},.030f,.019f),MADERA);}
  F lej=min(caja(p-V{0,.86f,-.10f},{.52f,.66f,.47f},.05f),caja(p-V{.02f,.30f,.40f},{.38f,.42f,.70f},.05f));if(lej>.12f){pon(lej,-1);return r;}
  // ---- pantalón: pierna izquierda (de la pantalla) recogida, la otra estirada ----
  V hI={-.105f,.555f,-.06f},hD={.105f,.555f,-.06f},rI={-.205f,.665f,.385f},rD={.185f,.615f,.420f},aI={-.185f,.150f,.350f},aD={.285f,.135f,.800f};
  auto pierna=[&](V h,V k,V a){F d=cono(p,h,k,.105f,.074f);V m=mix(k,a,.35f)+V{0,0,-.012f};d=smin(d,cono(p,k,m,.071f,.069f),.03f);d=smin(d,cono(p,m,a,.069f,.066f),.03f);return d;};
  F pn=smin(pierna(hI,rI,aI),pierna(hD,rD,aD),.035f);pn=smin(pn,elip(p-V{0,.55f,-.10f},{.195f,.125f,.165f}),.06f);
  if(pn<.06f){auto arr=[&](V k,V h,V a){V q=p-k;F l=len(q);V e=nor(a-k),f=nor(h-k);F t=dot(q,e),z=dot(q,f);F g=0;F n=ruido(p*6.f),n2=ruido(p*11.f+V{3,1,2}),lado=dot(q,cross(e,f));g+=.010f*plg(t*8.5f+lado*9+n*2.6f)*ss(.02f,.09f,t)*ss(.24f,.10f,t)*(.35f+n2);g+=.008f*plg(lado*7+t*1.6f+n*1.5f)*ss(.10f,.22f,t)*n2;g+=.009f*plg(z*7.5f-lado*8+n*2.4f)*ss(.08f,.22f,z)*(.3f+n2);g+=.014f*plg(t*13+lado*8+n*2.2f)*ss(.30f,.44f,t)*(.3f+n2);return g*ss(1.f,.6f,l);};
    F wI=ss(.035f,-.035f,p.x-.12f*max(p.z-.4f,0.f));if(wI>0)pn-=wI*arr(rI,hI,aI);if(wI<1)pn-=(1-wI)*arr(rD,hD,aD);pn-=.004f*(ruido(p*22.f)-.5f);}
  auto boca=[&](V a,V k){V e=nor(a-k);return dot(p-a,e)-.012f;};F corta=p.x<.04f+.2f*max(p.z-.35f,0.f)?boca(aI,rI):boca(aD,rD);pn=smax(pn,corta,.010f);pon(pn,PANTALON);
  // tobillos y zapatos
  auto zap=[&](V a,V dir,F lad){V z=nor(dir),x=nor(cross({0,1,0},z)),y=cross(z,x);V q=p-a;q={dot(q,x),dot(q,y),dot(q,z)};F d=cono(q,{0,-.005f,-.030f},{0,-.022f,.085f},.044f,.036f);d=smin(d,elip(q-V{.004f*lad,-.030f,.135f},{.046f,.034f,.070f}),.04f);d=smax(d,-(q.y+.058f),.008f);F bo=smax(d-.004f,q.y+.044f,.004f);
      F ag=elip(q-V{0,.050f,-.012f},{.034f,.05f,.045f});d=smax(d,-ag,.008f);pon(min(d,bo),ZAPATO,q.y);pon(cono(q,{0,-.01f,-.012f},{0,.085f,-.016f},.033f,.034f),PIEL,3);};
  zap({-.185f,.060f,.355f},{-.25f,0,1},-1);zap({.300f,.066f,.815f},{.34f,.10f,1},1);
  // ---- camisa ----
  V hoI={-.185f,1.015f,-.215f},hoD={.190f,.985f,-.205f},cI={-.385f,.795f,-.130f},cD={.352f,.775f,-.080f},mI=MI.out({0,.002f,-.055f}),mD=MD.out({0,.002f,-.055f});
  F t=elip(p-V{0,.86f,-.235f},{.178f,.225f,.125f});t=smin(t,elip(p-V{0,.655f,-.150f},{.165f,.150f,.140f}),.10f);t=smin(t,cono(p,hoI,hoD,.066f,.066f),.09f);t=smin(t,cono(p,{0,1.03f,-.215f},{.012f,1.10f,-.195f},.075f,.058f),.05f);
  F br=min(smin(cono(p,hoI,cI,.066f,.056f),cono(p,cI,mI,.056f,.041f),.025f),smin(cono(p,hoD,cD,.066f,.056f),cono(p,cD,mD,.056f,.041f),.025f));t=smin(t,br,.035f);
  if(t<.05f){// pliegues: de los hombros al vientre, y anillos en los codos
    F n=ruido(p*7.f);F y=p.y;F g=.013f*plg((p.x*.55f+ (y-.62f)*.9f)*8+n*1.5f)*ss(.90f,.68f,y)*ss(.24f,.16f,fabsf(p.x));g+=.010f*plg((fabsf(p.x)*1.4f-y*.55f)*9+n*1.6f)*ss(.72f,.88f,y)*ss(1.06f,.96f,y);
    for(int k=0;k<2;k++){V c=k?cD:cI,h=k?hoD:hoI,m=k?mD:mI;V q=p-c;F a=dot(q,nor(m-c)),e=dot(q,nor(h-c));F f=ss(.20f,.12f,len(q-nor(m-c)*.05f));g+=f*.012f*plg(a*13+q.y*8+n*3.f)*(.25f+1.1f*ruido(p*12.f))*ss(-.02f,.04f,a);g+=f*.011f*plg(e*12+q.x*8+n*2.8f)*(.25f+1.1f*ruido(p*12.f))*ss(.0f,.05f,e);}
    t-=g;t-=.003f*(ruido(p*26.f)-.5f);}
  // abierta en el cuello; puños
  {V q=p-V{.004f,1.045f,-.095f};F es=smax(fabsf(q.x-.02f*q.y)-(.004f+max(q.y+.115f,0.f)*.42f),fabsf(q.z)-.10f,.01f);es=smax(es,-(q.y+.12f),.01f);t=smax(t,-es,.012f);}
  t=smax(t,dot(p-V{.012f,1.105f,-.19f},nor(V{0,1,.30f})),.008f);
  t=smax(t,-(-dot(p-MI.out({0,0,-.030f}),MI.z)+0.f)<-.5f?t:t,.001f);
  auto pun=[&](const M&m){V q=m.in(p);return q.z>-.030f&&len({q.x,q.y,0})<.07f&&q.z<.2f?1:0;};
  F cu=max(MI.in(p).z+.030f>0&&len(p-MI.o)<.16f?MI.in(p).z+.030f:-1.f,MD.in(p).z+.030f>0&&len(p-MD.o)<.13f?MD.in(p).z+.030f:-1.f);(void)pun;if(cu>-.5f)t=smax(t,cu,.006f);
  pon(t,CAMISA);{// cuello de la camisa
    V q=p-V{.010f,1.080f,-.195f};F R=len({q.x,0,q.z*1.02f});F c=max(fabsf(R-.072f-(q.y)*-.25f)-.006f,fabsf(q.y+.3f*q.z)-.026f);c=smax(c,-(smax(fabsf(q.x)-.036f-.35f*q.y,-q.z,.01f)),.006f);pon(c*.8f,CAMISA,1);}
  // ---- piel ----
  F cu2=cono(p,{.004f,1.02f,-.200f},CAB.out({0,-.055f,-.020f}),.060f,.052f);cu2=smin(cu2,elip(p-V{0,.985f,-.185f},{.080f,.075f,.055f}),.04f);
  V h=CAB.in(p);F pe=1e3f,ca=cu2;if(len(h)<.26f){F c=cabeza(h,pe);ca=smin(cu2,c,.022f);}pon(ca,PIEL,1);if(pe<1e2f)pon(pe,PELO);
  if(len(p-MI.o)<.26f)pon(mano(MI.in(p),1,.42f),PIEL,2);if(len(p-MD.o)<.26f)pon(mano(MD.in(p),-1,.62f),PIEL,2);
  return r;}
static V color(int m,V w,V n,F u){V p=G.in(w);F a=ruido(p*6.f),b=ruido(p*19.f+V{4,7,1});
  if(m==PARED)return mix(V{.17f,.23f,.19f},V{.29f,.31f,.22f},ruido(w*2.1f)*.7f+.3f*ruido(w*7.f));
  if(m==SUELO){F k=floorf(w.x/.19f+ .3f),f=w.x/.19f+.3f-k;V c=V{.36f,.225f,.135f}*(.78f+.42f*azar3(k,3,1))*(.88f+.24f*ruido({w.x*60,0,w.z*2}));return f<.05f?c*.4f:c;}
  if(m==SILLON)return mix(V{.30f,.115f,.075f},V{.43f,.20f,.115f},a*.7f+.3f*b)*(.9f+.35f*ss(.3f,1.f,n.y));
  if(m==MADERA)return{.16f,.08f,.045f};
  if(m==CAMISA)return mix(V{.42f,.47f,.52f},V{.60f,.62f,.60f},a*.6f+.4f*b)*(u>.5f?1.08f:1.f);
  if(m==PANTALON)return mix(V{.17f,.155f,.13f},V{.27f,.24f,.185f},a*.6f+.4f*b);
  if(m==ZAPATO)return u<-.045f?V{.34f,.24f,.15f}:mix(V{.13f,.065f,.04f},V{.24f,.12f,.07f},b);
  if(m==PELO)return mix(V{.075f,.055f,.040f},V{.25f,.205f,.155f},cl(b*1.5f-.35f,0,1));
  V c=mix(V{.56f,.335f,.225f},V{.66f,.45f,.315f},a*.5f+.5f*b);
  if(u<1.5f){V h=CAB.in(p);V q={fabsf(h.x),h.y,h.z};auto man=[&](V o,F r){return expf(-dot(q-o,q-o)/(r*r));};V ro={.60f,.215f,.145f};F k=.75f*man({0,-.026f,.106f},.017f)+.45f*man({.045f,-.025f,.066f},.024f)+.75f*man({.080f,-.004f,-.012f},.026f)+.5f*man({0,-.085f,.075f},.020f);if(h.y>-.13f)c=mix(c,ro,cl(k,0,1));
    F la=ss(.0245f,.0175f,q.x)*ss(.0105f,.006f,fabsf(h.y+.0525f))*ss(.082f,.088f,h.z);c=mix(c,{.46f,.17f,.135f},la);F oj=man({.031f,-.006f,.078f},.015f);c=mix(c,{.38f,.225f,.19f},.7f*oj);
    F ce=ss(.010f,.004f,fabsf(h.y-.027f-.003f*cosf(q.x*60))*1.35f)*ss(.006f,.014f,q.x)*ss(.056f,.044f,q.x)*ss(.05f,.06f,h.z);c=mix(c,{.17f,.12f,.085f},.85f*ce);F barba=ss(-.034f,-.055f,h.y)*ss(-.12f,-.09f,h.y)*ss(-.01f,.03f,h.z);c=mix(c,{.33f,.275f,.235f},.5f*barba*(1-la));}
  else if(u<2.5f)c=mix(c,V{.58f,.24f,.165f},.55f*b);else c=c*V{.9f,.85f,.85f};return c;}
