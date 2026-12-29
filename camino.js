/* Por dónde vas. Tres cosas:
   1. Apunta la última historia y en qué parte ibas (localStorage, clave por-donde: {p, s, fin}). La portada lo lee para ofrecerte seguir.
   2. La barra: volver, «Dónde estoy» y, si la página tiene #sonido, el sonido. Arriba del todo va sin fondo; después se va al bajar y vuelve al subir.
      En Pensar a mano, el Fuji y Quedarse no hay nada que bajar y se queda quieta. Color tiene la suya (color/indice.js), con lo mismo en el mismo sitio.
   3. «Dónde estoy»: las siete historias y las partes de esta.
   Los colores los pone cada página con --cf (fondo) y --ct (texto). */
window.Camino=(()=>{
const K='por-donde';
/* carpeta, título y partes en el orden de la página. Una parte sin nombre se apunta, pero no sale en la lista */
const P=[
 ['blanco','¿De qué color es lo blanco?',[['s-llama','La llama'],['s-pregunta'],['s-savoldo','El limón y la lámpara'],['latour'],['s-foco','El foco'],['s-foco2'],['s-bisagra','Los lazos'],['s-relamido','La piel'],['escena','La ventana'],['negro','El negro'],['nieve','La nieve'],['s-horas','Las horas'],['s-zorn','Cuatro tubos'],['s-doce','Doce pinceladas'],['s-mediodia','La sábana'],['s-vuelta'],['s-final','Ocho blancos']]],
 ['trazo','Trazo',[['inicio','La primera línea'],['maestros','Los maestros'],['plata'],['pluma'],['sanguina'],['tizas'],['grafito'],['cana'],['linea','Tu línea'],['beneficios','Lo que te da'],['papel','En papel']]],
 ['sin-linea','Sin línea',[['hero','Entornar los ojos'],['taller','La silueta'],['goya','Los grises'],['borde','El borde'],['humo','Carboncillo'],['aguada','Aguada'],['seurat','Barra negra'],['mancha','La mancha de tinta'],['papel','En papel']]],
 ['pensar-a-mano','Pensar a mano',[]],
 ['color','El color inocente',[['inicio'],['tapiz']]],
 ['limon','¿Dónde pongo el Fuji?',[]],
 ['cuadro','Quedarse',[]]];
const RAIZ=new URL('.',document.currentScript.src).pathname,pag=location.pathname.slice(RAIZ.length).split('/')[0],yo=P.find(p=>p[0]===pag),$=s=>document.querySelector(s);
/* sin nada apuntado, vale lo que cada historia ya guardaba */
const lee=()=>{try{const v=JSON.parse(localStorage.getItem(K)),hay=k=>localStorage.getItem(k);if(v)return P.some(p=>p[0]===v.p)?v:null;
 const p=hay('color-donde')||hay('color-hilos')?'color':hay('pensar-a-mano')?'pensar-a-mano':hay('blanco')?'blanco':'';return p?{p}:null}catch{return null}};
let mudo=false;
const olvida=()=>{mudo=true;try{localStorage.setItem(K,'{}')}catch{}};
if(!yo)return{P,lee,olvida};

const S=yo[2],aqui=()=>{let n='';for(const[id]of S){const e=document.getElementById(id);if(e&&e.getBoundingClientRect().top<=innerHeight/2)n=id}return n};
/* llegar a la última parte es acabar */
/* donde no hay partes, lo acabado sigue acabado aunque se toque algo después */
const apunta=fin=>{if(mudo||!fin&&!S.length&&lee()?.p===pag&&lee().fin)return;const s=aqui(),o={p:pag};if(s)o.s=s;if(fin||s&&s===S.at(-1)[0])o.fin=1;try{localStorage.setItem(K,JSON.stringify(o))}catch{}};
let t=0;addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(apunta,400)},{passive:true});
addEventListener('pointerup',e=>{if(e.target.closest?.('canvas,button,input')&&!e.target.closest('#camino,#donde'))apunta()});
document.addEventListener('click',e=>{if(e.target.closest('.seguir a'))apunta(true)});

/* ---- «Dónde estoy» ---- */
let D=null;
const abre=()=>{if(!D){D=document.createElement('dialog');D.id='donde';D.setAttribute('aria-labelledby','donde-t');document.body.append(D);
  D.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();D.close();$(a.hash).scrollIntoView({behavior:'instant'});history.replaceState(null,'',a.hash)}else if(e.target===D||e.target.closest('button'))D.close()})}
 let s=aqui();while(s&&!S.find(x=>x[0]===s)[1])s=S[S.findIndex(x=>x[0]===s)-1][0];/* una parte sin nombre es de la anterior */
 D.innerHTML=`<div><h2 id="donde-t">Dónde estoy</h2><ol>${P.map(p=>p===yo?`<li aria-current="step"><b>${p[1]}</b><small>Estás aquí</small>${S.some(x=>x[1])?`<div>${S.filter(x=>x[1]).map(x=>`<a href="#${x[0]}"${x[0]===s?' aria-current="location"':''}>${x[1]}</a>`).join('')}</div>`:''}</li>`:`<li><a href="../${p[0]}/">${p[1]}</a></li>`).join('')}</ol><p><button>Cerrar</button><a href="../">Dejarlo por hoy</a></p></div>`;
 D.showModal();D.scrollTop=0};

/* ---- la barra ---- */
const fija=!S.length;
if(fija||S.some(x=>x[1])){const B=document.createElement('nav');B.id='camino';B.className='arriba';B.setAttribute('aria-label','Aprender a mirar');B.innerHTML='<a href="../">Aprender a mirar</a><button aria-haspopup="dialog">Dónde estoy</button>';document.body.prepend(B);const so=$('#sonido');if(so)B.append(so);
 B.querySelector('button').onclick=abre;let y0=scrollY;
 /* arriba del todo es parte de la página y se va con ella; al volver a subir, sale con fondo */
 const mira=()=>{const y=Math.max(0,scrollY),d=y-y0;if(y<8){B.className='arriba';y0=y;return}if(B.classList.contains('arriba')){if(y>90){B.className='fuera nada';y0=y}return}if(Math.abs(d)<8)return;B.classList.remove('nada');B.classList.toggle('fuera',d>0);y0=y};if(!fija){addEventListener('scroll',mira,{passive:true});mira()}
 /* al ponerse a dibujar, se aparta del lienzo */
 addEventListener('pointerdown',e=>{if(e.target.closest?.('canvas')&&!B.classList.contains('arriba'))B.classList.add('fuera')},true)}
return{P,lee,olvida,abre,apunta}})();
