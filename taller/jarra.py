"""La jarra de tiza de «Sin línea». Desde sin-linea/: python3 ../taller/jarra.py (numpy, scipy y pillow)."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf,binary_erosion,label
W,H=900,1000;rng=np.random.default_rng(4)
ys=np.array([-1.3,-1.27,-1,-.6,-.25,.15,.5,.72,.95,1.12,1.2]);rs=np.array([.40,.44,.60,.75,.78,.68,.47,.36,.33,.39,.43])
from scipy.interpolate import PchipInterpolator as PI
yy=np.linspace(-1.3,1.2,600);rr=PI(ys,rs)(yy)
def sm(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def f(p):
    x,y,z=p;q=np.hypot(x,z);r=np.interp(y,yy,rr);d=(q-r)*.75;d=np.maximum(d,np.maximum(y-1.2,-1.3-y))
    d=np.maximum(d,-np.maximum((q-(r-.05))*.75,.55-y))
    # asa a la izquierda
    a=np.hypot((x+.60)/.42,(y-.50)/.50);dd=np.hypot((a-1)*.42,z*.8)-.066;dd=np.maximum(dd,(x+.40)*.8)
    d=sm(d,dd*.8,.05)
    X,Y,Z=x+1.02,y+1.08,z-.62;c,s=np.cos(.35),np.sin(.35);X,Z=X*c+Z*s,-X*s+Z*c
    n=np.sqrt((X/.36)**2+(Y/.245)**2+(Z/.245)**2);l=(n-1)*.22;l=sm(l,np.sqrt((np.abs(X)-.34)**2+Y*Y+Z*Z)-.055,.07)
    return np.minimum(np.minimum(d,l),y+1.3)
def march(o,d,n,tmax=9):
    t=np.full(o.shape[1:],.01);
    for _ in range(n):t=np.minimum(t+f(o+d*t)*.9,tmax)
    return t
u,v=np.meshgrid((np.arange(W)+.5)/W*2-1,1-(np.arange(H)+.5)/H*2)
cam=np.array([-.1,.75,6.6]);fw=np.array([-.12,-.12,0])-cam;fw/=np.linalg.norm(fw);ri=np.cross(fw,[0,1,0]);ri/=np.linalg.norm(ri);up=np.cross(ri,fw)
k=.262;d=fw[:,None,None]+ri[:,None,None]*(u*k*W/H)+up[:,None,None]*(v*k);d/=np.linalg.norm(d,axis=0)
o=np.broadcast_to(cam[:,None,None],d.shape);t=march(o,d,90,14);p=o+d*t;hit=f(p)<.02
e=.004;n=np.stack([f(p+np.array(a)[:,None,None]*e)-f(p-np.array(a)[:,None,None]*e) for a in np.eye(3)]);n/=np.linalg.norm(n,axis=0)+1e-9
L=np.array([-.80,.52,.36]);L/=np.linalg.norm(L)
mesa=hit&(p[1]<-1.292);cosa=hit&~mesa&(np.hypot(p[0]+.3,p[2])<1.9)
nl=np.clip((n*L[:,None,None]).sum(0),0,1)
q=p+n*.02;ld=np.broadcast_to(L[:,None,None],q.shape);tt=np.full(q.shape[1:],.02);so=np.ones(q.shape[1:])
for _ in range(60):s=f(q+ld*tt);so=np.minimum(so,np.clip(s*9/tt,0,1));tt+=np.clip(s,.02,.2)
nl*=so;F=.115
im=np.full((H,W),F)
im=np.where(cosa,F+.80*nl**.85,im)
fall=np.clip(1-(p[0]+1.6)/3.4,0,1)*np.exp(-np.clip(-p[2],0,9)*.75)
im=np.where(mesa,F+.62*nl*fall,im);im=gf(im,.9)
# grano de barra conté
g=gf(rng.random((H,W)),.75);g=(g-g.mean())/g.std();vv=np.arange(H)[:,None];g+=.35*np.sin(vv*2*np.pi/5.2)
im2=np.clip(im+g*(.018+.10*im*(1-im)*1.6),0,1)
ink=np.array([24,17,15.]);pap=np.array([240,226,198.]);Image.fromarray((ink+(pap-ink)*im2[...,None]).clip(0,255).astype('u1')).save('img/jarra.webp',quality=84)
# contorno de la jarra (sin limón): línea de tiza
limon=cosa&(p[0]<-.62)&(p[1]<-.7)&(p[2]>.2);J=cosa&~limon
m=J.copy();edge=m^binary_erosion(m,iterations=2);edge&=~gf(limon.astype(float),2).astype(bool)
a=gf(edge.astype(float),1.3);a=np.clip(a*1.9,0,1)*np.clip(.86+.16*g,0,1)
out=np.zeros((H,W,4),'u1');out[...,:3]=(247,238,218);out[...,3]=(a*255).astype('u1');Image.fromarray(out).save('img/tiza.webp',lossless=True)
# la mancha única: mismo tono que el fondo
b=gf(im,2);lab,_=label(b<F+.05);M=lab==lab[40,40];print('fondo+sombra',M.mean(),'de la jarra',(M&J).sum()/J.sum(),'borde perdido',(M&edge).sum()/edge.sum())
mm=gf(M.astype(float),1.2);o2=np.zeros((H,W,4),'u1');o2[...,:3]=(196,98,58);o2[...,3]=(mm*235).astype('u1');Image.fromarray(o2).save('img/una.webp',quality=80)
