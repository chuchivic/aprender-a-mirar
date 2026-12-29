# limon/ · ¿Dónde pongo el Fuji?

Qué se puede hacer y qué hay en cada archivo está en el [README](README.md). Aquí, cómo se enlazan.

Orden de carga: `mesa`, `juego`, `marco`, `vacio`, `maestros`. Es una pantalla fija, no una página larga. Se ven en otro orden: maestros (se abre sola al final de `maestros.js`), mesa, jarra, marco y vacío.

- `mesa.js` → `Mesa`: WebGL2. El limón, la jarra y las demás cosas son volúmenes calculados en el sombreador. Hay dos programas; el de la mesa llena solo se usa en el vacío, para no cargar a las otras partes.
- `juego.js` → `Juego`: las cosas (`limon`, `jarra`, con `pos`, `vel` y `meta`), el reloj (`pide`, `paso`), los choques, las manos y la frase (`di`). Las frases están en `FRASES`.
- Cada parte siguiente se engancha a `Juego`: `Juego.marco()`, `Juego.vacio()`, `Juego.maestros()`; `antes` son funciones que corren en cada fotograma, y `toca` y `frases` cambian lo que hace un toque y lo que se dice.
- `marco.js`: las cartelas, en `CARTELA`. El marco más pequeño, en `MIN`.
- `vacio.js`: las nueve cosas y su sitio, de pie y tumbado, en `C`.
- `maestros.js`: las obras, en orden, con sus frases y sus medidas en píxeles de la foto, en `O`. No esperan a la mesa ni necesitan WebGL: `paso` las mueve aunque `m.listo` sea falso. El título cambia solo: «el Fuji» aquí, «el limón» en la mesa. `puerta`, en el `body`, es la primera obra, la única que lo lleva a la vista. Donde se suelta el Fuji queda colgado en la pared (`prende`, `../cuelga.js`); «Descolgar» está en `#pared`.

## Ojo

- `escena/` tiene versión `alta` y `ancha`, cada una con su cámara en un `.json`. Si se repinta una, se repintan sus texturas y su `.json` juntos.
- La mesa pierde puntos si el aparato va justo, en vez de ir a tirones. En un navegador sin tarjeta gráfica se ve borrosa: no es un fallo.
- Las asas invisibles de cada cosa son para el teclado y los lectores de pantalla.
- Desde la consola: `prueba`, `pruebaMarco`, `pruebaVacio`, `pruebaMaestros`.
