# blanco/ · ¿De qué color es lo blanco?

Qué hace cada sección y cada archivo está en el [README](README.md). Aquí, por dónde entrar al código.

## Dónde está cada sección

Los textos, el orden y todos los estilos están en `index.html`. El comportamiento, en estos archivos, que cargan en este orden: `sonido`, `pintura`, `limon`, `cuarto`, `percance`, `mano`, `../amago`, `noche`, `tarde`, `final`, `ventana`.

| Archivo | Secciones | Lienzos |
|---|---|---|
| `noche.js` | `#s-llama`, `#s-savoldo`, `#latour`, `#s-foco`, `#s-foco2`, `#s-bisagra`, `#s-relamido` | `#llama`, `#grisalla`, `#foco`, `#manchas`, `#relamido` |
| `ventana.js` | `#escena` | `#cuadro` |
| `tarde.js` | `#s-horas`, `#s-zorn`, `#s-doce`, `#s-mediodia` | `#horas`, `#z-paleta`, `#doce`, `#mediodia` |
| `final.js` | `#s-pregunta`, `#s-vuelta`, `#s-final`, `#creditos` | |

`#negro` y `#nieve` son texto y fotos. Los `id` de dentro llevan la inicial de su sección: `g-`, `f-`, `v-`, `m-`, `r-`, `h-`, `z-`, `d-`, `s-`, `q-`.

## Piezas

- `Pintura.Superficie(lienzo, W, H, {fondo, trama, brillo})`: la física va en la CPU y el relieve en WebGL2. `k` es el color (8 bandas y una de cubriente), `h` el grosor, `sec` lo seco. `zona` limita dónde se puede pintar. Tras tocar `k` o `h` hay que llamar a `sucio(x0,y0,x1,y1)`.
- `Pintura.mezcla({ocre:3, blanco:1})` da un color de pintura. Los pigmentos son los de `ESPECTRO`.
- `new Mano(lienzo, opciones)`: se crea al acercarse (`nace`) y solo trabaja a la vista. Opciones: `W`, `H`, `fondo`, `ancho()` en píxeles de pantalla, `prepara`, `empieza`, `acaba`, `gesto`, `espera`, `percance`, `E` (escala). `cola` son las pinceladas que da la página; `m.S` es la superficie.
- `Pintura.Vuelta`: guarda la pintura fresca por trozos de 64×64 (`S.diario`) para poder volver atrás. Con `vuelta:{ver, des, voz, estado, pon}` en su `Mano`, el botón del ejemplo (`m.ensena`) deja lo tuyo aparte y pasa a ser «Volver a lo mío». `estado` es lo que la sección recuerda además de la pintura. Con `des` hay «Deshacer» (y la tecla Z), veinte pasos, y `m.plano()` limpia el lienzo como un paso más. Lo seco (`sec`) no se guarda. Un accidente también es un paso. Las doce pinceladas van por su lado: se repiten desde `serie`. Ni ellas ni el relamido llevan «Deshacer»: pasarse es el ejercicio.
- `Memoria.get/pon/borra`: la clave `blanco` de `localStorage`, con `antes`, `ahora` y `percances`.
- `Sonido.roce()`, `Sonido.raspa()`: llámalos con `window.Sonido?.`

## Buscar un color (`#z-busca`)

- Sobre un montón, el pincel solo se carga (`coge`); empieza a pintar al salir a la madera. Lo hace el `gesto` de esa `Mano`.
- Hay dos limpiezas: `#z-trapo` vacía el pincel y `#z-madera` borra las mezclas y repone los montones. Ninguna toca lo puesto en el cuadro; eso es `#z-quita`.
- `aqui` es el sitio del anillo en el cuadro, de 0 a 1. `suyo` lee ahí el color de la foto, sin contar las pinceladas, que van en otro lienzo (`#z-prueba`).
- `busca` da la receta más cercana y a qué distancia se queda: por encima de 9, ese color no sale con cuatro tubos. `CARAS` dice dónde empieza el anillo; si añades un cuadro, comprueba que ese sitio sí sale.

## La sábana (`#s-mediodia`)

`alto` es el relieve de los pliegues; de él sale `mapa`, con la luz de cada punto y el blanco que le toca (`ZONAS`). La base gris, las rayas de `ensena` y «Ver un ejemplo» salen del mismo mapa.

## Accidentes

Todo en `percance.js`. `TIPOS` tiene los tres (`espatula`, `seco`, `borde`); cada uno devuelve su recuadro y un `paso()` que pinta un poco cada vez. `DICE` es lo que dice el aviso.

- Una sección los admite si su `Mano` lleva `percance:{s:'nombre'}`. Hoy: `llama`, `horas` y `mediodia`. Con `libre:true` pueden salirse de `zona`.
- `mira` decide: a partir del cuarto trazo, tres de cada diez veces, uno por sección y visita.
- Para probar uno sin esperar al azar: `Percance.pasa(pruebaH.m, 'horas', 'espatula', x, y, pruebaH.m.pincel.color())`.
- Un tipo nuevo necesita su texto en `DICE` y en `QUE` (`final.js`); una sección nueva, en `DONDE` (`final.js`).
- «Taparlo» devuelve solo lo que no se haya repintado después. Lo guardado sale en `#q-percances`.
- El aviso va dentro del cuadro en escritorio y debajo en móvil y tablet de pie. Ese corte está en `percance.js` y en `index.html`: cámbialos a la vez.

## Ojo

- El foco apunta al cuerpo de las cosas (`Cuarto.centro`) y se gira si algo le hace sombra (`Cuarto.llega`).
- `cuarto.js` lo usa también `bodegon.js`. Color tiene una copia de `pintura.js`.
- La llama entra donde estaba en la portada (`llama`, en `sessionStorage`). La flecha de bajar (`#baja`) sale cuando se ha movido un poco (`va`, en `noche.js`).
- `ventana.js` no usa `Mano`: son dos cuadros ya pintados, noche y día, y un mapa que dice cuánta luz llega a cada pincelada.
- Para mirar por dentro desde la consola: `pruebaG` (limón de la llama), `pruebaM` (manchas), `pruebaR` (relamido), `prueba` (ventana), `pruebaH` (horas), `pruebaZ` (Zorn), `pruebaD` (doce), `pruebaS` (sábana), `pruebaF` (final).
