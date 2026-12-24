/* Las entradas a cada parte, a toda pantalla: tapiz, ovillos, un cuadro y papeles. La del óleo está en color.js. */
{
const{NEUTROCSS,GRISCSS,hebra,ajusta,alVer,ovillo,redondea,denso,letrero,ENTRA,$}=Taller,{azar,lim,mez}=Pintura,{lin,rgbLin}=Taller;
const lch=(L,c,h)=>rgbLin(lin(L,c,h)),grosor=w=>lim(w*.045,26,50);
/* dibuja al acercarse y cuando cambia de tamaño */
const entrada=(id,f)=>alVer($('#'+id),async()=>{const cv=$('#'+id+' canvas');try{await document.fonts.load('200px "IM Fell Double Pica"')}catch{}let m='';new ResizeObserver(()=>{const k=cv.clientWidth+'x'+cv.clientHeight;if(k===m||!cv.clientWidth)return;m=k;const[c,w,h]=ajusta(cv);f(c,w,h,w>h,cv)}).observe(cv)});
const lana=(c,P,g)=>{c.save();c.lineJoin='round';c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=g*.9;c.shadowColor='rgba(0,0,0,.65)';c.shadowBlur=g*.5;c.shadowOffsetX=g*.16*c.getTransform().a;c.shadowOffsetY=g*.26*c.getTransform().a;c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();c.restore();hebra(c,P,g)};
const copia=(cv)=>{const k=document.createElement('canvas');k.width=cv.width;k.height=cv.height;k.getContext('2d').drawImage(cv,0,0);return k};

/* 1. El caso: un tapiz de paños, con las sombras negras de la queja */
entrada('entra-caso',(c,w,h,ap,cv)=>{const sx=lim(w/190,3.6,6.4),sy=sx*.52,nx=Math.ceil(w/sx)+2,ny=Math.ceil(h/sy),m=Math.min(w,h),R=azar(31);
  /* de la sombra a la luz: cada paño, cinco lanas */
  const P=[['#101018','#1d2350','#2b3f94','#4a6fc4','#9db6e2'],['#160d12','#5a1226','#a01f34','#d24a45','#f0a08a'],['#120e1a','#38205c','#653a96','#9465bd','#cfb0de'],['#17120a','#6b4312','#b67a1c','#e2ae35','#f6de8c'],['#08140f','#064a38','#0a8560','#3fb98a','#a9dfc0']],O=[0,2,1,0,3,4,2,0,1,3];
  const k=document.createElement('canvas');k.width=nx;k.height=ny;const x=k.getContext('2d',{willReadFrequently:true});x.setTransform(1/sx,0,0,1/sy,0,0);letrero(x,'El caso',w,h);const T=x.getImageData(0,0,nx,ny).data,t=(i,j)=>i<0||j<0||i>=nx||j>=ny?0:T[(j*nx+i)*4+3];
  const color=(i,j)=>{const a=t(i,j);if(a>120)return'#efe6cf';if(t(i-1,j)>120||t(i+1,j)>120||t(i,j-2)>120||t(i,j+2)>120||t(i+1,j-2)>120)return'#14121a';
    const X=i*sx/m,Y=j*sy/m,q=X*1.05+Y*.42+.10*Math.sin(Y*3.4+X)+.025*Math.sin(Y*8+X*4)+.3,b=Math.floor(q/.44),f=q/.44-b,pa=P[O[((b%10)+10)%10]];
    /* pliegues, y el diente de sierra con que el tapicero funde un tono en otro */
    const pl=.5+.5*Math.sin(f*Math.PI*(2.7+(b%3)*.8)+.9*Math.sin(Y*2.2+b*1.9)+b),lu=pl*.78+.22*Math.sin(Math.PI*f)+(Math.abs((j%10)/10-.5)-.25)*.26+(R()-.5)*.04;return pa[lim(Math.floor(lu*5.1),0,4)]};
  c.fillStyle=NEUTROCSS;c.fillRect(0,0,w,h);const fin=X=>h*(.885+.012*Math.sin(X/w*9)+.007*Math.sin(X/w*31));
  /* urdimbre: asoma en el borde sin tejer */
  for(let i=0;i<nx;i++){const X=i*sx+sx*.5;c.strokeStyle=i&1?'#a79f8b':'#c0b8a2';c.lineWidth=sx*.34;c.beginPath();c.moveTo(X,h*.8);c.lineTo(X+(R()-.5)*sx,h*(.945+R()*.035));c.stroke()}
  for(let j=0;j<ny;j++)for(let e=-1;e<nx;e++){if((e+j)&1)continue;const X=e*sx,Y=j*sy;if(Y>fin(X))continue;c.fillStyle=color(lim(e+1,0,nx-1),j);c.fillRect(X,Y,sx*2-.25,sy*1.15);c.fillStyle=`rgba(0,0,0,${.07+R()*.17})`;c.fillRect(X,Y+sy*.74,sx*2,sy*.4);c.fillStyle=`rgba(0,0,0,.13)`;c.fillRect(X,Y,sx*.28,sy);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(X+sx*.5,Y+sy*.15,sx,sy*.22)}
  const tela=copia(cv),g=grosor(w),x0=ENTRA.sale()*w,y=h*(ap?.27:.24),U=denso(redondea([[-30,y],[w*.2,y+g*.2],[w*.45,y-g*.25],[x0,y],[x0,h+20]],Math.min(110,w*.2)),12);lana(c,U,g);
  /* la trama pasa por encima y por debajo */
  const d=cv.width/w;for(let q=g*.8;q<x0-Math.min(150,w*.28);q+=g*2.7)c.drawImage(tela,q*d,(y-g)*d,g*1.15*d,g*2*d,q,y-g,g*1.15,g*2)});

/* 2. La gramática: ovillos, del claro al oscuro */
entrada('entra-gramatica',(c,w,h,ap)=>{c.fillStyle=NEUTROCSS;c.fillRect(0,0,w,h);const n=ap?8:4.4,r=w/n/2*1.06,pasoY=r*1.62,filas=Math.max(4,Math.ceil(h*.9/pasoY)),R=azar(9),L=[];
  const dy=(h*.93-r-(-r*.1))/(filas-1);for(let j=0;j<filas;j++)for(let i=-1;i<n+1;i++){const x=(i+(j&1?.5:0)+.25)*w/n+(R()-.5)*r*.16,y=-r*.1+j*dy+(R()-.5)*r*.14,u=lim(j/(filas-1),0,1),l=mez(87,25,u**.9),H0=((x/w*330+20+j*24+(R()-.5)*16)%360+360)%360,H=H0>95&&H0<165?mez(H0,162,lim((66-l)/26,0,1)):H0;L.push([x,y,r*(1+R()*.08),lch(l,120,H),j*50+i+3])}
  const pon=o=>{c.save();c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=r*.4;c.shadowOffsetY=r*.22;c.fillStyle='#222';c.beginPath();c.arc(o[0],o[1],o[2]*.96,0,7);c.fill();c.restore();ovillo(c,...o)};
  L.forEach(pon);const g=grosor(w),xa=ENTRA.arriba.gramatica()*w,x0=ENTRA.sale()*w,P=ap?[[xa,-20],[xa,h*.2],[w*.36,h*.24],[w*.3,h*.46],[w*.56,h*.47],[w*.72,h*.2],[x0,h*.36],[x0,h+20]]:[[xa,-20],[xa,h*.13],[w*.16,h*.2],[w*.2,h*.42],[w*.6,h*.38],[x0,h*.5],[x0,h+20]];
  const U=denso(redondea(P,1e4),12);lana(c,U,g);
  /* algún ovillo se pone por delante */
  const cerca=(p)=>L.reduce((a,o)=>Math.hypot(o[0]-p[0],o[1]-p[1])<Math.hypot(a[0]-p[0],a[1]-p[1])?o:a);const f=cerca(U[Math.round(U.length*.34)]);pon(f);
  c.save();c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=14;c.shadowOffsetY=5;c.fillStyle='#e4e3df';letrero(c,'La gramática',w,h);c.restore()});

/* 4. Cuadros: un detalle de Van Gogh, sin retocar; la hebra pasa por delante */
entrada('entra-cuadros',(c,w,h,ap)=>{const g=grosor(w),xa=ENTRA.arriba.cuadros()*w,x0=ENTRA.sale()*w;lana(c,denso(redondea([[xa,-20],[xa,h*.3],[ap?w*.5:w*.3,h*.38],[ap?w*.66:w*.5,h*.54],[x0,h*(ap?.5:.62)],[x0,h+20]],1e4),12),g);c.fillStyle='#17150f';letrero(c,'Los cuadros',w,h,ap?.925:.86)});

/* 5. Tu turno: papeles recortados */
entrada('entra-turno',(c,w,h,ap)=>{c.fillStyle=NEUTROCSS;c.fillRect(0,0,w,h);const R=azar(58),K=[[58,95,38],[80,95,88],[34,80,285],[55,75,150],[70,60,10],[28,60,320],[66,60,235],[90,30,95],[46,90,30],[24,40,265],[74,85,70],[42,60,190]].map(q=>lch(...q)),nx=ap?5:3,ny=ap?4:6,H=h*.86;
  const hoja=([x,y,a,b,g,k])=>{c.save();c.translate(x,y);c.rotate(g);c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=18;c.shadowOffsetX=4;c.shadowOffsetY=9;c.fillStyle=k;c.beginPath();c.moveTo(-a*.5,-b*.48);c.lineTo(a*.49,-b*.5);c.lineTo(a*.5,b*.49);c.lineTo(-a*.485,b*.5);c.closePath();c.fill();c.shadowColor='transparent';c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=1;c.stroke();c.restore()};
  const A=[];let u=0;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)A.push([(i+.5+(R()-.5)*.3)*w/nx,(j+.42+(R()-.5)*.2)*H/ny,w/nx*(1.35+R()*.4),H/ny*(1.3+R()*.35),(R()-.5)*.5,K[(u++*5+j*3)%12],R()]);A.sort((a,b)=>a[6]-b[6]);
  A.forEach(hoja);/* parches: el mismo color sobre vecinos distintos */
  const l=Math.min(w,h)*.13,p=lch(62,24,75);for(const[x,y,g]of ap?[[.13,.2,.12],[.46,.34,-.2],[.9,.2,.1]]:[[.22,.14,.12],[.8,.3,-.2],[.3,.5,.1]])hoja([x*w,y*h,l,l,g,p]);
  const g=grosor(w),xa=ENTRA.arriba.turno()*w,x0=ENTRA.sale()*w,U=denso(redondea(ap?[[xa,-20],[xa,h*.2],[w*.24,h*.3],[w*.3,h*.5],[w*.66,h*.44],[x0,h*.5],[x0,h+20]]:[[xa,-20],[xa,h*.2],[w*.2,h*.28],[w*.3,h*.44],[x0,h*.46],[x0,h+20]],1e4),12);lana(c,U,g);
  /* dos papeles la sujetan */
  for(const[f,s,k]of[[.3,.9,3],[.62,-.35,1]]){const q=U[Math.round(U.length*f)];hoja([q[0],q[1],g*3.4,g*2.6,s,K[k]])}
  /* el título está recortado: se ve la mesa */
  const d=c.getTransform().a,k=()=>{const e=document.createElement('canvas');e.width=c.canvas.width;e.height=c.canvas.height;const x=e.getContext('2d');x.setTransform(d,0,0,d,0,0);return x},t=k(),v=k();v.fillStyle='#000';v.fillRect(0,0,w,h);v.globalCompositeOperation='destination-out';letrero(v,'Tu turno',w,h);
  t.fillStyle=NEUTROCSS;letrero(t,'Tu turno',w,h);t.globalCompositeOperation='source-atop';const z=Math.min(w/1000,1);t.shadowColor='rgba(0,0,0,.6)';t.shadowBlur=8*d*z;t.shadowOffsetX=2.5*d*z;t.shadowOffsetY=4.5*d*z;t.drawImage(v.canvas,0,0,w,h);c.drawImage(t.canvas,0,0,w,h)});
}
