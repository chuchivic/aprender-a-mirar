/* Índice: cinco partes arriba y todas las paradas en el desplegable. */
{
const P=[['El caso',['caso','encajes','vecinos','fantasma','ley']],['La gramática',['tono','ovillo','tres','tabla','cafe','escaparate','granada']],['El óleo',['juntos','mezclados','pizca','paleta','imitar','acordes','roto','veladuras','halo','sombra']],['Los cuadros',['sorolla','delacroix','vangogh','seurat']],['Tu turno',['mentir','igualar','transparencia','frontera','escalera','salvar','tapiz']]];
const nav=document.getElementById('indice'),d=nav.querySelector('details'),as=[...nav.querySelectorAll(':scope>a')];
document.getElementById('paradas').innerHTML=P.map(([t,l])=>`<div><b>${t}</b>${l.map(i=>`<a href="#${i}">${document.querySelector('#'+i+' h2').textContent}</a>`).join('')}</div>`).join('');
d.addEventListener('click',e=>{if(e.target.closest('a'))d.open=false});
addEventListener('pointerdown',e=>{if(d.open&&!d.contains(e.target))d.open=false});addEventListener('keydown',e=>{if(e.key==='Escape'&&d.open){d.open=false;d.querySelector('summary').focus()}});
let q=false;const mira=()=>{q=false;let k=-1;P.forEach(([,l],i)=>{if(document.querySelector(as[i].hash).getBoundingClientRect().top<innerHeight*.4)k=i});as.forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))};
/* por dónde ibas: se apunta al pararse en una sección. En el tapiz se acabó, y ya no hay nada que seguir */
const T=P.flatMap(p=>p[1]),ibas=Taller.recuerda('color-donde'),s=document.getElementById('sigue');if(T.includes(ibas)&&ibas!==T[0]){s.href='#'+ibas;s.querySelector('span').textContent=document.querySelector('#'+ibas+' h2').textContent;s.hidden=false}
let para=0;const apunta=()=>{const y=innerHeight/2,n=T.find(i=>{const r=document.getElementById(i).getBoundingClientRect();return r.top<=y&&r.bottom>=y});if(n)Taller.apunta('color-donde',n==='tapiz'?null:n)};
addEventListener('scroll',()=>{clearTimeout(para);para=setTimeout(apunta,1200);if(!q){q=true;requestAnimationFrame(mira)}},{passive:true});mira();
}
