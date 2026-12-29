/* La pared: siete cuadros a oscuras y una vela que llevas tú.
   La lista de enlaces está en index.html y vale por sí sola; esto la convierte en pared si hay WebGL 2. Si no, se queda la lista.
   Cada cuadro se pinta en un lienzo pequeño (PINTA) y un sombreador le pone la luz, el marco y la sombra.
   Lo que se cuelga al lado se lee de lo que cada historia guarda en el aparato (HECHO). Aquí no se escribe nada de eso. */
{
const $=s=>document.querySelector(s),lim=(v,a,b)=>Math.max(a,Math.min(b,v)),suave=v=>{v=lim(v,0,1);return v*v*(3-2*v)};
const calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv=$('#luz'),g=cv.getContext('webgl2',{alpha:false,antialias:false});
/* las imágenes entran cuando llegan: cada cuadro se vuelve a pintar entonces */
const foto=n=>{const i=new Image;i.onload=()=>{pideTodo();pide()};i.src=`img/pared/${n}.webp`;return i},hay=i=>i.naturalWidth>0;
let F;
/* ---- lo que se pinta en cada cuadro. c: lienzo; w, h: lo que mide; t: segundos que lleva despierto ---- */
const cubre=(c,i,w,h,cx=.5,cy=.5,z=1)=>{if(!hay(i)){c.fillStyle='#2a1712';return c.fillRect(0,0,w,h)}const k=Math.max(w/i.naturalWidth,h/i.naturalHeight)*z,a=w/k,b=h/k;c.drawImage(i,(i.naturalWidth-a)*cx,(i.naturalHeight-b)*cy,a,b,0,0,w,h)};
const papel=(c,x,y,w,h,tono)=>{c.save();c.beginPath();for(let k=0;k<=60;k++){const u=k/15,l=Math.floor(u)%4,f=u%1,r=1.2*Math.sin(k*7.3);const p=[[x+f*w,y+r],[x+w+r,y+f*h],[x+w-f*w,y+h+r],[x+r,y+h-f*h]][l];c[k?'lineTo':'moveTo'](...p)}c.closePath();c.shadowColor='#0009';c.shadowBlur=6;c.shadowOffsetY=3;c.fillStyle=tono||'#ecd9b0';c.fill();c.shadowColor='transparent';c.clip();if(hay(F.papel)){c.globalAlpha=.55;c.globalCompositeOperation='multiply';c.drawImage(F.papel,x,y,w,h)}c.restore()};
const pin=(c,x,y,r)=>{c.fillStyle='#0007';c.beginPath();c.arc(x+r*.5,y+r*.8,r,0,7);c.fill();c.fillStyle='#c9a24a';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='#fff3';c.beginPath();c.arc(x-r*.3,y-r*.3,r*.45,0,7);c.fill()};
/* un trozo de curva: puntos ya calculados, hasta la fracción f */
const curva=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n)),raya=(c,P,f)=>{const m=Math.floor((P.length-1)*lim(f,0,1));c.beginPath();for(let i=0;i<=m;i++)c[i?'lineTo':'moveTo'](...P[i]);c.stroke()};
const HILO=curva(240,u=>{/* de la mano hacia abajo, un bucle y a la izquierda */
  if(u<.45){const v=u/.45;return[.705+.07*Math.sin(v*3)-.09*v*v,.2+.68*v]}
  if(u<.62){const v=(u-.45)/.17*Math.PI*2;return[.625+.028*(Math.cos(v)-1)+.012,.88+.034*Math.sin(v)]}
  const v=(u-.62)/.38;return[.637-.6*v,.88+.04*Math.sin(v*5.5)]});
const cuerda=(c,P,g)=>{c.lineCap='butt';c.lineJoin='round';c.strokeStyle='#0005';c.lineWidth=g;c.save();c.translate(g*.18,g*.22);raya(c,P,1);c.restore();c.strokeStyle='#7f7f7d';raya(c,P,1);
  let d=0;c.lineWidth=g*.13;for(let i=1;i<P.length;i++){const[x,y]=P[i],[a,b]=P[i-1],l=Math.hypot(x-a,y-b);d+=l;if(d<g*.36)continue;d=0;const s=Math.atan2(y-b,x-a),n=s+Math.PI/2-.55,r=g*.5;c.strokeStyle='#5d5d5b';c.beginPath();c.moveTo(x-Math.cos(n)*r,y-Math.sin(n)*r);c.lineTo(x+Math.cos(n)*r,y+Math.sin(n)*r);c.stroke();c.strokeStyle='#a3a3a0';c.beginPath();const e=g*.13;c.moveTo(x-Math.cos(n)*r+Math.cos(s)*e,y-Math.sin(n)*r+Math.sin(s)*e);c.lineTo(x+Math.cos(n)*r+Math.cos(s)*e,y+Math.sin(n)*r+Math.sin(s)*e);c.stroke()}};
const HUECOS=[[.02,.05,.31,.42],[.345,.05,.3,.42],[.67,.05,.31,.42],[.02,.56,.31,.42],[.345,.56,.3,.42]];

