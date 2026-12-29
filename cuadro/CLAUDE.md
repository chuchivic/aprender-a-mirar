# cuadro/ · Quedarse

El recorrido, los archivos y los datos del cuadro están en el [README](README.md). La carpeta se llama `cuadro` y la experiencia, «Quedarse».

Todo el código está en `quedarse.js`, con un comentario numerado en cada paso. El recorrido: `entrada`, vistazo, `recuerdo`, `contraste` (el cuadro vuelve bajo las marcas), `detalles`, `acercarse` y `elegir`. Desde `elegir` se va y se vuelve a `quedarse` (el minuto), `pregunta(i)` y `dibujo`; `hechos` apunta cuáles se han hecho ya. Quien haya hecho alguna pasa por `otraVez` antes de `final`. A diferencia del resto del proyecto, va con espacios y una cosa por línea; mantenlo así.

- `di(nombre, html, botones)`: lo que dice la página. `calla()`: se va el texto.
- `ve({x, y, z})`: mueve la mirada. `x` e `y` van de 0 a 1 sobre el cuadro; `z` es cuánto se acerca.
- `cuenta(dura, fin, cada)`: el reloj. `VISTAZO` y `RATO` son los segundos de cada espera.
- `PREGUNTAS`: pregunta, respuesta, encuadre y líneas que señalan. Las coordenadas están medidas en la foto.
- `mio`: lo que hace quien visita (`marcas`, `notas`, `trazos` y `visto`, si ya se miró el minuto). Se guarda en `localStorage`, clave `quedarse`. Con algo guardado, `entrada` ofrece «Seguir con mis marcas»: va a `contraste`, o a `elegir` si no se señaló nada.
- Desde la pared se puede llegar con el cuadro ya visto (`sessionStorage`, clave `mirado`): entonces empieza en `recuerdo(true)`, que ofrece verlo otros cinco segundos.

## Ojo

- El minuto, las preguntas y el dibujo se ofrecen; no son un peaje. Lo que se señala tiene que verse sobre el cuadro nada más señalarlo.
- La página habla poco. Antes de añadir texto, prueba a quitar.
- Durante el minuto de mirar no se mueve nada. Los mandos solo asoman si alguien toca.
- No contesta a lo que no se sabe. La última pregunta se queda abierta.
- Es una sola pantalla sin desplazamiento: el cuadro, el texto y los botones tienen que caber a la vez en todas las medidas.
