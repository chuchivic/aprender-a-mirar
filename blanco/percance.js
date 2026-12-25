/* Accidentes al modo de Richard Schmid: un golpe de espátula, una pincelada seca, un borde perdido. Uno por sección como mucho. Se tapan o se guardan en este aparato. */
window.Memoria=(()=>{const K='blanco';let d={};try{d=JSON.parse(localStorage.getItem(K))||{}}catch{}
return{get:n=>d[n],pon(n,v){d[n]=v;try{localStorage.setItem(K,JSON.stringify(d))}catch{}},borra(){d={};try{localStorage.removeItem(K)}catch{}}}})();
window.Percance=(()=>{
const{TR,lim,mez}=Pintura,calma=matchMedia('(prefers-reduced-motion:reduce)').matches,C=9,F=Math.random,hechos=new Set;
const DICE={espatula:'Se ha ido la espátula.',seco:'El pincel iba seco.',borde:'Se ha perdido un borde.'};
/* recuadro de un segmento con un margen r */
const caja=(x0,y0,x1,y1,r)=>[Math.min(x0,x1)-r,Math.min(y0,y1)-r,Math.max(x0,x1)+r,Math.max(y0,y1)+r];
/* recorre los puntos a menos de r de (x,y) donde se puede pintar */
const disco=(S,x,y,r,f)=>{for(let Y=Math.max(1,Math.ceil(y-r));Y<=Math.min(S.H-2,y+r);Y++)for(let X=Math.max(1,Math.ceil(x-r));X<=Math.min(S.W-2,x+r);X++){const n=Y*S.W+X;if((X-x)**2+(Y-y)**2<r*r&&!(S.zona&&!S.zona[n]))f(n,X,Y)}};
/* arrastra una hoja o un pincel de (x0,y0) a lo largo de l, con ángulo a y medio ancho R. Solo deja pintura donde toca: lo alto de la tela y de lo ya pintado.
   carga: cuánta lleva · gasta: cuánta pierde al final · roto: cuánto se abren las cerdas · canto: 1 si un lado queda nítido y con reborde · afila: cuánto se estrecha */
const barrido=(S,x0,y0,a,l,R,q,{carga,gasta,roto,canto,h,afila=0,comba=0,n=14})=>{const u=S.W/720,c=Math.cos(a),s=Math.sin(a),lado=F()<.5?-1:1,N=Math.ceil(R*2)+1,hoja=new Float32Array(N*C),raya=new Float32Array(N),punta=new Float32Array(N),f=F()*6,hecho=new Set,bk=Math.abs(comba);
  for(let i=0,p=0;i<N;i++){for(let b=0;b<C;b++)hoja[i*C+b]=q[b];if(i%Math.max(1,Math.round(2*u))===0)p=F();raya[i]=.25*Math.sin(i/u*.35+f)+.2*Math.sin(i/u*.9+f*2)+.55*p;punta[i]=(Math.sin(i/u*.3+f)*3+p*4)*u*(canto?.6:1.6)+(canto?0:Math.abs(i/R-1)**2*14*u)}
  const M=Math.round(3*u),K=caja(x0,y0,x0+c*l,y0+s*l,R+bk+4*u);let k=0;
  return{caja:K,paso(){const d0=l*k/n,d1=l*++k/n,m=(d0+d1)/2,L=[];
    disco(S,x0+c*m,y0+s*m,R+bk+l/n+2,(j,X,Y)=>{const dx=X-x0,dy=Y-y0,d=dx*c+dy*s,v=(dy*c-dx*s-comba*Math.sin(d/l*Math.PI))*lado;if(d<d0||d>=d1||v<-R||v>R||hecho.has(j))return;hecho.add(j);
      const i=Math.round(v+R),pico=S.h[j]-(S.h[Math.max(0,j-M)]+S.h[Math.min(S.h.length-1,j+M)]+S.h[Math.max(0,j-M*S.W)]+S.h[Math.min(S.h.length-1,j+M*S.W)])/4;if(d>punta[i])L.push([d,v,j,(TR[(Y&255)*256+(X&255)]-.55)*.7*Math.max(.35,1-S.h[j]*1.5)+lim(pico*2.6,-.6,.6)])});
    L.sort((p,r)=>p[0]-r[0]);
    for(const[d,v,j,alto]of L){const i=Math.round(v+R),t=d/l,w=v/R/(1-afila*t),o=i*C,J=j*C,hj=S.h[j],fuera=canto?Math.max(0,w)**3:w**4,pone=lim((carga-gasta*t*t-.5*fuera-raya[i]*roto*(.4+.6*t)+alto)*3,0,1);
      if(hj>.02)for(let b=0;b<C;b++)hoja[o+b]+=(S.k[J+b]-hoja[o+b])*.007;
      if(pone<=.03)continue;const H=h*(.75+.6*raya[i])+(canto&&w<-.88?.3*(1-t*.6):0);
      for(let b=0;b<C;b++)S.k[J+b]=hj<.01?hoja[o+b]:mez(S.k[J+b],hoja[o+b],pone);S.h[j]=canto?mez(hj,H,pone):hj+H*pone}
    S.sucio(...K);return k<n}}};
/* cada tipo devuelve su recuadro y los pasos que lo pintan */
const TIPOS={
  /* un golpe plano: un canto queda nítido y el otro se rompe */
  espatula(S,x,y,q){const u=S.W/720,l=(125+F()*70)*u,a=(F()<.5?0:Math.PI)+(F()<.5?-1:1)*(.2+F()*.8);return barrido(S,x-Math.cos(a)*l*.35,y-Math.sin(a)*l*.35,a,l,(15+F()*9)*u,q,{carga:1.15,gasta:1.15,roto:.55,canto:1,h:.26,comba:(F()-.5)*8*u})},
  /* dos o tres pasadas con el pincel casi sin pintura: el color se queda en lo alto */
  seco(S,x,y,q){const u=S.W/720,a=F()*6.28,T=[];for(let i=0,m=2+F()*2|0;i<m;i++){const l=(105+F()*75)*u,g=a+(F()-.5)*.45,o=(i-(m-1)/2)*30*u,X=x-Math.sin(a)*o+(F()-.5)*30*u,Y=y+Math.cos(a)*o+(F()-.5)*30*u;T.push(barrido(S,X-Math.cos(g)*l/2,Y-Math.sin(g)*l/2,g,l,(13+F()*9)*u,q,{carga:.62,gasta:.55,roto:.85,canto:0,h:.13,afila:.55,comba:(F()-.5)*26*u,n:9}))}
    return{caja:[0,1,2,3].map(i=>Math[i<2?'min':'max'](...T.map(t=>t.caja[i]))),paso(){if(!T[0].paso())T.shift();return T.length>0}}},
  /* una pasada blanda por donde más corta: la pintura se va detrás y el borde desaparece */
  borde(S,x,y){const u=S.W/720,R=(20+F()*8)*u,l=(75+F()*35)*u,en=(X,Y)=>Math.round(lim(Y,0,S.H-1))*S.W+Math.round(lim(X,0,S.W-1));S.pinta();
    const luz=j=>S.rgb[j*4]*.3+S.rgb[j*4+1]*.6+S.rgb[j*4+2]*.1;let mejor=-1,a=0;
    for(let i=0;i<12;i++){const g=i*.5236+F()*.3,c=Math.cos(g),s=Math.sin(g);let v=0;for(const o of[-10,0,10])for(const d of[8,18])v+=Math.abs(luz(en(x+c*d*u-s*o*u,y+s*d*u+c*o*u))-luz(en(x-c*d*u-s*o*u,y-s*d*u+c*o*u)));if(v>mejor){mejor=v;a=g}}
    const c=Math.cos(a),s=Math.sin(a),x0=x-c*l*.4,y0=y-s*l*.4,n=20,v=new Float32Array(C),raya=Float32Array.from({length:32},()=>.45+.55*F());let k=0;
    const K=caja(x0,y0,x0+c*l,y0+s*l,R+2);
    return{caja:K,paso(){const t=k/n,X0=x0+c*l*t,Y0=y0+s*l*t,p=l/n*1.6,L=[];
      disco(S,X0,Y0,R,(j,X,Y)=>L.push([j,X,Y,(1-((X-X0)**2+(Y-Y0)**2)/(R*R))*raya[Math.round(((Y-Y0)*c-(X-X0)*s)/u/1.8)&31]]));
      const nuevo=L.map(([j,X,Y,d])=>{const w=.62*Math.min(1,d*1.6)*(1-.5*t),h0=S.h[j];let h=h0*(1-w);v.fill(0);for(let b=0;b<C;b++)v[b]=S.k[j*C+b]*h;
        for(const m of[-.6,0,.6]){const i=en(X-c*p-s*p*m,Y-s*p+c*p*m),e=S.h[i]*w/3;h+=e;for(let b=0;b<C;b++)v[b]+=S.k[i*C+b]*e}return h<.003?[j,h0*(1-w)]:[j,h,...v.map(z=>z/h)]});
      for(const[j,h,...q]of nuevo){S.h[j]=h;for(let b=0;b<q.length;b++)S.k[j*C+b]=q[b]}
      S.sucio(...K);return++k<n}}}};
const copia=(S,[a,b,c,d])=>{const w=c-a,k=new Float32Array(w*(d-b)*C),h=new Float32Array(w*(d-b));for(let y=b;y<d;y++){const i=y*S.W+a,j=(y-b)*w;h.set(S.h.subarray(i,i+w),j);k.set(S.k.subarray(i*C,(i+w)*C),j*C)}return{k,h}};
const pasa=(m,sec,tipo,x,y,q,libre)=>{const S=m.S,p=TIPOS[tipo](S,x,y,q),R=p.caja.map((v,i)=>Math.round(lim(v,0,i%2?S.H:S.W))),antes=copia(S,R);let despues,vivo=true,aviso;hechos.add(sec);
  /* si se deshace, el accidente y su aviso se van juntos */
  const quita=()=>{vivo=false;aviso?.remove()};m.vuelta?.aparte(R,quita);
  const suelta=f=>{const z=S.zona;if(libre)S.zona=null;const r=f();S.zona=z;return r};
  if(tipo==='espatula')window.Sonido?.raspa();else window.Sonido?.roce(tipo==='seco'?2:.8);
  const paso=()=>{if(!vivo)return;if(m.vuelta?.ej){requestAnimationFrame(paso);return}let r=true;for(let i=0;i<(calma?1e3:1)&&r;i++)r=suelta(p.paso);if(r)requestAnimationFrame(paso);else{despues=copia(S,R);ofrece()}};
  const ofrece=()=>{const e=aviso=document.createElement('div');e.className='percance';if((R[1]+R[3])/2>S.H/2)e.classList.add('arriba');e.innerHTML='<span role="status"></span><button>Taparlo</button><button>Me lo quedo</button>';const M=matchMedia('(max-width:800px),(max-height:480px),(pointer:coarse) and (max-width:1100px) and (max-aspect-ratio:1/1)').matches;M?m.cv.parentNode.after(e):m.cv.parentNode.append(e);
    const[t,no,si]=e.children;e.addEventListener('click',()=>{if(m.vuelta?.ej)m.vuelve()},true);requestAnimationFrame(()=>t.textContent=DICE[tipo]);const adios=s=>{const f=e.contains(document.activeElement);no.remove();si.remove();t.textContent=s;if(f)m.cv.focus({preventScroll:true});setTimeout(()=>e.remove(),2600)};
    /* tapar devuelve solo lo que no hayas repintado después */
    no.onclick=()=>{const[a,b,c,d]=R,w=c-a;for(let Y=b;Y<d;Y++)for(let X=a;X<c;X++){const i=Y*S.W+X,j=(Y-b)*w+X-a;if(S.h[i]!==despues.h[j]||antes.h[j]===despues.h[j]&&antes.k[j*C]===despues.k[j*C])continue;S.h[i]=antes.h[j];for(let o=0;o<C;o++)S.k[i*C+o]=antes.k[j*C+o]}S.sucio(...R);const P=m.vuelta?.pasos;if(P?.at(-1)?.quita===quita){P.pop();m.mandos()}adios('Tapado. Aquí no ha pasado nada.')};
    si.onclick=()=>{S.pinta();const s=m.cv.width/S.W,l=Math.min(Math.max(R[2]-R[0],R[3]-R[1],150*S.W/720),S.H),cx=lim((R[0]+R[2])/2,l/2,S.W-l/2),cy=lim((R[1]+R[3])/2,l/2,S.H-l/2),c=document.createElement('canvas');c.width=c.height=360;c.getContext('2d').drawImage(m.cv,(cx-l/2)*s,(cy-l/2)*s,l*s,l*s,0,0,360,360);
      const L=(Memoria.get('percances')||[]).filter(v=>v.s!==sec);L.push({s:sec,t:tipo,i:c.toDataURL('image/jpeg',.82)});Memoria.pon('percances',L);dispatchEvent(new Event('percance'));adios('Guardado. Lo verás al final.')}};
  paso()};
return{pasa,
  /* se llama al levantar el pincel; de vez en cuando, algo cae */
  mira(m,{s,libre},x,y){m.dados=(m.dados||0)+1;if(hechos.has(s)||m.dados<4||F()>.3)return;const tipos=Object.keys(TIPOS);pasa(m,s,tipos[F()*tipos.length|0],x,y,m.pincel.color(),libre)}}})();