const PINTA={
 blanco(c,w,h,t){cubre(c,F.noche,w,h);c.globalAlpha=suave((t-.25)/2.6);cubre(c,F.dia,w,h);c.globalAlpha=1},
 trazo(c,w,h,t){c.clearRect(0,0,w,h);const m=w*.035;papel(c,m,m,w-2*m,h-2*m);c.save();c.globalCompositeOperation='multiply';const a=w*.86;if(hay(F.sarto))c.drawImage(F.sarto,w*.1,h*.05,a,a*F.sarto.naturalHeight/F.sarto.naturalWidth);c.restore();
  c.strokeStyle='#a8452c';c.globalAlpha=.85;c.lineWidth=w*.0085;c.lineCap='round';raya(c,HILO.map(([x,y])=>[x*w+w*.055,y*h]),.12+.88*suave(t/5));c.globalAlpha=1;pin(c,w*.5,m*1.9,w*.011)},
 'sin-linea'(c,w,h,t){const u=(t*1.9+3)%20,k=u<=10?u:20-u,i=Math.round(k);cubre(c,F.gira[i],w,h,.5,.5,1.02)},
 'pensar-a-mano'(c,w,h,t){c.clearRect(0,0,w,h);const m=w*.03,W=w-2*m,H=h-2*m,I=F.pensar,iw=I.naturalWidth,ih=I.naturalHeight;papel(c,m,m,W,H);if(!hay(I))return;c.drawImage(I,m,m,W,H);
  HUECOS.forEach(([x,y,a,b],k)=>{const f=suave((t+2.7-k*1.05)/1.1);if(f>=1)return;const X=m+(x+a*f)*W;c.drawImage(I,.7*iw,.6*ih,.24*iw,.34*ih,X,m+y*H,a*(1-f)*W,b*H)});pin(c,m*2,m*2,w*.01);pin(c,w-m*2,m*2,w*.01)},
 color(c,w,h,t){c.clearRect(0,0,w,h);const H=h*.9;for(let x=2;x<w;x+=w/46){c.strokeStyle=x<w/2?'#2c4058':'#d9c63f';c.lineWidth=w/110;c.beginPath();c.moveTo(x,H-2);c.lineTo(x+3*Math.sin(x),h-3-5*Math.abs(Math.sin(x*3)));c.stroke()}
  c.fillStyle='#31475f';c.fillRect(0,0,w/2,H);c.fillStyle='#f2df4c';c.fillRect(w/2,0,w/2,H);
  c.lineWidth=w/230;c.globalAlpha=.13;for(let k=-H;k<w;k+=w/62){c.strokeStyle='#000';c.beginPath();c.moveTo(k,0);c.lineTo(k+H,H);c.stroke();c.strokeStyle='#fff';c.beginPath();c.moveTo(k+w/124,0);c.lineTo(k+w/124+H,H);c.stroke()}c.globalAlpha=1;
  /* dos hebras que al bajar resultan ser la misma */
  const f=suave(t/2.8),b=Math.sin(t*1.5)*w*.018*f,x0=w*.26,x1=w*.74,y=H*(.5+.12*f),g=w*.072,r=(x1-x0)/2;
  if(f<.03){for(const x of[x0,x1])cuerda(c,curva(40,u=>[x,-4+u*y]),g);return}
  const L=y,A=Math.PI*r*f;/* la vuelta de abajo se cierra desde los dos lados */
  const lado=s=>curva(110,u=>{const d=u*(L+A);if(d<L)return[(s<0?x0:x1)+b*(d/L),d-4];const q=(d-L)/r/2;return[(x0+x1)/2+b+s*Math.cos(q)*r,L-4+Math.sin(q)*r*.62]});
  if(f>.995)return cuerda(c,[...lado(-1),...lado(1).reverse().slice(1)],g);cuerda(c,lado(-1),g);cuerda(c,lado(1),g)},
 /* el Fuji se va detrás de la ola y vuelve */
 limon(c,w,h,t){ola(c,w,h,t<1.1?0:-215*(1-Math.cos((t-1.1)*.95)))},
 /* se destapa cinco segundos y se vuelve a tapar; quien ya se ha quedado lo tiene destapado */
 cuadro(c,w,h,t){cubre(c,F.vermeer,w,h);const q=H[6].mio?0:1-suave((t-.25)/.9)+suave((t-6.15)/.8);if(q>.004)tela(c,w,h,q)}
};
/* ---- lo que deja quien visita: un papelito prendido en la esquina. g: lo torcido que cuelga; p: el papel; d: lo que lleva ---- */
const nota=f=>(c,w)=>{c.clearRect(0,0,w,w);c.translate(w/2,w/2);c.rotate(f.g);c.translate(-w/2,-w/2);papel(c,w*.14,w*.16,w*.72,w*.68,f.p);f.d(c,w);pin(c,w*.5,w*.2,w*.03)};
const ola=(c,w,h,x)=>{const k=Math.max(w/1800,h/1205);c.save();c.translate((w-1800*k)/2,(h-1205*k)/2);c.scale(k,k);if(hay(F.ola))c.drawImage(F.ola,0,0,1800,1205);if(x&&hay(F.hueco)&&hay(F.fuji)&&hay(F.delante)){c.drawImage(F.hueco,920,765,360,175);c.drawImage(F.fuji,840+x,770,532,162);c.drawImage(F.delante,380,760,1420,180)}c.restore()};
/* un paño de lino con sus pliegues, que se recoge hacia arriba */
const tela=(c,w,h,q)=>{const al=h*(.05+.99*q),n=7;c.save();c.beginPath();c.moveTo(0,0);c.lineTo(w,0);for(let i=40;i>=0;i--){const x=i/40;c.lineTo(x*w,al-h*.012*(1+Math.sin(x*n*6.28+1)))}c.closePath();c.shadowColor='#000a';c.shadowBlur=h*.03;c.shadowOffsetY=h*.012;c.fillStyle='#a99a7c';c.fill();c.shadowColor='#0000';c.clip();
 for(let i=0;i<w;i+=2){const x=i/w,s=Math.sin(x*n*6.28+.5*Math.sin(x*9))*.6+.4*Math.sin(x*n*14.1+2);c.fillStyle=s>0?`rgba(255,240,208,${s*.26})`:`rgba(38,24,12,${-s*.42})`;c.fillRect(i,0,2,h)}
 c.globalAlpha=.10;c.fillStyle='#2a1a0c';for(let y=0;y<al;y+=3)c.fillRect(0,y,w,1);c.globalAlpha=1;c.fillStyle='#2a1a0c55';c.fillRect(0,al-h*.05,w,1.5);c.restore()};
