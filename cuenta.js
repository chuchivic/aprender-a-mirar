/* Cuenta, con GoatCounter, cuánta gente llega a cada parte, cuánta se queda y cuánta la prueba. Sin cookies.
   Solo salen de aquí el nombre de la parte y uno de estos avisos: llega, 10s, 30s, 60s o prueba. Nunca lo que se dibuja o se escribe.
   CODIGO es el nombre de la cuenta (el de CODIGO.goatcounter.com). Vacío, no se envía nada y el aviso de la portada no sale.
   Para no contarte a ti: abre cualquier página acabada en #no-me-cuentes. Otra vez, y vuelves a contar. */
window.Cuenta=(()=>{
const CODIGO='aprender-a-mirar';
/* partes de cada página: nombre, o nombre=selector si no coincide con el id. Si una va dentro de otra, después: gana la última.
   Limón, Quedarse y Pensar a mano son una sola pantalla y dicen ellas por dónde van, con Cuenta.en(nombre) */
const PARTES={
  portada:'llama=#fijo franjas=#fijo.abierto propinas=#zumo tu-limon=#mia despedida=.fuera otro-limon=#final',
  blanco:'llama=#s-llama pregunta=#s-pregunta savoldo=#s-savoldo limon-con-llama=#s-savoldo_.taller latour foco=#s-foco manchas=#s-foco2 bisagra=#s-bisagra bisagra-taller=#s-bisagra_.taller suavizar=#s-relamido ventana=#escena negro nieve horas=#s-horas pintar-horas=#h-taller zorn=#s-zorn buscar-color=#z-busca truco-del-azul=#z-truco sargent=#s-doce doce-pinceladas=#s-doce_.taller sorolla=#s-mediodia sabana=#s-taller bata=#s-bata vuelta=#s-vuelta bodegon final=#s-final',
  trazo:'inicio maestros plata pluma sanguina tizas grafito cana manos=#linea tu-linea=#linea_.dos beneficios bodegon papel',
  'sin-linea':'entornar=#hero silueta=#taller goya borde humo aguada seurat conte mancha bodegon papel',
  color:'inicio mas-caso=#b-caso mas-gramatica=#b-gramatica mas-oleo=#b-oleo mas-cuadros=#b-cuadros mas-turno=#b-turno caso encajes vecinos fantasma ley tono ovillo tres tabla cafe escaparate granada juntos mezclados pizca paleta imitar acordes roto veladuras halo sombra sorolla delacroix vangogh seurat mentir igualar transparencia frontera escalera salvar tapiz bodegon'};
const RAIZ=new URL('.',document.currentScript.src).pathname,pag=location.pathname.slice(RAIZ.length).split('/')[0].replace('index.html','')||'portada';
const L=(PARTES[pag]||'').split(' ').filter(Boolean).map(p=>{const[n,s]=p.split('=');return[n,(s||'#'+n).replace(/_/g,' ')]});
/* quién no cuenta: quien lo pide en su navegador, quien lo pide aquí y las pruebas en local */
let fuera=false;try{if(location.hash==='#no-me-cuentes'){const v=localStorage.getItem('no-me-cuentes');v?localStorage.removeItem('no-me-cuentes'):localStorage.setItem('no-me-cuentes','1');alert(v?'Vuelves a contar.':'Hecho. En este navegador no se te cuenta.')}fuera=!!localStorage.getItem('no-me-cuentes')}catch{}
const casa=/^(localhost|127\.|\[::1\]|192\.168\.|10\.)/.test(location.hostname),si=!!CODIGO&&!fuera&&!casa&&!navigator.globalPrivacyControl&&!navigator.webdriver;
/* de uno en uno, con un respiro entre medias; al irse, lo que quede */
const cola=[],hecho=new Set;let t=0;
const manda=u=>{try{fetch(u,{mode:'no-cors',credentials:'omit',keepalive:true}).catch(()=>{})}catch{}};
const saca=()=>{t=0;if(!cola.length)return;manda(cola.shift());t=setTimeout(saca,400)};
const di=(p,titulo,e=true)=>{if(hecho.has(p))return;hecho.add(p);if(!si)return;
  const q=new URLSearchParams({p,t:titulo,e,rnd:Math.random().toString(36).slice(2)});cola.push(`https://${CODIGO}.goatcounter.com/count?${q}`);t||=setTimeout(saca,400)};
addEventListener('pagehide',()=>{while(cola.length)manda(cola.shift())});
/* la parte que se está mirando es la que cruza el centro de la pantalla */
let mano='',ult=performance.now(),vivo=ult;const T={};
const ahora=()=>{if(mano)return mano;const y=innerHeight/2,x=innerWidth/2;let n='';for(const[k,s]of L)for(const e of document.querySelectorAll(s)){const r=e.getBoundingClientRect();if(r.width&&r.top<=y&&r.bottom>=y)n=k}return n};
const TOPES=[[2,'llega'],[10,'10s'],[30,'30s'],[60,'60s']];
setInterval(()=>{const a=performance.now(),d=Math.min(1.5,(a-ult)/1000);ult=a;if(document.hidden||a-vivo>120000)return;/* dos minutos sin tocar nada: se ha ido a por un café */
  const n=ahora();if(!n)return;T[n]=(T[n]||0)+d;for(const[s,k]of TOPES)if(T[n]>=s)di(`${pag}/${n}/${k}`,`${pag}: ${n}, ${k}`)},500);
for(const e of['pointerdown','pointermove','keydown','scroll','wheel'])addEventListener(e,()=>{vivo=performance.now()},{passive:true,capture:true});
/* probar es soltar el dedo o el ratón en un lienzo o un botón, o usar en ellos el teclado. Un enlace no cuenta, y bajar la página tampoco */
const MANDO='canvas,button,input,textarea,[role=application],[role=button]',probado=e=>{const c=e.target.closest?.(MANDO);if(!c||c.closest('#camino,#donde'))return;/* moverse por la web no es probar */let n=mano;if(!n){for(const[k,s]of L)if(c.closest(s))n=k;n||=ahora()}if(n){di(`${pag}/${n}/llega`,`${pag}: ${n}, llega`);di(`${pag}/${n}/prueba`,`${pag}: ${n}, prueba`)}};
addEventListener('pointerup',probado,true);
addEventListener('keydown',e=>{if(/^(Arrow|Enter$| $)/.test(e.key))probado(e)},true);
di('/'+(pag==='portada'?'':pag+'/'),document.title,false);
if(CODIGO)document.addEventListener('DOMContentLoaded',()=>{const a=document.querySelector('#se-cuenta');if(a)a.hidden=false});
return{en(n){mano=n}}})();
