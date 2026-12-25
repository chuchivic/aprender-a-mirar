/* La hebra por el margen, de una entrada a la siguiente. Pasa por detrás de los cuadros; en el óleo es pintura. */
{
const{GRISCSS,redondea,denso,ENTRA}=Taller,{lim,mez}=Pintura,{cerdas}=Estudio,f1=n=>n.toFixed(1);
const traza=(l,extra='')=>l.map(k=>`<path d="M${k.p.map(p=>p.map(f1).join()).join('L')}" stroke="${k.c}" stroke-width="${f1(k.w)}"${extra}/>`).join('');
/* lana torcida en SVG: un contorno relleno y dos trazos de torsión */
function lana(pts,g0,g1,g2,d,fin){const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const T=L.at(-1),gr=l=>g1+(g0-g1)*(1-lim(l/d,0,1))+(g2-g1)*(1-lim((T-l)/d,0,1));
  const A=[],B=[];pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],k=gr(L[i])/2;A.push([p[0]+n[0]*k,p[1]+n[1]*k]);B.push([p[0]-n[0]*k,p[1]-n[1]*k])});
  let O='',W='';for(let i=1,r=0;i<pts.length;i++){const[ax,ay]=pts[i-1],[bx,by]=pts[i],l=L[i]-L[i-1];if(!l)continue;const tx=(bx-ax)/l,ty=(by-ay)/l;for(;r<l;){const g=gr(L[i-1]+r),x=ax+tx*r,y=ay+ty*r,k=g*.47,q=(u,v)=>f1(x+tx*u-ty*v)+' '+f1(y+ty*u+tx*v);O+=`M${q(-g*.36,-k)}L${q(g*.36,k)}`;W+=`M${q(-g*.2,-k)}L${q(g*.52,k)}`;r+=g*.42}r-=l}
  let s=`<path d="M${[...A,...B.reverse()].map(p=>p.map(f1).join()).join('L')}Z" fill="${GRISCSS}"/><path d="${O}" stroke="#0003" stroke-width="${f1(Math.max(.8,g1*.09))}"/><path d="${W}" stroke="#ffffff28" stroke-width="${f1(Math.max(.8,g1*.1))}"/>`;
  /* cabos sueltos en la punta */
  if(fin){const[x,y]=pts.at(-1);for(let i=-3;i<=3;i++)s+=`<path d="M${f1(x+i*g2*.14)} ${f1(y-2)}q${f1(i*g2*.05)} ${f1(g2*.5)} ${f1(i*g2*.17)} ${f1(g2*(1.1-Math.abs(i)*.13))}" stroke="${GRISCSS}" stroke-width="${f1(g2*.13)}"/>`}return s}

for(const m of document.querySelectorAll('.tramo')){const v=document.createElementNS('http://www.w3.org/2000/svg','svg');v.setAttribute('aria-hidden','true');v.setAttribute('fill','none');m.prepend(v);const todas=[...m.querySelectorAll('section')],oleo=m.id==='tramo-oleo',sig=m.dataset.sigue;
  const dib=()=>{const S=todas.filter(s=>s.offsetHeight),w=m.clientWidth,h=m.clientHeight,b=m.getBoundingClientRect(),q=e=>{const r=e.getBoundingClientRect();return{x:r.left-b.left,y:r.top-b.top,X:r.right-b.left,Y:r.bottom-b.top,h:r.height}};
    const tumbado=matchMedia('(max-height:480px) and (min-aspect-ratio:1/1)').matches,movil=w<=700||tumbado,g0=lim(w*.045,26,50),mar=q(S[0]).x+parseFloat(getComputedStyle(S[0]).paddingLeft),g=lim(mar*.36,7,24),x0=ENTRA.sale()*w,iz=mar*.46,de=w-iz,d=movil?70:320,tr=[];
    let lado=null,P=[[x0,oleo?-innerHeight*.13:-2]],mat=oleo?'oleo':'lana';const x=()=>lado===null?x0:lado?de:iz,corta=n=>{tr.push([mat,P]);P=[];mat=n};
    if(movil){lado=1;P.push([x0,14],[de,30])}else if(q(S[0].querySelector('.cuadro')).X<x0+g0){lado=1;P.push([x0,34],[de,34],[de,120])}
    /* con el móvil tumbado los cuadros van a la izquierda y se quedan fijos: la hebra baja por el margen */
    if(!tumbado)S.forEach((s,i)=>{const e=s.querySelector('.cuadro');if(!e||s.id==='tapiz')return;const c=q(e),t=q(s);
      if(s.id==='mezclados'){const ye=c.y+c.h*.7,ys=c.y+c.h*(380/600);P.push([x(),ye],[c.x+6,ye]);corta('oleo');P.push([c.X-6,ys]);if(w-mar-c.X<8){P.push([de,ys],[de,ys+40]);lado=1}else{const xs=c.X+36,yy=t.Y+lim((q(S[i+1].querySelector('h2')).y-t.Y)*.45,18,60);P.push([xs,ys],[xs,yy],[iz,yy],[iz,yy+50]);lado=0}return}
      const cerca=lado===null||(lado?w-mar-c.X<8:c.x-mar<8),lejos=lado===null||(lado?c.x-mar<8:w-mar-c.X<8),y=c.y+c.h*.6;
      if(cerca&&lejos){const a=x();if(lado===null)P.push([a,c.y+c.h*.3]);const n=lado===null?0:1-lado,xn=n?de:iz;if(oleo&&i===S.length-1){/* la última del óleo: la pintura vuelve a ser lana */P.push([a,y],[w/2,y]);corta('lana');P.push([w/2,y],[xn,y])}else P.push([a,y],[xn,y]);lado=n;P.push([xn,Math.min(y+60,c.Y+20)])}
      else if(cerca){const a=x(),o=lado?c.X-60:c.x+60;P.push([a,c.y+c.h*.3],[o,c.y+c.h*.3],[o,c.y+c.h*.72],[a,c.y+c.h*.72])}});
    let g2=g0,fin=false;
    if(sig){const xs=ENTRA.arriba[sig]()*w,yy=h-lim(w*.07,38,90);P.push([x(),yy],[xs,yy],[xs,h+3])}
    else{/* el tapiz final: entra por arriba y sale por abajo */
      const T=q(m.querySelector('#tz-marco')),t=q(S.at(-1)),xs=ENTRA.tapiz(w);g2=ENTRA.grosorTapiz(w);const yy=t.y+(movil?20:36);P.push([x(),yy]);if(Math.abs(xs-x())>1)P.push([xs,yy]);P.push([xs,T.y+3]);corta('lana');tr.push(['cabo',[[xs,T.Y-3],[xs,T.Y+(movil?14:90)]]]);P=[]}
    if(P.length)tr.push([mat,P]);
    v.setAttribute('viewBox',`0 0 ${w} ${h}`);v.innerHTML=tr.map(([k,p],i)=>{const u=denso(redondea(p,movil?22:46),k==='oleo'?24:16),a=i?g:g0,z=i===tr.length-(sig?1:2)?g2:g;return k==='oleo'?traza(cerdas(u,a,g,0,z,d)):k==='cabo'?lana(u,g2,g2,g2,d,true):lana(u,a,g,z,d)}).join('')};
  let pide=0;new ResizeObserver(()=>{cancelAnimationFrame(pide);pide=requestAnimationFrame(dib)}).observe(m);
  if(oleo){const y=new IntersectionObserver(e=>{if(e.some(k=>k.isIntersecting)){y.disconnect();m.classList.add('ya')}},{threshold:.35});m.querySelectorAll('.cuadro').forEach(e=>y.observe(e))}}
}
