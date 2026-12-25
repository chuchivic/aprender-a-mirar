/* El recorrido corto y el entero: cada parte enseña lo imprescindible y guarda el resto en su .mas.
   Se elige arriba y en el índice (.ruta), o parte por parte con el botón que hay encima de cada .mas. */
{
const{recuerda,apunta,calma}=Taller,K='color-ruta',M=[...document.querySelectorAll('.mas')].map(m=>{const caja=m.previousElementSibling,S=[...m.querySelectorAll('section')];return{m,S,b:caja.querySelector('button'),n:S.map(s=>s.querySelector('h2').textContent)}});
const N=document.querySelectorAll('.tramo section').length,G=M.reduce((s,o)=>s+o.S.length,0),rutas=document.querySelectorAll('.ruta');
for(const r of rutas){r.setAttribute('role','group');r.setAttribute('aria-label','Recorrido');r.innerHTML=`<span>Recorrido</span><button data-r="corta">Corto, ${N-G} paradas</button><button data-r="entera">Entero, ${N}</button>`}
/* si solo hay alguna parte abierta, no es ni uno ni otro */
const dime=()=>{const a=M.filter(o=>!o.m.hidden).length;for(const r of rutas)for(const b of r.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.r==='corta'?!a:a===M.length)};
const pon=(o,ve)=>{o.m.hidden=!ve;o.b.setAttribute('aria-expanded',ve);o.b.textContent=ve?`Recoger estas ${o.S.length}`:`Abrir ${o.S.length} paradas más`};
const abre=id=>{const e=id&&document.getElementById(id),o=e&&M.find(o=>o.m.hidden&&o.m.contains(e));if(o){pon(o,true);dime()}return o?e:null};
/* al abrir o recoger todo, lo que se estaba mirando no se mueve de sitio */
const ruta=r=>{const raiz=document.documentElement,y=e=>e.getBoundingClientRect(),q=[...document.querySelectorAll('#inicio,.entra,.tramo section,.mas-b')].find(e=>y(e).height&&y(e).bottom>innerHeight/2),y0=q&&y(q).top;raiz.style.overflowAnchor='none';for(const o of M)pon(o,r==='entera');dime();
  if(q&&y(q).height)scrollBy({top:y(q).top-y0,behavior:'instant'});else if(q)q.closest('.tramo').querySelector('.mas-b').scrollIntoView({block:'center',behavior:'instant'});requestAnimationFrame(()=>requestAnimationFrame(()=>{raiz.style.overflowAnchor=''}))};
for(const r of rutas)r.onclick=e=>{const b=e.target.closest('button');if(b){apunta(K,b.dataset.r);ruta(b.dataset.r)}};
/* al volver, lo que se eligió; si no se eligió, se deja abierto lo que tenga algo tejido */
let hilos={};try{hilos=JSON.parse(recuerda('color-hilos'))||{}}catch{}const antes=recuerda(K);
for(const o of M){pon(o,antes==='entera'||antes!=='corta'&&o.S.some(s=>hilos[s.id]));o.b.previousElementSibling.textContent=o.n.join(' · ');
  o.b.onclick=()=>{const ve=o.m.hidden;pon(o,ve);dime();if(ve){const h=o.S[0].querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true});o.S[0].scrollIntoView({behavior:calma?'auto':'smooth'})}}}
dime();
/* un enlace a algo guardado lo abre antes de ir; también si se llega desde otra página */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a)abre(a.hash.slice(1))},true);
const llega=()=>abre(location.hash.slice(1))?.scrollIntoView();addEventListener('hashchange',llega);llega();
}
