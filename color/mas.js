/* El recorrido corto: cada parte enseña lo imprescindible y guarda el resto en su .mas, que se abre con el botón de encima. */
{
const{recuerda,calma}=Taller,M=[...document.querySelectorAll('.mas')].map(m=>{const caja=m.previousElementSibling,S=[...m.querySelectorAll('section')];return{m,S,b:caja.querySelector('button'),n:S.map(s=>s.querySelector('h2').textContent)}});
const pon=(o,ve)=>{o.m.hidden=!ve;o.b.setAttribute('aria-expanded',ve);o.b.textContent=ve?`Recoger estas ${o.S.length}`:`Abrir ${o.S.length} paradas más`};
const abre=id=>{const e=id&&document.getElementById(id),o=e&&M.find(o=>o.m.hidden&&o.m.contains(e));if(o)pon(o,true);return o?e:null};
/* si ya se tejió algo de lo guardado, se deja abierto */
let hilos={};try{hilos=JSON.parse(recuerda('color-hilos'))||{}}catch{}
for(const o of M){pon(o,o.S.some(s=>hilos[s.id]));o.b.previousElementSibling.textContent=o.n.join(' · ');
  o.b.onclick=()=>{const ve=o.m.hidden;pon(o,ve);if(ve){const h=o.S[0].querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true});o.S[0].scrollIntoView({behavior:calma?'auto':'smooth'})}}}
/* un enlace a algo guardado lo abre antes de ir; también si se llega desde otra página */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a)abre(a.hash.slice(1))},true);
const llega=()=>abre(location.hash.slice(1))?.scrollIntoView();addEventListener('hashchange',llega);llega();
}