/* dentro del papelito, una caja: x, y, ancho y alto, de 0 a 1 */
const DENTRO=[.2,.27,.6,.5];
/* trazos sueltos, encajados sin deformarse. T: listas de [x, y] */
const trazos=(c,w,T,a,b,col,g)=>{const[X,Y,A,B]=DENTRO.map(v=>v*w),k=Math.min(A/a,B/b),x0=X+(A-a*k)/2,y0=Y+(B-b*k)/2;c.save();c.beginPath();c.rect(X,Y,A,B);c.clip();c.strokeStyle=col;c.lineWidth=g*w;c.lineCap=c.lineJoin='round';for(const t of T){if(!t.length)continue;c.beginPath();t.forEach((p,i)=>c[i?'lineTo':'moveTo'](x0+p[0]*k,y0+p[1]*k));if(t.length<2)c.lineTo(x0+t[0][0]*k+.1,y0+t[0][1]*k);c.stroke()}c.restore()};
const bandas=(c,w,G)=>{const[X,Y,A,B]=DENTRO.map(v=>v*w);G.forEach((k,i)=>{c.fillStyle=k;c.fillRect(X,Y+i*B/G.length,A,B/G.length+.6)})};
const cssLab=([L,a,b])=>{const y=(L+16)/116,f=t=>t>.2069?t**3:(t-16/116)/7.787,X=.9505*f(y+a/500),Y=f(y),Z=1.089*f(y-b/200),q=v=>255*(v<=.0031308?12.92*Math.max(0,v):1.055*Math.min(1,v)**(1/2.4)-.055);return`rgb(${[3.2406*X-1.5372*Y-.4986*Z,-.9689*X+1.8758*Y+.0415*Z,.0557*X-.204*Y+1.057*Z].map(v=>Math.round(q(v)))})`};

/* ---- qué ha hecho en cada historia. Devuelve cómo se cuenta y cómo se pinta, o nada ----
   Primero lo de la propia historia; si no hay, lo que dibujó antes en «Tu bodegón» (mi-bodegon) o en la portada vieja (mi-limon) */
const saca=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},serie=v=>Array.isArray(v)?v:[];
const hojaDe=s=>serie(s).filter(t=>t?.p?.length&&t.w>0).map(t=>t.p.map(([x,y])=>[x/t.w,y/t.w])),ALTOHOJA=640/830;
/* las bandas del tapiz, en el orden de la página de Color, para las que se guardan sin colores (color/turno.js, COL) */
const TAPIZ={caso:'1c1c22,2b3a6b',vecinos:'1353a5,ea622d',ley:'b23b77,008e61,ffe000',encajes:'5b2140,e9e4da',fantasma:'d74535,008e61',tono:'eeeeee,888888,222222',tres:'d74535,ffe000,0077bf',ovillo:'ffe000,d74535,1353a5',tabla:'b23b77,ea622d,008e61',cafe:'6b4a2f,c9a27a',escaparate:'0077bf,ffe000',granada:'d74535,7c8f4a,e6c27a',juntos:'1353a5,ea622d,d74535',mezclados:'ea622d,1353a5',imitar:'3f8586,ffe000,b23b77,1353a5',acordes:'55708f,d98a3d',pizca:'ea622d,4a3a5c',paleta:'b23b77,ffe000,008e61',roto:'0077bf,ffe000',veladuras:'b23b77,008e61',halo:'1f1d2c,d74535',sombra:'f1c07a,7f8fb8',sorolla:'f3efe6,89a3c4,b98f5f',vangogh:'d8ab2c,8fa3d6',delacroix:'9c2f22,2f4a30',seurat:'3a3560,e39a5a',mentir:'',salvar:'',igualar:'',transparencia:'',frontera:'',escalera:''};
/* lo que se cuelga solo al hacerlo (clave pared, cuelga.js). {no:1}: se ha descolgado y no cuelga nada, tampoco lo de antes */
const colgado=id=>saca('pared')?.[id],FOTOS={},fotoTuya=u=>FOTOS[u]||(FOTOS[u]=Object.assign(new Image,{onload(){pideTodo();pide()},src:u}));
const HECHO={
 blanco(b){const m=saca('blanco')||{},A=[m.antes,m.ahora].filter(l=>Array.isArray(l)&&l.length===3&&l.every(Number.isFinite));
  if(A.length)return{q:A.length>1?'tus dos respuestas, la de antes y la de después.':'el color que dijiste que era blanco.',g:.07,p:'#efe3c8',d(c,w){A.forEach((l,i)=>{c.fillStyle=cssLab(l);c.fillRect(w*(.2+i*.31),w*.28,w*(A.length>1?.29:.6),w*.46)})}};
  if(b.luz)return{q:'la vela, donde la dejaste.',g:.07,p:'#efe3c8',d(c,w){c.fillStyle='#1b100a';c.fillRect(w*.2,w*.27,w*.6,w*.48);const r=c.createRadialGradient(w*.5,w*.5,0,w*.5,w*.5,w*.28);r.addColorStop(0,'#fff3c4');r.addColorStop(.15,'#ffc65c');r.addColorStop(1,'#ffc65c00');c.fillStyle=r;c.fillRect(w*.2,w*.27,w*.6,w*.48)}}},
 trazo(b){const v=colgado('trazo');if(v?.no)return;if(Array.isArray(v?.S)&&v.a>0&&v.b>0)return{q:'tu línea.',g:-.08,d(c,w){trazos(c,w,v.S,v.a,v.b,'#a8452c',.016)}};
  const T=hojaDe(b.linea?.S);if(T.length)return{q:'el bodegón que dibujaste a línea.',g:-.08,d(c,w){trazos(c,w,T,1,ALTOHOJA,'#33201a',.014)}}},
 'sin-linea'(b){const v=colgado('sin-linea');if(v?.no)return;if(typeof v?.img==='string'&&v.img.startsWith('data:image/'))return{q:`la sombra que le pusiste ${v.de?.startsWith('el ')?'al '+v.de.slice(3):'a '+(v.de||'la jarra')}.`,g:.05,p:'#e6d6b4',i:fotoTuya(v.img),d(c,w){const i=this.i;if(!i.naturalWidth)return;const[X,Y,A,B]=DENTRO.map(n=>n*w),k=Math.min(A/i.naturalWidth,B*1.2/i.naturalHeight),a=i.naturalWidth*k,h=i.naturalHeight*k;c.drawImage(i,X+(A-a)/2,Y+(B-h)/2,a,h)}};
  const S=serie(b.mancha?.S).filter(t=>t?.p?.length&&t.w>0&&t.t<2);if(S.length)return{q:'la sombra que le pusiste al bodegón.',g:.05,p:'#e6d6b4',d(c,w){for(const n of[1,0])trazos(c,w,hojaDe(S.filter(t=>t.t===n)),1,ALTOHOJA,n?'#8a715a':'#4a362a',.045)}}},
 'pensar-a-mano'(b){const e=saca('pensar-a-mano'),T=serie(e?.S).filter(s=>s&&!s.oc&&s.p?.length&&s.m?.length===6).map(({m,p})=>p.map(([x,y])=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]));
  if(T.length&&e.W>0&&e.A>0)return{q:'tu hoja, entera.',g:-.05,d(c,w){trazos(c,w,T,e.W,e.A,'#2b1d17',.007)}};
  const U=hojaDe(b.tanteo?.S);if(U.length)return{q:'el bodegón que tanteaste.',g:-.05,d(c,w){trazos(c,w,U,1,ALTOHOJA,'#2b1d17',.011)}}},
 color(b){const h=saca('color-hilos'),G=h&&typeof h==='object'?Object.keys(TAPIZ).filter(k=>h[k]).flatMap(k=>Array.isArray(h[k])?h[k].filter(v=>typeof v==='string'):TAPIZ[k]?TAPIZ[k].split(',').map(v=>'#'+v):[]):[];
  if(G.length)return{q:'tu tapiz.',g:.06,p:'#8c8c89',d(c,w){bandas(c,w,G)}};
  const N=[['#6d5a44','#d67880','#c99a4a','#3f4f7a'],['#e8e0cf','#78a88c','#b8473a','#e8dcb8'],['#e3c33a','#f08c28','#a9bd3a','#e58aa0'],['#a8593a','#3a5cb0','#4f7d4a','#3a302c']],C=serie(b.color?.C);
  if(C.length)return{q:'los colores que elegiste para el bodegón.',g:.06,p:'#8c8c89',d(c,w){bandas(c,w,N.map((n,i)=>n[C[i]|0]||n[0]))}}},
 limon(){const v=colgado('limon');if(v?.no)return;if(Number.isFinite(v?.x))return{q:'el Fuji, donde lo dejaste.',g:-.06,d(c,w){const[X,Y,A,B]=DENTRO.map(n=>n*w),h=A*1205/1800;c.save();c.translate(X,Y+(B-h)/2);c.beginPath();c.rect(0,0,A,h);c.clip();ola(c,A,h,lim(v.x,-430,170));c.restore()}};
  const l=saca('mi-limon'),u=l?.ultimo?.S?.length?l.ultimo:l?.primero,T=serie(u?.S).filter(s=>s?.length);if(T.length)return{q:'el limón que dibujaste de memoria.',g:-.06,d(c,w){trazos(c,w,T,1,.8,'#2a211c',.016)}}},
 cuadro(){const m=saca('quedarse');if(!m)return;const M=serie(m.marcas),T=serie(m.trazos);if(!M.length&&!T.length&&!m.notas?.length&&!m.visto)return;
  return{q:M.length||m.notas?.length?'lo que recordaste al primer vistazo.':T.length?'el cuadro, dibujado de memoria.':'un minuto. El tuyo.',g:.05,p:'#55564c',d(c,w){trazos(c,w,T.map(t=>t.map(([x,y])=>[x*.885,y])),.885,1,'#f3ead4',.014);const k=.5*w;c.fillStyle='#f3ead4';for(const{x,y}of M){c.beginPath();c.arc(w*.5+(x-.5)*k*.885,w*.27+y*k,w*.024,0,7);c.fill()}}}}
};

