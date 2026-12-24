"""Prepara los tres cuadros de «los maestros» y repinta lo que tapan la pera y el Fuji.
Uso (con opencv-python-headless), desde una carpeta con cezanne.jpg, hokusai.jpg y degas.jpg:
  python3 maestros.py ../maestros
Fotos del Metropolitan Museum of Art, dominio público (CC0):
  https://images.metmuseum.org/CRDImages/ep/original/DP-14936-049.jpg
  https://images.metmuseum.org/CRDImages/as/original/DP130155.jpg
  https://images.metmuseum.org/CRDImages/ep/original/DP-25460-001.jpg"""
import cv2,sys,os,numpy as np
S=os.path.abspath(sys.argv[1]);os.makedirs(S,exist_ok=True)
F=np.float32
# ---------- las fotos, sin el fondo negro ----------
k=4000/1400
def crop(n,x0,y0,x1,y1,W,k=k):
    i=cv2.imread(n+'.jpg');i=i[round(y0*k):round(y1*k),round(x0*k):round(x1*k)];return cv2.resize(i,(W,round(W*i.shape[0]/i.shape[1])),interpolation=cv2.INTER_AREA)
c=crop('cezanne',62,60,1336,1018,1800);cv2.imwrite('c.png',c)
d=crop('degas',62,58,1342,1076,1800);cv2.imwrite('d.png',d)
h=crop('hokusai',4,4,1396,936,1800,3859/1400);cv2.imwrite('h.png',h)
def poly(sh,P,f,o):
    m=np.zeros(sh[:2],np.uint8);cv2.fillPoly(m,[np.round(np.array(P,F)/f+np.array(o,F)).astype(np.int32)],255,cv2.LINE_AA);return m
def curva(P,xs):# polilínea suave y=f(x)
    P=np.array(P,F);y=np.interp(xs,P[:,0],P[:,1]);k=np.ones(25)/25;return np.convolve(np.pad(y,12,'edge'),k,'valid')
def difunde(img,ok,s=(6,14,34,90)):# rellena con la media de lo conocido, de cerca a lejos
    out=np.zeros_like(img,F);w=np.zeros(img.shape[:2],F)
    for q in s:
        a=cv2.GaussianBlur(ok.astype(F),(0,0),q);b=cv2.GaussianBlur(img.astype(F)*ok[...,None],(0,0),q);t=np.clip((a-.002)/.03,0,1)*(1-w);out+=b/np.maximum(a,1e-4)[...,None]*t[...,None];w+=t
    return out/np.maximum(w,1e-3)[...,None]
