"""La franja «Mancha» de la portada: el bodegón a la aguada, sin una línea.
Lee la luz, el color y las normales de blanco/escena/ y los reparte en pocas manchas.
También deja img/*-mancha-cuarto.webp, sin el limón ni la jarra (lo usa ../bodegon.js).
Uso, desde la raíz: python3 taller/mancha.py (necesita numpy, scipy y pillow)."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc, zoom
rng=np.random.default_rng(3)
F={'ancha':(1600,1000),'alta':(960,1700)}
def ruido(H,W,*ss):
    t=0
    for s,p in ss:
        k=max(1,int(s/4));g=gf(rng.standard_normal((H//k+2,W//k+2)),s/k);g=zoom(g,k,order=1)[:H,:W] if k>1 else g[:H,:W];t=t+p*g/g.std()
    return t
for v,(W,H),cuarto in [(v,t,q) for v,t in F.items() for q in(False,True)]:
    L=lambda n:np.asarray(Image.open(f'blanco/escena/{v}-{n}.webp').convert('RGB').resize((W,H),3),float)
    d,c,n=L('dia'),L('color'),L('normal');w=np.array([.3,.59,.11]);ld=d@w
    # la mano tiembla: se mueven un poco las orillas
    yy,xx=np.mgrid[0:H,0:W].astype(float);dx=ruido(H,W,(38,3.2),(9,1.));dy=ruido(H,W,(38,3.2),(9,1.))
    T=lambda a:mc(a.astype(float),[yy+dy,xx+dx],order=1,mode='nearest')
    N=n/127.5-1;pared=(n[...,2]>245)&(np.abs(n[...,0]-128)<6)&(np.abs(n[...,1]-128)<6)
    limon=(c[...,2]<120)&(c[...,1]>165)&(yy>H*.5);jarra=(c[...,1]<165)&(c[...,0]-c[...,2]>60)&~limon&(yy>H*.4)
    limon,jarra=[gf(m.astype(float),3)>.5 for m in(limon,jarra)]
    if cuarto:# se borran las dos cosas: cada fila se rellena con lo que tiene a los lados
        hueco=gf((limon|jarra).astype(float),9)>.04
        for y in np.nonzero(hueco.any(1))[0]:
            m=hueco[y]
            for a in(d,n):
                for k in range(3):a[y,m,k]=np.interp(xx[y,m],xx[y,~m],a[y,~m,k])
        ld=d@w;N=n/127.5-1;pared=(n[...,2]>245)&(np.abs(n[...,0]-128)<6)&(np.abs(n[...,1]-128)<6);limon=jarra=np.zeros((H,W),bool)
    mesa=(~pared|(yy>H*.88))&~limon&~jarra&(yy>H*.6)
    sol=np.array([-.62,.55,.56]);nl=(gf(N,(3,3,0))*sol).sum(-1)
    V=np.array([236,64,700,638] if v=='ancha' else [91,125,667,830]);vent=(xx>V[0])&(xx<V[2])&(yy>V[1])&(yy<V[3])
    mar=vent&(gf(ld,4)<150)&(yy>V[1]+(V[3]-V[1])*.35);luz=gf(ld,4);u=(np.quantile(luz[mesa],.15)+np.quantile(luz[mesa],.97))/2
    # capas, de la más clara a la más oscura: máscara, fuerza
    capas=[(~vent&(yy<H)&~mesa&~limon&~jarra,.38),(mesa&(luz<u),.44),(mar,.46),
           (limon&(nl<.36),.50),(limon&(nl<.02),.30),
           (jarra,.24),(jarra&(nl<.50),.44),(jarra&(nl<.12),.62)]
    gr=ruido(H,W,(.8,1),(2.2,.8));nube=ruido(H,W,(70,1),(26,.6));D=np.zeros((H,W))
    for m,op in capas:
        m=np.clip(gf(T(m),1.6)*3-1,0,1);filo=np.clip(m-gf(m,6),0,1)
        D=1-(1-D)*(1-np.clip(m*op*(1+.10*nube+.07*gr)+filo*.36*op,0,.97))
    papel=np.array([245,234,210.]);tinta=np.array([40,26,20.])
    im=papel*(1+gr[...,None]*.008)*(1-D[...,None])+tinta*D[...,None]
    Image.fromarray(im.clip(0,255).astype('u1')).save(f"img/{v}-mancha{'-cuarto' if cuarto else ''}.webp",quality=78)