/* ---- las siete historias. r: dónde cuelga en cada pared (x, y, ancho, alto); m: grosor del marco; k: color del marco; b: brillo; s: lo que sale de la pared. ve: cómo se dice que ibas por ahí ---- */
const H=[
 {id:'blanco',ve:'lo blanco',n:'¿De qué color es lo blanco?',d:'Una tela blanca, de la vela al mediodía.',ancha:[488,40,444,298],media:[358,30,336,225],alta:[14,136,240,161],m:.062,k:[.62,.40,.12],b:1.1,s:1},
 {id:'trazo',ve:'Trazo',n:'Trazo',d:'Una mano de Andrea del Sarto y una línea que no se acaba. Síguela tú.',ancha:[62,322,346,292],media:[34,218,240,203],alta:[16,306,172,146],m:0,s:.12},
 {id:'sin-linea',ve:'Sin línea',n:'Sin línea',d:'Una silueta plana. Le pones la sombra y tiene bulto.',ancha:[838,398,196,222],media:[322,488,152,172],alta:[250,442,116,131],m:.055,k:[.035,.03,.03],b:.7,s:.7},
 {id:'pensar-a-mano',ve:'la hoja',n:'Pensar a mano',d:'Una hoja y seis ejercicios. No hace falta saber dibujar.',ancha:[448,408,346,214],media:[36,462,258,160],alta:[92,588,186,115],m:0,s:.12},
 {id:'color',ve:'el color',n:'El color inocente',d:'Dos hebras de lana del mismo gris. No lo parecen.',ancha:[1212,70,178,214],media:[516,284,160,192],alta:[236,298,104,125],m:0,s:.2},
 {id:'limon',ve:'el Fuji',n:'¿Dónde pongo el Fuji?',d:'Lo puedes empujar. Un palmo a la izquierda y el cuadro es otro.',ancha:[1078,378,322,228],media:[504,518,190,136],alta:[18,457,176,125],m:.045,k:[.30,.13,.05],b:.5,s:.8},
 {id:'cuadro',ve:'Quedarse',n:'Quedarse',d:'Se destapa cinco segundos. Mira.',luego:'¿Qué había? Entra y dilo.',ancha:[956,48,220,248],media:[312,284,166,187],alta:[270,146,104,117],m:.085,k:[.028,.022,.02],b:1.2,s:1}];
