/* Tu bodegón: el limón y la jarra que dibuja quien visita al acabar una parada. Su dibujo ocupa esa franja en la portada.
   Se queda en el aparato (localStorage, clave mi-bodegon: {linea:{t, S:[{u, s, w, p}]}}). De momento, solo la línea, que se dibuja en Trazo.
   S son trazos de Lapiz tal como salen de la hoja: w es lo que medía de ancho, y p sus puntos [x, y, presión]. */
window.Bodegon=(()=>{
const K='mi-bodegon',AQUI=document.currentScript.src.replace(/[^/]*$/,'');
let d={};const lee=()=>{try{d=JSON.parse(localStorage.getItem(K))||{}}catch{d={}}};lee();
const guarda=()=>{try{localStorage.setItem(K,JSON.stringify(d));return true}catch{return false}};
/* contornos del limón y de la jarra con su asa en la escena alta (960 × 1700), sacados de blanco/escena/alta-fondo.webp */
const GUIA=[[[334,1168],[352,1168],[370,1169],[388,1173],[406,1178],[424,1186],[442,1198],[460,1214],[475,1232],[485,1250],[491,1268],[503,1285],[511,1303],[502,1320],[484,1330],[470,1347],[452,1363],[434,1374],[416,1382],[398,1387],[380,1389],[362,1389],[344,1388],[326,1384],[308,1379],[290,1370],[272,1358],[254,1342],[241,1324],[231,1306],[226,1288],[224,1270],[214,1255],[224,1244],[235,1228],[248,1210],[265,1195],[283,1183],[301,1176],[319,1171]],
 [[644,884],[662,884],[680,884],[698,885],[716,886],[734,888],[752,891],[770,896],[777,910],[766,928],[760,946],[754,964],[753,982],[755,1000],[762,1018],[770,1036],[782,1054],[796,1072],[810,1090],[820,1108],[827,1126],[834,1143],[851,1140],[868,1123],[879,1105],[884,1087],[886,1069],[885,1051],[880,1033],[872,1015],[858,997],[840,983],[822,977],[804,976],[786,981],[768,990],[762,978],[762,960],[771,944],[789,937],[807,934],[825,935],[843,940],[861,949],[879,963],[894,981],[906,999],[913,1017],[918,1035],[921,1053],[921,1071],[920,1089],[916,1107],[910,1125],[900,1143],[886,1161],[868,1176],[850,1186],[839,1199],[837,1217],[831,1235],[823,1253],[813,1271],[802,1289],[792,1307],[774,1323],[758,1340],[741,1354],[723,1360],[705,1363],[687,1365],[669,1365],[651,1365],[633,1363],[615,1360],[597,1353],[586,1337],[574,1319],[556,1302],[545,1284],[536,1266],[526,1248],[519,1230],[513,1212],[511,1194],[512,1176],[514,1158],[518,1140],[524,1122],[531,1104],[541,1086],[555,1068],[570,1050],[582,1032],[592,1014],[598,996],[601,978],[600,960],[595,942],[588,924],[578,906],[587,893],[605,888],[623,886],[641,885]]];
/* la hoja es este trozo de la escena alta: x, y, ancho y alto */
const HOJA=[150,830,830,640];
/* de la escena alta a cada una: lo que se estira y lo que se corre. En la ancha el limón y la jarra están casi igual de juntos */
const SITIO={alta:[1,1,0,0],ancha:[.764,.715,703.5,-146]},TAM={alta:[960,1700],ancha:[1600,1000]};
/* el contorno en puntos, para repasarlo */
const guia=(c,w)=>{const k=w/HOJA[2];c.save();c.strokeStyle='#7a5a3f';c.globalAlpha=.75;c.lineWidth=1.5;c.lineCap='round';c.setLineDash([.1,6]);
 for(const P of GUIA){c.beginPath();P.forEach(([x,y],i)=>c[i?'lineTo':'moveTo']((x-HOJA[0])*k,(y-HOJA[1])*k));c.closePath();c.stroke()}c.restore()};
const imagen=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=s});
/* la portada solo trae los lápices si hay algo que dibujar */
let lz;const lapiz=()=>lz||=typeof Lapiz!=='undefined'?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=AQUI+'lapiz.js?v=2';s.onload=ok;s.onerror=no;document.head.append(s)});
/* la franja entera, con el cuarto nuestro y las cosas suyas. m es la escena: alta o ancha */
const hechas={};
const franja=(n,m)=>{const v=d[n];if(!v)return Promise.reject();return hechas[n+m+v.t]||=(async()=>{const[f]=await Promise.all([imagen(`${AQUI}img/${m}-${n}-cuarto.webp`),lapiz()]),[W,H]=TAM[m],[ex,ey,dx,dy]=SITIO[m],c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(f,0,0,W,H);
 for(const s of v.S){const e=HOJA[2]/s.w,k=e*ex;Lapiz.pinta(g,{...s,p:s.p.map(([x,y,p])=>[((x*e+HOJA[0])*ex+dx)/k,((y*e+HOJA[1])*ey+dy)/k,p])},k)}
 return new Promise((ok,no)=>c.toBlob(b=>b?ok(URL.createObjectURL(b)):no(),'image/webp',.9))})()};
return{HOJA,guia,franja,lee,get:n=>d[n],pon(n,S){const a=d[n];d[n]={t:Date.now(),S:S.map(({u,s,w,p})=>({u,s,w,p:p.map(q=>q.slice(0,3))}))};if(guarda())return true;if(a)d[n]=a;else delete d[n];return false},quita(n){delete d[n];guarda()}}
})();
