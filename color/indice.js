/* La barra: volver, las cinco partes y «Dónde estoy», con todas las secciones y las otras historias en el desplegable. */
{
/* cada parte: título, lo que se ve siempre y lo guardado (.mas) */
const P=[['El caso',['caso','vecinos','ley'],['encajes','fantasma']],['La gramática',['tono','tres'],['ovillo','tabla','cafe','escaparate','granada']],['El óleo',['juntos','mezclados','imitar','acordes'],['pizca','paleta','roto','veladuras','halo','sombra']],['Los cuadros',['sorolla','vangogh'],['delacroix','seurat']],['Tu turno',['mentir','salvar','tapiz'],['igualar','transparencia','frontera','escalera']]];
const nav=document.getElementById('indice'),d=nav.querySelector('details'),as=[...nav.querySelectorAll(':scope>a:not(.casa)')];
const enlaces=l=>l.map(i=>`<a href="#${i}">${document.querySelector('#'+i+' h2').textContent}</a>`).join('');
document.getElementById('paradas').innerHTML='<div class="ruta"></div>'+P.map(([t,l,g])=>`<div><b>${t}</b>${enlaces(l)}<small>Y además</small>${enlaces(g)}</div>`).join('')+`<div class="otras"><b>Las otras historias</b>${(window.Camino?.P||[]).filter(p=>p[0]!=='color').map(p=>`<a href="../${p[0]}/">${p[1]}</a>`).join('')}<a href="../">Dejarlo por hoy</a></div>`;
d.addEventListener('click',e=>{if(e.target.closest('a'))d.open=false});
addEventListener('pointerdown',e=>{if(d.open&&!d.contains(e.target))d.open=false});addEventListener('keydown',e=>{if(e.key==='Escape'&&d.open){d.open=false;d.querySelector('summary').focus()}});
let q=false;const mira=()=>{q=false;let k=-1;P.forEach(([,l],i)=>{if(document.querySelector(as[i].hash).getBoundingClientRect().top<innerHeight*.4)k=i});as.forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))};
/* por dónde ibas: se apunta al pararse en una sección. En el tapiz se acabó, y ya no hay nada que seguir */
const T=P.flatMap(p=>[...p[1],...p[2]]),ibas=Taller.recuerda('color-donde'),s=document.getElementById('sigue');if(T.includes(ibas)&&ibas!==T[0]){s.href='#'+ibas;s.querySelector('span').textContent=document.querySelector('#'+ibas+' h2').textContent;s.hidden=false}
let para=0;const apunta=()=>{const y=innerHeight/2,n=T.find(i=>{const r=document.getElementById(i).getBoundingClientRect();return r.top<=y&&r.bottom>=y});if(n)Taller.apunta('color-donde',n==='tapiz'?null:n)};
addEventListener('scroll',()=>{clearTimeout(para);para=setTimeout(apunta,1200);if(!q){q=true;requestAnimationFrame(mira)}},{passive:true});mira();
}