const BASE={ancha:[1440,690],media:[720,690],alta:[390,722]},TITULO={ancha:[58,34,410,250,112],media:[32,30,320,170,76],alta:[16,14,360,118,56]};
/* cada enlace de la lista pasa a ser el hueco de su cuadro */
for(const o of H){o.a=0;o.t=0;o.e=$(`#cuadros [data-id="${o.id}"]`);o.e.draggable=false;o.c=document.createElement('canvas');o.z=document.createElement('canvas');o.z.width=o.z.height=220}

/* ---- la luz ---- */
const VS=`#version 300 es
in vec2 a;uniform vec2 R;uniform vec4 q;out vec2 p,u;void main(){u=a;p=q.xy+a*q.zw;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 p,u;out vec4 o;
uniform vec4 q;uniform vec3 L,K;uniform float pw,des,S,m,bri,amb;uniform int modo;uniform sampler2D T,N;uniform vec4 B[7];uniform float Z[7];
float caja(vec2 v,vec4 b){vec2 d=abs(v-b.xy-b.zw*.5)-b.zw*.5;return length(max(d,0.))+min(max(d.x,d.y),0.);}
void main(){
 vec3 n=vec3(0,0,1),c=vec3(1);float al=1.,sp=0.,gl=0.;vec4 r=texture(N,p/420.);vec2 f=texture(N,p/97.).xy-.5;
 if(modo==0){/* yeso granate, con sus manchas */
  n=normalize(vec3((r.xy-.5)*.55+f*.22,1.));float v=texture(N,p/1150.).z;c=mix(vec3(.30,.055,.045),vec3(.47,.115,.075),smoothstep(.25,.75,v))*(.86+.28*r.z);gl=.05;
 }else if(modo==1){
  vec2 d=min(u,1.-u)*q.zw;float e=min(d.x,d.y);
  if(e<m){/* la moldura: sube, baja y vuelve a asomar por dentro */
   float t=e/m;vec2 fu=d.x<d.y?vec2(u.x<.5?-1.:1.,0):vec2(0,u.y<.5?-1.:1.);float k=cos(t*3.1416*1.5)*1.05+.35*sin(t*22.);n=normalize(vec3(fu*k+f*.35,1.));c=K*(.8+.5*r.z);if(t>.84)c*=mix(1.,1.5,bri*.6);gl=bri;
  }else{vec2 w=(u*q.zw-m)/(q.zw-2.*m);c=pow(texture(T,w).rgb,vec3(2.2));n=normalize(vec3(f*.22,1.));gl=.05;c*=mix(.45,1.,smoothstep(0.,S*.012,e-m));}
 }else{vec4 x=texture(T,u);al=x.a;c=pow(x.rgb/max(al,.001),vec3(2.2));n=normalize(vec3((r.xy-.5)*.16+f*.05,1.));}
 vec3 l=vec3(L.xy-p,L.z),h=normalize(l);float d2=dot(l,l)/(S*S);
 float luz=pow(1.+d2/.075,-1.35)*mix(max(dot(n,h),0.)*1.35,1.,.16);
 if(modo==0){float so=0.;for(int i=0;i<7;i++){if(Z[i]<=0.)continue;float z=Z[i];float bl=S*.004+length(l.xy)*z/L.z*.22;for(int j=1;j<=5;j++){float s=float(j)/5.*z/L.z;so=max(so,1.-smoothstep(-bl,bl,caja(p+l.xy*s,B[i])));}
   so=max(so,.45*(1.-smoothstep(0.,S*.02,caja(p,B[i]))));}luz*=1.-.8*so;}
 vec3 hv=normalize(h+vec3(0,0,1));sp=pow(max(dot(n,hv),0.),34.)*gl*pow(1.+d2/.05,-1.6);
 vec3 calida=mix(vec3(1.18,.72,.38),vec3(1.06,.96,.84),des);
 vec3 s=c*(luz*(1.-.5*des)*calida*3.1*pw+amb*vec3(.55,.5,.62)+des*.62*pw)+sp*calida*2.4*pw*mix(vec3(1),K*2.,step(.2,gl));
 s=s/(1.+s*.28)*1.1;s=pow(s,vec3(1./2.2));s+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;
 o=vec4(s*al,al);}`;
let P,U={};const TX=()=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);return t};
const sube=(t,c)=>{g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c)};
/* yeso: un relieve que casa por los bordes. xy, hacia dónde mira; z, lo alto */
const yeso=()=>{const n=256,A=new Float32Array(n*n);let s=9;const az=()=>(s=s*48271%2147483647)/2147483647;for(const[m,p]of[[4,.5],[8,.32],[16,.2],[32,.13],[64,.1],[128,.06]]){const G=Float32Array.from({length:m*m},az);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n*m,Y=y/n*m,i=X|0,j=Y|0,a=suave(X-i),b=suave(Y-j),v=(i,j)=>G[(j%m)*m+i%m];A[y*n+x]+=p*((v(i,j)*(1-a)+v(i+1,j)*a)*(1-b)+(v(i,j+1)*(1-a)+v(i+1,j+1)*a)*b)}}
 const D=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=(a,b)=>A[((y+b+n)%n)*n+(x+a+n)%n],i=(y*n+x)*4;D[i]=lim(128+(v(-1,0)-v(1,0))*900,0,255);D[i+1]=lim(128+(v(0,-1)-v(0,1))*900,0,255);D[i+2]=lim(A[y*n+x]/1.31*255,0,255);D[i+3]=255}
 const t=g.createTexture();g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,n,n,0,g.RGBA,g.UNSIGNED_BYTE,D);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)};
const tit=document.createElement('canvas');let tT,rt=[0,0,1,1];
const motor=()=>{P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));g.attachShader(P,x)}g.linkProgram(P);g.useProgram(P);
 for(const n of['R','q','L','K','pw','des','S','m','bri','amb','modo','T','N','B','Z'])U[n]=g.getUniformLocation(P,n);
 const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);const a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
 yeso();g.uniform1i(U.T,0);g.uniform1i(U.N,1);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);tT=TX();H.forEach(o=>{o.T=TX();o.Tz=TX()})};

