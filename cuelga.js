/* Lo que se cuelga solo en la pared (localStorage, clave pared): la línea de Trazo, la mancha de Sin línea y el sitio del Fuji.
   Lo demás lo lee la pared de donde cada historia ya lo guardaba. Aquí nada sale del aparato. */
window.Cuelga=(()=>{
const K='pared',lee=()=>{try{const v=JSON.parse(localStorage.getItem(K));return v&&typeof v==='object'?v:{}}catch{return{}}};
const escribe=o=>{try{localStorage.setItem(K,JSON.stringify(o));return true}catch{return false}};
const letreros=[];
const dice=()=>{const o=lee();for(const l of letreros){const v=o[l.id],hay=v&&!v.no;l.p.hidden=!v;l.t.textContent=hay?l.texto:'Descolgado.';l.b.hidden=!hay}};
/* al volver a la portada, la vela va a lo que se acaba de colgar */
const pon=(id,v)=>{const o=lee();o[id]={...v,t:Date.now()};if(!escribe(o))return;try{sessionStorage.setItem('franja',id)}catch{}dice()};
/* como si no se hubiera hecho nada: vuelve a colgar lo que hubiera de antes */
const deja=id=>{const o=lee();if(!o[id]||o[id].no)return;delete o[id];escribe(o);dice()};
/* descolgar: no se borra nada de lo que cada historia guarda, solo deja de colgar */
const quita=id=>{const o=lee();o[id]={no:1,t:Date.now()};escribe(o);try{sessionStorage.removeItem('franja')}catch{}dice()};
/* una línea que dice que está colgado, con su botón. padre: dónde va; antes: delante de qué, si no al final */
const letrero=(id,texto,padre,antes)=>{if(!padre)return;const p=document.createElement('p'),t=document.createElement('span'),b=document.createElement('button');p.className='colgado';p.setAttribute('aria-live','polite');b.type='button';b.textContent='Descolgar';
 b.onclick=()=>{p.tabIndex=-1;p.focus({preventScroll:true});quita(id)};p.append(t,b);padre.insertBefore(p,antes||null);letreros.push({id,texto,p,t,b});dice()};
/* trazos de una hoja ({w,p:[[x,y]]}) a enteros: el lado mayor mide 1000. Con menos de 60 px de recorrido no hay dibujo */
const trazos=S=>{const T=S.filter(s=>s.p?.length&&s.w>0);if(!T.length)return null;const w=T[0].w,L=T.map(s=>s.p.map(([x,y])=>[x/s.w,y/s.w]));
 let a=1e9,b=1e9,c=-1e9,d=-1e9,largo=0,n=0;for(const t of L)t.forEach(([x,y],i)=>{a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);if(i)largo+=Math.hypot(x-t[i-1][0],y-t[i-1][1]);n++});
 if(largo*w<60)return null;const k=1000/Math.max(c-a,d-b,.001),paso=Math.max(4,n/400);
 const U=L.map(t=>{const u=[];t.forEach(([x,y],i)=>{const p=[Math.round((x-a)*k),Math.round((y-b)*k)],q=u.at(-1);if(!q||i===t.length-1||Math.hypot(p[0]-q[0],p[1]-q[1])>=paso)u.push(p)});return u});
 return{S:U,a:Math.max(1,Math.round((c-a)*k)),b:Math.max(1,Math.round((d-b)*k))}};
addEventListener('pageshow',e=>{if(e.persisted)dice()});
return{lee,pon,deja,quita,letrero,trazos}})();
