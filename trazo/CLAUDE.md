# trazo/ · Trazo

Qué hay en la página y de dónde salen las imágenes está en el [README](README.md). Los estilos, los textos y un `<script>` están en `index.html`. Los materiales y la hoja, en `../lapiz.js`, que también usa Sin línea.

Aquí solo va lo que se hace con línea. Lo que mancha (carboncillo, aguada, conté, la mancha de tinta) está en `sin-linea/`.

## Secciones

Inicio (`#lienzo`, la línea que sigue a la de Del Sarto), `#maestros`, las seis hojas (`plata`, `pluma`, `sanguina`, `tizas`, `grafito`, `cana`), `#linea`, `#beneficios`, `#bodegon` (la franja de la portada, con `../bodegon.js`) y `#papel`.

## Piezas

De `lapiz.js` (objeto `Lapiz`):

- `TIPO`: los materiales. Un comentario encima explica cada letra. `k` es la familia: `t` tiza, `l` tinta, `p` pincel.
- `pincelada(c, s)`: pinta un trazo según su material. `pinta` lo repite entero.
- `Hoja`: un lienzo en el que se dibuja (`abre`, `sigue`, `cierra`, `limpia`, `todo`). Los trazos están en `st`. Vuelve atrás con `deshaz` (o la tecla Z); limpiar es un paso más. Con `des` se le da el botón, y con `fijo` no hay vuelta atrás. Lo último que se traza en el inicio o en `#linea` se cuelga en la pared (`cuelga` en `index.html`, `../cuelga.js`); `#linea` manda sobre el inicio.
- `Lapiz.roce` es la función del sonido; cada página le dice el tono de su material y suena en `../roce.js`.

De `index.html`:

- Cada hoja de maestro es una `.era` con dos lienzos: `.prueba`, para probar el material, y `.lam`, el calco. `MUESTRA` tiene el ejemplo que se ve antes de tocar.
- `lee` mide tu trazo y `retrata` lo cuenta en «Tu línea».
- `RETOS` y `corre` (el reloj de cinco minutos).

## Ojo

- No se guarda nada, salvo el bodegón cuando se lleva a la portada: al recargar se empieza de cero.
- En el inicio, con el dedo, se dibuja tirando de la punta de la línea (`#punta`) o arrastrando de lado. Hacia abajo se baja la página, también encima de la hoja. Con ratón, lápiz y teclado se dibuja en cualquier sitio.
- La punta de plata no lleva «Deshacer», porque no se borra. En el inicio solo está la tecla Z.
- Los botones que aún no sirven guardan su sitio, para que la hoja no salte al aparecer.
- En «Tu línea», la hoja y el texto se alinean por arriba. El retrato cambia de largo con cada trazo y, centrados, la hoja saltaría.
- El calco tiene que coincidir con la obra al girar el móvil o cambiar el tamaño de la ventana.