/* ---- la pared: qué reparto toca y cuánto mide todo ---- */
let W=1,A=1,S=1,dp=1,cual='',fino=1;/* fino: si el aparato no puede con todos los puntos, menos */const v=[0,0],meta=[0,0];/* v: dónde está la llama; meta: adónde va */
const reparte=()=>{W=$('#pared').clientWidth;A=$('#pared').clientHeight;dp=Math.min(devicePixelRatio||1,W<800?2:1.5)*fino;cv.width=W*dp;cv.height=A*dp;const x=W/A;cual=x>1.35?'ancha':x>.74?'media':'alta';
 const[bw,bh]=BASE[cual],k=Math.min(W/bw,A/bh);S=Math.min(k*(cual==='alta'?620:760),Math.max(W,A));
 const sitio=([a,b,w,h])=>[(a+w/2)/bw*W-w*k/2,(b+h/2)/bh*A-h*k/2,w*k,h*k];
 H.forEach(o=>{o.r=sitio(o[cual]);o.M=o.m?Math.max(5,o.m*Math.max(o.r[2],o.r[3])*.9):0;const[a,b,w,h]=o.r;Object.assign(o.e.style,{left:a+'px',top:b+'px',width:w+'px',height:h+'px'});o.c.width=Math.round((w-2*o.M)*dp*1.15);o.c.height=Math.round((h-2*o.M)*dp*1.15);const z=lim(Math.min(w,h)*.52,54,120);o.rz=[a+w-z*.62,b+h-z*.56,z,z];o.sucio=true});
 const T=TITULO[cual];rt=[T[0]*k,T[1]*k,T[2]*k*1.1,T[3]*k];if(W>bw*k)rt[0]=T[0]/bw*W;tit.width=rt[2]*dp;tit.height=rt[3]*dp;const c=tit.getContext('2d');c.scale(dp*k,dp*k);c.font=`${T[4]}px "IM Fell Double Pica",Georgia,serif`;c.fillStyle='#fff6e2';c.textBaseline='top';c.fillText('Aprender',0,T[4]*.08);c.fillText('a mirar',0,T[4]*.98);if(g)sube(tT,tit);
 pideTodo()};
const pideTodo=()=>H.forEach(o=>o.sucio=true);

/* ---- por dónde se entra ----
   La primera vez, por lo blanco. Si vuelves, por donde ibas (por-donde, ../camino.js); si aquello se acabó, por la siguiente */
let puerta=H[0],ibas=null,activo=null,cand=null,desde=0,tocada=false,prende=calma?1:0;
const entra=o=>o.e.getAttribute('href');
const lee=()=>{const b=saca('mi-bodegon')||{};H.forEach(o=>{let m=null;try{m=HECHO[o.id](b)||null}catch{}o.mio=m;o.e.querySelector('i').textContent=m?`Colgado al lado: ${m.q}`:'';o.e.setAttribute('href',o.id+'/')});
 $('#guarda').hidden=!g||!H.some(o=>o.mio);
 const v=window.Camino?.lee(),i=v?H.findIndex(o=>o.id===v.p):-1;ibas=null;puerta=H[0];$('#olvida').hidden=i<0;
 if(i>=0){puerta=v.fin?H[i+1]||H[0]:H[i];ibas={o:H[i],fin:!!v.fin};
  /* Pensar a mano y Color ya saben por dónde ibas */
  if(!v.fin&&v.s&&!/^(s-llama|inicio|hero)$/.test(v.s)&&v.p!=='color')H[i].e.setAttribute('href',`${v.p}/#${v.s}`)}
 pideTodo()};
/* se ha podido ver de verdad, o era un sello */
const grande=o=>o.r[2]>=160;
const escribe=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const dice=()=>{const o=activo,sigue=ibas&&!ibas.fin&&o===ibas.o;
 escribe($('#t'),o?o.n:'Siete historias sobre mirar');
 escribe($('#d'),o?o.luego&&!o.mio&&!calma&&o.t>6.6?grande(o)?o.luego:'¿Qué había? Entra y míralo de cerca.':o.mio?`Colgado al lado: ${o.mio.q}`:o.d:!ibas?`Empieza por ${g?'la grande, o por ':''}la que quieras. Cada una va de lo suyo.`:ibas.fin?`Ya has acabado con ${ibas.o.ve}. La siguiente, la que quieras.`:`Ibas por ${ibas.o.ve}. Sigue, o coge otra.`);
 $('#d').classList.toggle('tuyo',!!o?.mio);
 /* mientras la vela se pasea sola, el botón no cambia: nadie debe entrar donde no quería */
 const b=$('#ir'),q=tocada&&o||puerta;escribe(b,tocada&&o?sigue?'Seguir':'Entrar':!ibas?'Empezar por lo blanco':ibas.fin?`Ahora, ${puerta.ve||puerta.n}`:`Seguir con ${ibas.o.ve}`);b.setAttribute('href',entra(q));
 window.Cuenta?.en(tocada&&o?'cerca-'+o.id:'pared')};
const toma=()=>{if(tocada)return;tocada=true;$('#pide').classList.add('mudo');$('#zocalo').setAttribute('aria-live','polite');dice()};
const dentro=()=>{let m=null,d=18;for(const o of H){const[a,b,w,h]=o.r,x=Math.max(a-v[0],0,v[0]-a-w),y=Math.max(b-v[1],0,v[1]-b-h),q=Math.hypot(x,y);if(q<d){d=q;m=o}}return m};
/* la vela se arrima por un lado, para no tapar el cuadro */
const junto=o=>[o.r[0]+Math.min(10,o.r[2]*.05),o.r[1]+o.r[3]*.5],arrima=o=>{[meta[0],meta[1]]=junto(o);pide()};