# ---------- Cézanne: la pera ----------
c=cv2.imread('c.png');H,W=c.shape[:2];o=(300,600);f=2.4
fuera=poly(c.shape,[(285,165),(318,168),(400,185),(500,222),(590,290),(660,372),(692,440),(696,520),(672,612),(600,672),(500,702),(410,692),(330,620),(285,545),(262,440),(268,330),(292,205)],f,o)
den=poly(c.shape,[(320,205),(400,205),(500,250),(590,330),(650,420),(665,520),(630,600),(560,655),(480,672),(400,650),(330,580),(300,480),(290,360),(305,260)],f,o)
gc=np.full((H,W),cv2.GC_BGD,np.uint8);gc[fuera>0]=cv2.GC_PR_FGD;gc[den>128]=cv2.GC_FGD
x0,y0,x1,y1=380,640,640,920;sub=gc[y0:y1,x0:x1].copy();cv2.grabCut(c[y0:y1,x0:x1],sub,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
m=np.zeros((H,W),np.uint8);m[y0:y1,x0:x1]=np.where((sub==1)|(sub==3),255,0)
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(m);m=np.where(l==1+np.argmax(st[1:,4]),255,0).astype(np.uint8);m=np.maximum(m,den)
m=cv2.GaussianBlur(m,(0,0),2.2);m=np.clip((m.astype(F)-95)*3.2,0,255).astype(np.uint8)
# hueco: la pera y su sombra pegada
som=poly(c.shape,[(560,690),(660,600),(680,525),(770,535),(785,650),(700,710),(600,725),(480,715)],f,o)
hue=cv2.dilate(np.maximum(m,som),np.ones((9,9),np.uint8))>60
yy,xx=np.mgrid[0:H,0:W];zx=(np.arange(W)-o[0])*f
def Y(P):return (curva(P,zx)/f+o[1])[None,:]
borde=Y([(60,455),(110,462),(270,461),(400,468),(500,464),(600,447),(690,418),(800,378),(900,325)])# canto del plato
bajo=Y([(60,545),(120,550),(285,549),(420,562),(560,560),(690,532),(800,492),(900,450)])# fin de la sombra
gx=curva([(0,262),(60,287),(180,290),(270,281),(320,262),(360,232),(400,186),(425,110),(440,0)],zx)/f+o[1]
bajo=bajo+1.6*np.sin(xx*.05)+1.1*np.sin(xx*.13);ancho=9
fruta=(yy<gx[None,:]-3)&(xx<o[0]+440/f);linea=(yy>=gx[None,:]-3)&(yy<gx[None,:]+5)&(xx<o[0]+436/f)
Z=[fruta,linea,(yy<borde-4)&~fruta&~linea,(yy>=borde-4)&(yy<borde+3),(yy>=borde+3)&(yy<bajo),yy>=bajo]
fondo=np.zeros_like(c,F);peso=np.zeros((H,W,1),F);cerca=cv2.dilate(hue.astype(np.uint8),np.ones((121,121),np.uint8))>0
otra=poly(c.shape,[(-300,150),(20,180),(75,330),(90,460),(60,600),(200,560),(225,640),(120,730),(-300,760)],f,o)>0# la pera grande y su sombra no cuentan
for q in Z:
    ok=q&~hue&cerca&~otra;b=difunde(c,ok);a=cv2.GaussianBlur(q.astype(F),(0,0),1.6)[...,None];fondo+=b*a;peso+=a
fondo/=np.maximum(peso,1e-3)
# pinceladas: textura real de la mesa, y manchas grandes para que no quede liso
t=c[850:1008,640:1000].astype(F);tex=t-cv2.GaussianBlur(t,(0,0),16);tex=np.concatenate([tex,tex[:,::-1]],1);tex=np.concatenate([tex,tex[::-1],tex],0)
T=np.zeros_like(fondo);T[640:640+380,300:300+720]=tex[:380,:720]
T=T*np.where(yy>=bajo,1.,.55)[...,None]
a=cv2.GaussianBlur(cv2.dilate(hue.astype(np.uint8),np.ones((5,5),np.uint8)).astype(F),(0,0),2.5)[...,None]
sin=np.clip(c*(1-a)+(fondo+T)*a,0,255).astype(np.uint8)
B=(370,640,660,930);cv2.imwrite('pera-hueco.png',sin[B[1]:B[3],B[0]:B[2]])
ys,xs=np.where(m>8);P=(xs.min()-2,ys.min()-2,xs.max()+3,ys.max()+3);cv2.imwrite('pera.png',np.dstack([c,m])[P[1]:P[3],P[0]:P[2]]);print('pera',[int(v) for v in P],'hueco',B,c.shape)
prueba=sin.copy();px=760-P[0];r=np.dstack([c,m])[P[1]:P[3],P[0]:P[2]];q=prueba[P[1]:P[3],760:760+r.shape[1]];al=r[...,3:]/255;q[:]=r[...,:3]*al+q*(1-al);cv2.imwrite('zc2.png',cv2.resize(prueba[560:1000,240:1000],None,fx=1.7,fy=1.7))
# ---------- Hokusai: el Fuji ----------
h=cv2.imread('h.png');H,W=h.shape[:2];o=(880,720);f=2.6
cono=poly(h.shape,[(432,350),(500,292),(585,236),(655,148),(718,144),(758,196),(806,254),(856,304),(925,345),(1003,386),(975,394),(900,405),(860,413),(740,420),(690,415),(615,413)],f,o)
falda=poly(h.shape,[(134,426),(250,412),(300,392),(380,376),(392,388),(460,424),(545,461),(630,500),(725,543),(640,546),(540,535),(450,524),(380,511),(330,492),(290,483),(230,478),(180,462)],f,o)
visto=np.maximum(cono,falda)
# cielo: lo que se alcanza desde el centro sin cruzar una línea azul
osc=((h[...,2]<78)|((h[...,0].astype(int)-h[...,2])>22)).astype(np.uint8);osc[(h[...,2].astype(int)-h[...,0])>58]=1;osc[visto>0]=0;osc=cv2.dilate(osc,np.ones((3,3),np.uint8))
lib=(1-osc);n,l=cv2.connectedComponents(lib,connectivity=4);cielo=(l==l[700,1200]).astype(np.uint8);cielo=cv2.morphologyEx(cielo,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
a_mano=poly(h.shape,[(230,-200),(236,0),(246,55),(281,110),(321,180),(346,220),(386,262),(400,290),(430,297),(470,335),(515,378),(622,366),(634,348),(602,323),(592,306),(735,362),(968,350),(995,338),(1003,322),(1030,312),(1055,313),(1078,292),(1105,300),(1165,270),(1170,240),(1200,195),(1260,150),(1330,110),(1360,50),(1435,40),(1480,0),(1560,-200)],1.3,(540,600))
cielo=cielo&(cv2.dilate(a_mano,np.ones((11,11),np.uint8))>0)
cielo=np.maximum(cielo,(visto>90).astype(np.uint8));n,l,st,_=cv2.connectedComponentsWithStats(1-cielo)
for i in range(1,n):
    if st[i,4]<700:cielo[l==i]=1
D=(640,700,1720,960);0 and cv2.imwrite('cielo.png',cv2.resize(np.where(cielo[...,None]>0,h,(0,0,255)).astype(np.uint8)[D[1]-100:D[3],D[0]-100:D[2]+80],None,fx=1.3,fy=1.3))
# repintar el cielo detrás del Fuji: tono de cada fila y grano del propio papel
ok=(cv2.erode(cielo,np.ones((5,5),np.uint8))>0)&(cv2.dilate(visto,np.ones((13,13),np.uint8))==0)
g=h.astype(F);fila=np.zeros((H,3),F)
for y in range(600,960):
    s=ok[y,900:1330];v=g[y,900:1330][s]
    fila[y]=np.median(v,0) if len(v)>60 else fila[y-1]
fila=cv2.GaussianBlur(fila.reshape(H,1,3),(1,41),0).reshape(H,3);lim_=720+385//2.6
for y in range(int(lim_),H):fila[y]=fila[int(lim_)-1]
t=g[765:835,1228:1300];t=t-cv2.GaussianBlur(t,(0,0),9);t=np.concatenate([t,t[:,::-1]],1);t=np.concatenate([t,t[::-1]],0);T=np.tile(t,(9,13,1))[:H,:W]
base=np.repeat(fila[:,None],W,1);cer=difunde(g,ok&(np.abs(np.mgrid[0:H,0:W][0]-840)<140),(8,20,50));base=base*.45+np.where(cer.sum(2,keepdims=True)>0,cer,base)*.55
a=cv2.GaussianBlur(visto.astype(F)/255,(0,0),1.2);a=np.maximum(a,visto.astype(F)/255);borde_=(cielo>0);a=np.where(borde_,a,visto/255.)[...,None]
sinf=np.clip(g*(1-a)+(base+T)*a,0,255).astype(np.uint8)
# el Fuji entero: lo que tapa la barca se completa en azul y nieve
ent=poly(h.shape,[(134,430),(250,420),(300,400),(380,378),(432,350),(500,292),(585,236),(655,148),(718,144),(758,196),(806,254),(856,304),(925,345),(1003,386),(1080,420),(1180,455),(1260,548),(134,548)],f,o)
azul=np.median(h[(falda>200)&(h[...,2]<60)],0);fu=np.where(visto[...,None]>200,g,0);R=np.random.default_rng(5)
nieve=np.median(h[(cono>200)&(h[...,2]>200)],0);yy,xx=np.mgrid[0:H,0:W];zx=(xx-o[0])*f;zy=(yy-o[1])*f
corte=np.interp(zx[0],[380,440,520,600,700,800,900,1000,1080],[385,400,392,402,425,425,412,398,425])+7*np.sin(zx[0]*.043)+5*np.sin(zx[0]*.097+1)
rel=np.where((zy<corte[None,:])[...,None],nieve,azul).astype(F)+T*.8
tapado=poly(h.shape,[(388,388),(436,352),(615,413),(690,415),(740,420),(860,413),(900,405),(975,394),(1003,388),(1080,420),(1180,455),(1260,548),(-90,548),(-60,492),(134,432),(180,462),(230,478),(290,483),(330,492),(380,511),(450,524),(540,535),(640,546),(725,543),(630,500),(545,461),(460,424)],f,o)
ent=np.maximum(visto,tapado);v=np.where(cv2.dilate(tapado,np.ones((9,9),np.uint8))>0,cv2.erode(visto,np.ones((9,9),np.uint8)),255).astype(np.uint8);v=cv2.GaussianBlur(v,(0,0),1.)[...,None]/255.
fuji=np.clip(g*v+rel*(1-v),0,255).astype(np.uint8)
P=(840,770,1372,932);cv2.imwrite('fuji.png',np.dstack([fuji,ent])[P[1]:P[3],P[0]:P[2]]);print('fuji',P,h.shape)
# lo de delante, y el trozo de cielo
al=cv2.GaussianBlur((1-cielo)*255,(0,0),.8);G=(380,760,1800,940);cv2.imwrite('delante.png',np.dstack([h,al])[G[1]:G[3],G[0]:G[2]])
B=(920,765,1280,940);cv2.imwrite('fuji-hueco.png',sinf[B[1]:B[3],B[0]:B[2]]);print('delante',G,'hueco',B)
def pon(b,r,x,y):q=b[y:y+r.shape[0],x:x+r.shape[1]];k=r[:q.shape[0],:q.shape[1],3:]/255.;q[:]=r[:q.shape[0],:q.shape[1],:3]*k+q*(1-k)
L=[sinf[640:960,560:1500]]
for dx in(-170,-430,150):
    s=sinf.copy();pon(s,np.dstack([fuji,ent])[P[1]:P[3],P[0]:P[2]],P[0]+dx,P[1]);pon(s,np.dstack([h,al])[G[1]:G[3],G[0]:G[2]],G[0],G[1]);L.append(s[640:960,560:1500])
cv2.imwrite('zh2.png',cv2.resize(np.concatenate(L),None,fx=1.4,fy=1.4))

Q=[cv2.IMWRITE_WEBP_QUALITY,84]
for n,i in(('cezanne','c'),('hokusai','h'),('degas','d')):cv2.imwrite(S+'/'+n+'.webp',cv2.imread(i+'.png'),Q)
for n in('pera','pera-hueco','fuji','fuji-hueco'):cv2.imwrite(S+'/'+n+'.webp',cv2.imread(n+'.png',-1),[cv2.IMWRITE_WEBP_QUALITY,90])
cv2.imwrite(S+'/hokusai-delante.webp',cv2.imread('delante.png',-1),[cv2.IMWRITE_WEBP_QUALITY,90])
