/* Haz que desaparezca: buscar un color del cuadro con cuatro tubos y sin negro. Es el ejercicio de Zorn de Blanco (blanco/tarde.js), con otros tubos y otros cuadros. */
{
const{alVer,$,nombre,labDe,calma}=Taller,{lienzo}=Estudio,{PIG,mezcla,css,lab,lim,mez,Pincel,Vuelta}=Pintura;
const O=[['blanco','Blanco'],['amarillo','Amarillo'],['laca','Carmín'],['ultramar','Ultramar']],W=700,H=430,PR=W/4*.27,PY=PR*1.5,CW=960,CH=810;
/* cada cuadro: dónde empieza el anillo (tiene que ser un color que salga), qué es y su pie */
const CUADROS={
  barca:[[.75,.16],'Un hombre con sombrero de paja en una barca, sobre un mar turquesa','Édouard Manet, <i>En barca</i>, 1874. Detalle.'],
  lirios:[[.2,.88],'Lirios azules en una jarra blanca, sobre una mesa verde','Vincent van Gogh, <i>Lirios</i>, 1890. Detalle.'],
  orana:[[.68,.29],'Pies descalzos, un pareo rojo con flores claras y plátanos en primer término','Paul Gauguin, <i>Ia Orana Maria</i>, 1891. Detalle.'],
  playa:[[.86,.74],'Una mujer con sombrero azul sentada en una butaca de mimbre, junto al mar','Auguste Renoir, <i>A la orilla del mar</i>, 1883. Detalle.']};
const aLab=c=>labDe(c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}));
const d=(p,q)=>Math.hypot(p.L-q.L,p.a-q.a,p.b-q.b),suma=(p,i)=>mezcla(Object.fromEntries(O.slice(0,i+1).map(([n],j)=>[n,p[j]+1e-6]))),une=(a,b,t)=>a.map((v,i)=>mez(v,b[i],t));
alVer($('#imitar'),()=>{
  const foto=$('#i-foto'),cp=$('#i-prueba'),x2=cp.getContext('2d'),anillo=$('#i-aqui'),voz=$('#i-voz'),D={},puestas={},P=new Pincel;let cual='',llena=false,probado=false,aqui=[0,0],cola=[];
  const di=t=>{if(voz.textContent!==t)voz.textContent=t};
  /* la paleta */
  let reloj=0;const cv=$('#i-paleta'),S=lienzo(cv,W,H,{fondo:mezcla({blanco:9,negro:.06,sombra:.06}),trama:.1,brillo:.5}),montones=()=>O.forEach(([n],i)=>S.monton((i+.5)*W/4,PY,PR,PIG[n],i+1));montones();
  /* el ejemplo no borra lo tuyo: guarda aparte la paleta, el pincel y lo puesto en el cuadro. Tocar cualquier cosa lo da por bueno */
  const V=new Vuelta(S,{estado:()=>({L:P.L.slice(),q:P.q.slice(),llena,probado,aqui,I:puestas[cual]}),pon:e=>{P.L.set(e.L);P.q.set(e.q);({llena,probado,aqui}=e);x2.clearRect(0,0,CW,CH);if(e.I)x2.putImageData(puestas[cual]=e.I,0,0);else delete puestas[cual];$('#i-quita').hidden=!e.I;anillo.classList.remove('puesta');muestra();di('Lo tuyo, como estaba.')},al:()=>$('#i-ver').textContent=V.ej?'Volver a lo mío':'Ver un ejemplo'});
  /* el color del cuadro alrededor de un punto, sin contar lo que se le ha puesto encima */
  const suyo=([x,y],R=13)=>{const k=D[cual];if(!k)return null;const o=[0,0,0];let n=0;for(let j=-R;j<=R;j+=2)for(let i=-R;i<=R;i+=2){if(i*i+j*j>R*R)continue;const q=(lim(y*CH+j|0,0,CH-1)*CW+lim(x*CW+i|0,0,CW-1))*4;o[0]+=k[q];o[1]+=k[q+1];o[2]+=k[q+2];n++}return o.map(v=>v/n)};
  const muestra=()=>{const c=suyo(aqui),e=$('#i-suyo'),m=$('#i-mio');anillo.style.left=aqui[0]*100+'%';anillo.style.top=aqui[1]*100+'%';if(c){e.style.background=`rgb(${c.map(Math.round)})`;e.style.color=aLab(c).L>55?'#1d1d1c':'#fff'}
    if(!llena){m.style.cssText='';m.textContent='Tu pincel, limpio';return}const k=P.color();m.style.background=css(k);m.style.color=lab(k).L>55?'#1d1d1c':'#fff';m.textContent='Tu pincel'};
  const llama=()=>{const c=suyo(aqui);if(c){const n=nombre(aLab(c));di(`Suelto es ${n==='blanco'||n==='gris'||n==='casi negro'?'':'un '}${n}. ¿Lo veías así?`)}};
  /* mezclas en partes enteras: para la receta y para saber si un color sale con estos tubos */
  let G=null;const tabla=()=>G||=(()=>{const o=[],N=[0,1,2,3,4,5,6,8];for(const w of[0,1,2,3,5,8,12,18,28,40,60])for(const y of N)for(const r of N)for(const u of N)if(w+y+r+u){const p=[w,y,r,u];o.push([p,lab(suma(p,3))])}return o})();
  const busca=()=>{const t=aLab(suyo(aqui));let b=1e9,p,e0;for(const[q,l]of tabla()){const e=d(l,t),k=e+q.reduce((a,b)=>a+b)*.03;if(k<b){b=k;p=q;e0=e}}return{p,d:e0}};
  /* el consejo sale de probar: se echa una pizca de cada tubo y se mira cuál acerca más */
  const juzga=()=>{const c=suyo(aqui);if(!c)return;const t=aLab(c),k=P.color(),l=lab(k),E=d(l,t);anillo.classList.toggle('bien',E<6.5);if(E<6.5)return di('Ese es. Ya no se ve dónde lo has puesto. Limpia el pincel y toca otro sitio.');
    const r=busca();if(r.d>9)return di(t.L<36?'Tan oscuro no sale con estos cuatro tubos. Limpia el pincel y prueba donde dé la luz.':'Ese no sale con estos cuatro tubos. Limpia el pincel y prueba en otro sitio.');
    let b=E,i=0;O.forEach(([n],j)=>{for(const f of[.03,.08,.16]){const e=d(lab(une(k,PIG[n],f)),t);if(e<b){b=e;i=j}}});const X=O[i][1].toLowerCase(),q=E<13?'Muy cerca. ':'Se ve. ';
    if(E-b<1)return di(`${q}Con una pizca más no se arregla. Limpia el pincel y empieza por el ${O[r.p.indexOf(Math.max(...r.p))][1].toLowerCase()}.`);
    di(q+(!i?l.L<t.L-3?'Está oscuro. Pide blanco.':'Está muy fuerte. Pide blanco.':l.C>t.C+6&&Math.abs((l.h-t.h+540)%360-180)<35?`Está demasiado vivo. Una pizca de ${X} lo apaga.`:l.L>t.L+8?`Está claro. Pide ${X}.`:`Le falta ${X}.`))};

  /* poner el color en el cuadro: cerdas sueltas, todas del mismo color */
  const R0=Pintura.azar(3),pelos=Array.from({length:30},(_,i)=>[i/29*2-1,R0(),(R0()-.5)*7]);let col=[0,0,0],ux,uy,largo=0;
  const cerdas=(x,y)=>{const a=Math.atan2(y-uy,x-ux),l=Math.hypot(x-ux,y-uy);if(l<1)return;const c=Math.cos(a),s=Math.sin(a);x2.lineCap='round';x2.lineWidth=2.6;for(const[o,z,v]of pelos){if(largo>90+z*260)continue;const X=-s*o*21+c*z*7,Y=c*o*21+s*z*7;x2.strokeStyle=`rgb(${col.map(q=>lim(q+v,0,255)|0)})`;x2.beginPath();x2.moveTo(ux+X,uy+Y);x2.lineTo(x+X,y+Y);x2.stroke()}largo+=l;ux=x;uy=y};
  const moja=()=>{col=css(P.color()).match(/\d+/g).map(Number);largo=0};
  const puesto=()=>{probado=true;anillo.classList.remove('bien');anillo.classList.add('puesta');puestas[cual]=x2.getImageData(0,0,CW,CH);$('#i-quita').hidden=false};
  const toque=()=>{const x=aqui[0]*CW,y=aqui[1]*CH;moja();ux=x-26;uy=y+12;for(let i=1;i<=6;i++)cerdas(x-26+i*9,y+12-i*4);puesto()};
  {let id=null,pinta=false;const xy=e=>{const r=cp.getBoundingClientRect();return[lim((e.clientX-r.left)/r.width,0,1),lim((e.clientY-r.top)/r.height,0,1)]};
    cp.addEventListener('pointerdown',e=>{if(e.button||id!=null||!D[cual]||cola.length)return;V.acepta();id=e.pointerId;try{cp.setPointerCapture(id)}catch{}aqui=xy(e);anillo.classList.remove('puesta');pinta=llena;if(pinta){moja();ux=aqui[0]*CW;uy=aqui[1]*CH}muestra()});
    cp.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const p=xy(e);if(pinta)cerdas(p[0]*CW,p[1]*CH);else{aqui=p;muestra()}});
    const fin=e=>{if(e.pointerId!==id)return;id=null;if(!pinta)return llama();if(largo<20)toque();else{aqui=[(aqui[0]+ux/CW)/2,(aqui[1]+uy/CH)/2];puesto();muestra()}juzga()};cp.addEventListener('pointerup',fin);cp.addEventListener('pointercancel',fin);
    cp.addEventListener('keydown',e=>{const v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(v){e.preventDefault();if(cola.length)return;V.acepta();aqui=[lim(aqui[0]+v[0]*.02,.02,.98),lim(aqui[1]+v[1]*.024,.02,.98)];anillo.classList.remove('puesta');muestra();if(!llena)llama()}else if(e.key===' '||e.key==='Enter'){e.preventDefault();if(e.repeat||!D[cual]||cola.length)return;V.acepta();if(llena){toque();juzga()}else di('El pincel está limpio. Coge pintura.')}})}

  /* con el pincel limpio, el anillo se busca arrastrando: amaga él. Con pintura, arrastrar pinta */
  window.Amago?.(cp,g=>{anillo.style.marginLeft=g*13+'px'},{puede:()=>D[cual]&&!llena&&!cola.length&&!anillo.classList.contains('puesta')});
  /* coger pintura no es pintar: sobre un montón el pincel solo se carga, y deja pintura al salir a la paleta */
  const monton=(x,y)=>{const i=lim(Math.floor(x/W*4),0,3);return Math.hypot(x-(i+.5)*W/4,y-PY)<PR*1.22?i:-1};
  const coge=(i,t=.2)=>{const ya=llena,q=PIG[O[i][0]];ya?P.pizca(q,t):P.moja(q,1,0);llena=true;const c=$('#i-coge');c.style.left=(i+.5)*25+'%';c.style.top=PY/H*100+'%';c.classList.remove('va');void c.offsetWidth;c.classList.add('va');muestra();di(ya?probado?'':'Cuando quieras, ponlo en el cuadro.':`${O[i][1]} en el pincel. Ahora otro.`)};
  {let id=null,en=-1,sobre=false,v,ax,ay,at;const esc=()=>W/cv.clientWidth,R=()=>12*esc()*(innerWidth<800?.8:1),xy=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
    cv.addEventListener('pointerdown',e=>{if(e.button||id!=null||cola.length)return;V.acepta();id=e.pointerId;try{cv.setPointerCapture(id)}catch{}const[x,y]=xy(e);v=.62;ax=x;ay=y;at=e.timeStamp;en=monton(x,y);sobre=en<0;if(sobre)P.baja(S,x,y,v,R());else coge(en)});
    cv.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const l=e.getCoalescedEvents?.()||[];for(const a of l.length?l:[e]){const[x,y]=xy(a),k=Math.hypot(x-ax,y-ay)/esc();if(k<.4)continue;v=mez(v,a.pointerType==='pen'&&a.pressure?lim(a.pressure*1.25,.1,1):lim(.82-k/Math.max(1,a.timeStamp-at)*.13,.4,.82),.25);ax=x;ay=y;at=a.timeStamp;
      const i=monton(x,y);if(i>=0){if(sobre){P.sube();sobre=false}if(i!==en){en=i;coge(i)}continue}en=-1;if(sobre)P.mueve(x,y,v);else{sobre=true;P.baja(S,x,y,v,R())}}});
    const fin=e=>{if(e.pointerId!==id)return;id=null;if(sobre)P.sube();montones();if(sobre&&P.carga>.02){llena=true;if(!probado)di('Cuando quieras, ponlo en el cuadro.')}muestra()};cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin)}
  $('#i-tubos').innerHTML=O.map(([n,t],i)=>`<button data-n="${i}"><i style="background:${css(PIG[n])}"></i>${t}</button>`).join('');
  $('#i-tubos').onclick=e=>{const b=e.target.closest('button');if(b&&!cola.length)V.acepta(),coge(+b.dataset.n,.1)};
  $('#i-trapo').onclick=()=>{if(cola.length)return;V.acepta();P.trapo();llena=false;di('Limpio. Toca el cuadro para elegir otro color, o coge pintura.');muestra()};
  $('#i-limpia').onclick=()=>{if(cola.length)return;V.acepta();S.limpia();montones();di(llena?'Paleta limpia. El pincel sigue cargado.':'Paleta limpia. Coge pintura.')};
  $('#i-quita').onclick=e=>{if(cola.length)return;V.acepta();x2.clearRect(0,0,CW,CH);delete puestas[cual];anillo.classList.remove('puesta');e.currentTarget.hidden=true;di('');$('#i-ver').focus({preventScroll:true})};

  const bs=[...document.querySelectorAll('#i-cuadros button')],elige=async n=>{if(n===cual||cola.length)return;V.acepta();const[p,alt,pie]=CUADROS[n];cual=n;aqui=[...p];anillo.classList.remove('puesta');bs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===n));foto.src=`obras/imita-${n}.webp`;foto.alt=alt;$('#i-pie').innerHTML=pie+' The Metropolitan Museum of Art.';
    x2.clearRect(0,0,CW,CH);if(puestas[n])x2.putImageData(puestas[n],0,0);$('#i-quita').hidden=!puestas[n];di(llena?'':'El anillo ya marca uno. Coge pintura, o toca otro sitio del cuadro.');muestra();
    if(!D[n]){try{await foto.decode()}catch{return}if(cual!==n)return;const c=document.createElement('canvas');c.width=CW;c.height=CH;const k=c.getContext('2d',{willReadFrequently:true});k.drawImage(foto,0,0,CW,CH);D[n]=k.getImageData(0,0,CW,CH).data;muestra()}};
  $('#i-cuadros').onclick=e=>{const b=e.target.closest('button');if(b)elige(b.dataset.c)};

  /* la receta: se busca con partes enteras, se mezcla de verdad en la paleta y se pone en el cuadro */
  const sigue=()=>{if(!cola.length)return;if(calma)while(cola.length)cola.shift()();else{cola.shift()();reloj=setTimeout(sigue,150)}};
  $('#i-ver').onclick=()=>{if(!D[cual])return;if(V.ej){clearTimeout(reloj);cola=[];return V.vuelve()}const{p,d}=busca();if(d>9)return di('Ese no sale con estos cuatro tubos. Limpia el pincel y toca otro sitio.');V.ensena();P.trapo();llena=false;montones();const y0=PY+PR*1.2+(H-PY-PR*1.2)/2;let s=0;
    [0,1,2,3].filter(i=>p[i]).forEach(i=>{s+=p[i];const t=p[i]/s,x0=(i+.5)*W/4;cola.push(()=>{coge(i,t);di('')},()=>{P.baja(S,x0,PY+PR*1.25,.5,22);for(let k=1;k<=8;k++)P.mueve(mez(x0,W/2,k/8),mez(PY+PR*1.25,y0,k/8),.5);P.sube();P.moja(suma(p,i),1,0);muestra()});
      for(let g=0;g<5;g++)cola.push(()=>{P.moja(suma(p,i),1,0);P.baja(S,W/2-90,y0+g*13-26,.75,26);for(let k=1;k<=10;k++)P.mueve(W/2-90+18*k,y0+g*13-26+16*Math.sin(k*.9+g),.75);P.sube()})});
    cola.push(()=>{montones();P.moja(suma(p,3),1,0);llena=true;muestra();toque();di('Partes: '+p.map((n,i)=>n?`${n} de ${O[i][1].toLowerCase()}`:'').filter(Boolean).join(', ')+'. ¿La ves?')});sigue()};
  elige('barca');window.pruebaI={S,P,busca,elige,pon:(x,y)=>{aqui=[x,y];muestra()},get cola(){return cola},get cual(){return cual}}});
}