/* ---- cada fotograma ---- */
let pid=0,u=0,reloj=0,ronda=0,espera=4,lista=false,lento=0,luzX='';const pide=()=>{if(lista&&!pid&&!document.hidden)pid=requestAnimationFrame(paso)};
const caja=q=>g.uniform4f(U.q,...q);
/* sola da dos vueltas y se queda en la puerta */
const PASEO=[0,1,6,5,4,2,3];
const paso=ahora=>{pid=0;const ms=ahora-u;if(ms<12&&!calma)return pide();const dt=Math.min(.06,ms/1000||.016);u=ahora;reloj+=dt;
 /* si va a tirones, se pinta con menos puntos */
 if(!calma&&reloj>2&&ms<400){lento=lento*.95+ms*.05;if(lento>30&&fino>.45){fino*=.78;lento=0;reparte()}}
 if(!tocada&&!calma&&prende>=1&&ronda<15){espera-=dt;if(espera<=0){let o=H[PASEO[ronda++%7]];if(o===activo)o=H[PASEO[ronda++%7]];if(ronda>=15)o=puerta;[meta[0],meta[1]]=junto(o);espera=o.luego&&!o.mio?9.5:5.8}}
 const f=calma?1:1-Math.exp(-dt/(tocada?.055:.5));v[0]+=(meta[0]-v[0])*f;v[1]+=(meta[1]-v[1])*f;
 const m=dentro();if(m!==cand){cand=m;desde=reloj}if(cand!==activo&&(calma||reloj-desde>(cand?.16:.7))&&prende>=.6){activo=cand;dice()}
 H.forEach(o=>{const q=o===activo?1:0;if(calma&&o.a!==q)o.sucio=true;o.a=calma?q:o.a+(q-o.a)*(1-Math.exp(-dt/(q?.35:.7)));if(calma)return;if(o.luego&&!q&&o.t&&o.t<6.15)o.t=6.15;const a=o.t;if(o.a>.02&&(q||o.luego))o.t+=dt;if(q&&a<=6.6&&o.t>6.6&&o.luego)dice();else if(o.a<=.02&&o.t){o.t=0;o.sucio=true}});
 if(prende<1)prende=Math.min(1,prende+dt/1.7);const e=suave(prende)*(1-.5*Math.exp(-(((prende-.42)/.07)**2))),tiembla=calma?1:1+.045*Math.sin(reloj*8.3)+.035*Math.sin(reloj*21+1)+.025*Math.sin(reloj*3.1),pw=(.04+.96*e)*tiembla;
 alumbra(pw);
 $('#vela').style.transform=`translate(${v[0]}px,${v[1]}px)`;$('#halo').style.opacity=pw*.85;$('#llama').style.cssText=calma?'':`transform-origin:42px 62px;transform:scale(${.96+.05*Math.sin(reloj*7)},${(.25+.75*e)*(1+.06*Math.sin(reloj*9.7))}) skewX(${lim((v[0]-meta[0])*.12,-16,16)+1.5*Math.sin(reloj*4)}deg)`;
 const x=Math.round(v[0]/W*50)*2+'%';if(x!==luzX)$('#zocalo').style.setProperty('--x',luzX=x);
 if(!calma||Math.hypot(v[0]-meta[0],v[1]-meta[1])>.5||cand!==activo)pide()};
const alumbra=pw=>{g.viewport(0,0,cv.width,cv.height);g.uniform2f(U.R,W,A);g.uniform1f(U.S,S);g.uniform3f(U.L,v[0],v[1]-6,S*.115);g.uniform1f(U.pw,pw);
 g.uniform4fv(U.B,H.flatMap(o=>{const[a,b,w,h]=o.r,z=o.m?0:w*.03;return[a+z,b+z,w-2*z,h-2*z-(o.id==='color'?h*.07:0)]}));g.uniform1fv(U.Z,H.map(o=>o.s*S*.03));
 const pon=(modo,q,T,des,amb,o)=>{g.uniform1i(U.modo,modo);caja(q);if(T){g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,T)}g.uniform1f(U.des,des);g.uniform1f(U.amb,amb);g.uniform1f(U.m,o?.M||0);g.uniform1f(U.bri,o?.b||0);g.uniform3f(U.K,...(o?.k||[1,1,1]));g.drawArrays(g.TRIANGLE_STRIP,0,4)};
 pon(0,[0,0,W,A],null,0,.075);pon(2,rt,tT,0,.13);
 H.forEach(o=>{if(o.sucio||o.a>.02&&o.t){o.c.getContext('2d').setTransform(1,0,0,1,0,0);PINTA[o.id](o.c.getContext('2d'),o.c.width,o.c.height,calma?o.luego?3:o.a?6:0:o.t);sube(o.T,o.c);
   if(o.sucio){const c=o.z.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,220,220);if(o.mio){nota(o.mio)(c,220);sube(o.Tz,o.z)}}o.sucio=false}
  pon(o.m?1:2,o.r,o.T,o===puerta&&!activo?Math.max(o.a,.15*pw):o.a,.1,o)});
 H.forEach(o=>{if(!o.mio)return;let q=o.rz;if(o.cae!=null){if(o.cae<0)o.cae=reloj;const t=suave((reloj-o.cae-.7)/.9),z=q[2]*(1.7-.7*t);q=[q[0]-(z-q[2])/2,q[1]-(z-q[3])/2-(1-t)*q[3]*.9,z,z];if(t>=1)o.cae=null}pon(2,q,o.Tz,o.cae!=null?.8:o.a*.8,.12)})};

