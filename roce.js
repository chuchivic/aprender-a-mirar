/* El sonido de Trazo, Sin línea y Pensar a mano: el roce de la mano en el papel y una nota baja cuando algo sale bien. Sintetizado aquí.
   Necesita un <button id="sonido" aria-pressed="true">. Blanco tiene el suyo (blanco/sonido.js), con la llama y el viento.
   Roce.pasa(velocidad, tono): dura un instante; si la mano para, se apaga solo. Roce.nota(): una vez por acierto. */
window.Roce=(()=>{
const b=document.querySelector('#sonido');let c=null,g,f;const puesto=()=>b.getAttribute('aria-pressed')==='true';
const abre=()=>{if(c){c.resume();return}try{c=new AudioContext;const n=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);let z=0;for(let i=0;i<d.length;i++){if(i%90===0)z=.45+Math.random()*.55;d[i]=(Math.random()*2-1)*z}
  const s=c.createBufferSource();s.buffer=n;s.loop=true;f=c.createBiquadFilter();f.type='bandpass';f.Q.value=.8;g=c.createGain();g.gain.value=0;s.connect(f).connect(g).connect(c.destination);s.start()}catch{c=null;b.setAttribute('aria-pressed',false)}};
b.onclick=()=>{const v=!puesto();b.setAttribute('aria-pressed',v);if(v)abre();else{c?.close();c=null}};
/* viene puesto: arranca con el primer toque o tecla, que es cuando el navegador deja */
for(const t of['pointerdown','pointerup','touchend','keydown'])addEventListener(t,()=>{if(puesto()&&!document.hidden)abre()},true);
document.addEventListener('visibilitychange',()=>{if(c)document.hidden?c.suspend():c.resume()});
return{pasa(v,tono=1000){if(!c)return;const t=c.currentTime;f.frequency.setTargetAtTime(tono*(.8+Math.min(v,3)*.22),t,.03);g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(Math.min(v,2.5)*.072,t,.03);g.gain.setTargetAtTime(0,t+.12,.05)},
 nota(){if(!c)return;const t=c.currentTime;for(const[h,a]of[[174.6,.09],[261.6,.035]]){const o=c.createOscillator(),q=c.createGain();o.frequency.value=h;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(a,t+.03);q.gain.exponentialRampToValueAtTime(.0005,t+1.9);o.connect(q).connect(c.destination);o.start(t);o.stop(t+2)}}}})();