/* ---- dedo, ratón y teclado ---- */
const pared=$('#pared');let id=null,p0=null,lejos=false,dedo=false;
const lleva=(x,y,sube)=>{const r=pared.getBoundingClientRect();toma();meta[0]=lim(x-r.left,6,W-6);meta[1]=lim(y-r.top-(sube?46:0),20,A-14);pide()};
/* sin pared, los enlaces son enlaces y nada de esto hace falta */
const manos=()=>{
 pared.addEventListener('pointerdown',e=>{dedo=e.pointerType!=='mouse';if(!e.isPrimary)return;lejos=false;p0=[e.clientX,e.clientY];if(dedo)id=e.pointerId});
 pared.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){/* el navegador avisa a veces sin que nadie mueva nada */if(tocada||e.movementX||e.movementY)lleva(e.clientX,e.clientY)}else if(e.pointerId===id){if(Math.hypot(e.clientX-p0[0],e.clientY-p0[1])>9)lejos=true;if(lejos)lleva(e.clientX,e.clientY,true)}});
 for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===id)id=null});
 /* con el dedo, el primer toque arrima la vela y el segundo entra. Con ratón o teclado se entra a la primera */
 pared.addEventListener('click',e=>{const a=e.target.closest('a'),o=H.find(o=>o.e===a);if(lejos&&e.detail)return void e.preventDefault();
  if(o){if(dedo&&e.detail&&(o!==activo||!tocada)){e.preventDefault();toma();arrima(o)}}else if(dedo)lleva(e.clientX,e.clientY)});
 H.forEach(o=>o.e.addEventListener('focus',()=>{if(!o.e.matches(':focus-visible'))return;toma();arrima(o)}));
 const FL={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
 addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;const D=FL[e.key];
  if(D){e.preventDefault();/* manda la vela, no el foco: Intro entra en lo alumbrado */if(document.activeElement.closest('#cuadros'))document.activeElement.blur();const r=pared.getBoundingClientRect();lleva(meta[0]+r.left+D[0]*W*.035,meta[1]+r.top+D[1]*A*.05)}
  else if((e.key==='Enter'||e.key===' ')&&e.target===document.body&&tocada&&activo){e.preventDefault();$('#ir').click()}});
 /* al entrar: a Blanco se llega con la llama en la mano, y a Quedarse, si ya se ha visto destapado y en grande, a contestar */
 document.addEventListener('click',e=>{if(e.defaultPrevented)return;const h=e.target.closest('a')?.getAttribute('href')||'';try{
  if(h.startsWith('blanco/')){const[a,b,w,q]=H[0].r;sessionStorage.setItem('llama',JSON.stringify([lim((v[0]-a)/w,.08,.92),lim((v[1]-b)/q,.12,.8)]))}
  const o=H[6];if(h.startsWith('cuadro/')){if(tocada&&!calma&&!o.mio&&o.t>5&&grande(o))sessionStorage.setItem('mirado','1');else sessionStorage.removeItem('mirado')}}catch{}});
 document.addEventListener('visibilitychange',()=>{u=performance.now();pide()});
};

/* ---- guardar tu pared ----
   Una foto del lienzo con todos los cuadros alumbrados y la luz en medio. El de Quedarse sale tapado si aún no te has quedado */
const retrata=()=>{const antes=H.map(o=>[o.a,o.t,o.cae]),p=[v[0],v[1]];
 H.forEach(o=>{o.a=1;o.cae=null;o.t={'sin-linea':.001,limon:.001,cuadro:o.mio?3:.001}[o.id]??6;o.sucio=true});v[0]=W*.5;v[1]=A*.3;alumbra(1);
 const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);
 H.forEach((o,i)=>{[o.a,o.t,o.cae]=antes[i];o.sucio=true});[v[0],v[1]]=p;alumbra(1);pide();return c};
/* en el teléfono, a la hoja de compartir (desde ahí va a las fotos); si no, se descarga */
$('#guarda').onclick=()=>{if(!lista)return;retrata().toBlob(async b=>{if(!b)return;const f=new File([b],'mi-pared.png',{type:'image/png'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);window.Cuenta?.en('guardar')},'image/png')};

/* ---- la ventanita del pie ---- */
$('#obras').onclick=()=>$('#cred').showModal();$('#cred').addEventListener('click',e=>{if(e.target===$('#cred')||e.target.closest('#cierra'))$('#cred').close()});
$('#olvida').onclick=()=>{window.Camino?.olvida();lee();dice();$('#cierra').focus();pide()};

/* ---- empezar ---- */
/* las direcciones de la portada vieja traen aquí igual */
if(/^#(recorrido|zumo|final|mia)$/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);
/* de vuelta de una historia donde se ha colgado algo: la vela va a ese cuadro y el papel se prende */
const vuelta=()=>{try{const f=sessionStorage.getItem('nuevo');sessionStorage.removeItem('nuevo');const o=H.find(o=>o.id===f&&o.mio);if(o&&!calma)o.cae=-1;return o}catch{}};
const lista0=()=>{document.documentElement.classList.remove('viva');lee();dice()};
if(!g)lista0();else{
 F={noche:foto('noche'),dia:foto('dia'),sarto:foto('sarto'),papel:foto('papel'),pensar:foto('pensar'),vermeer:foto('vermeer'),gira:Array.from({length:11},(_,i)=>foto('gira'+i)),ola:foto('ola'),fuji:foto('fuji'),hueco:foto('fuji-hueco'),delante:foto('ola-delante')};
 lee();manos();const tope=n=>new Promise(r=>setTimeout(r,n));
 Promise.all([Promise.race([F.noche.decode().catch(()=>{}),tope(4000)]),Promise.race([document.fonts?.load('40px "IM Fell Double Pica"').catch(()=>{}),tope(2000)])]).then(()=>{
  motor();reparte();const w=vuelta();[v[0],v[1]]=junto(w||puerta);v[0]-=Math.min(26,W*.04);[meta[0],meta[1]]=junto(w||puerta);if(w)toma();lista=true;dice();
  document.fonts?.ready.then(()=>{reparte();pide()});
  new ResizeObserver(()=>{const a=W,b=A;reparte();v[0]*=W/a;v[1]*=A/b;meta[0]*=W/a;meta[1]*=A/b;pide()}).observe(pared);u=performance.now();pide()});
 /* si el teléfono se queda sin gráficos, se espera a que vuelvan */
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lista=false;cancelAnimationFrame(pid);pid=0});
 cv.addEventListener('webglcontextrestored',()=>{motor();reparte();lista=true;pide()});
 /* al volver con el botón de atrás, lo que se haya hecho entre medias */
 addEventListener('pageshow',e=>{if(!e.persisted)return;lee();const w=vuelta();if(w)arrima(w);dice();u=performance.now();pide()});
}
}
