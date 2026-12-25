# cuadro/ · Quedarse

El recorrido, los archivos y los datos del cuadro están en el [README](README.md). La carpeta se llama `cuadro` y la experiencia, «Quedarse».

Todo el código está en `quedarse.js`, en el mismo orden que el recorrido y con un comentario numerado en cada paso: `entrada`, vistazo, `recuerdo`, `quedarse`, `pregunta(i)`, `acercarse`, `detalles`, `dibujo`, `otraVez`, `final`. A diferencia del resto del proyecto, va con espacios y una cosa por línea; mantenlo así.

- `di(nombre, html, botones)`: lo que dice la página. `calla()`: se va el texto.
- `ve({x, y, z})`: mueve la mirada. `x` e `y` van de 0 a 1 sobre el cuadro; `z` es cuánto se acerca.
- `cuenta(dura, fin, cada)`: el reloj. `VISTAZO` y `RATO` son los segundos de cada espera.
- `PREGUNTAS`: pregunta, respuesta, encuadre y líneas que señalan. Las coordenadas están medidas en la foto.
- `mio`: lo que hace quien visita (`marcas`, `notas`, `trazos` y `visto`, si ya se miró el minuto). Se guarda en `localStorage`, clave `quedarse`. Con algo guardado, `entrada` ofrece «Seguir con mis marcas»: va a las preguntas, o al minuto si aún no se había mirado.

## Ojo

- La página habla poco. Antes de añadir texto, prueba a quitar.
- Durante el minuto de mirar no se mueve nada. Los mandos solo asoman si alguien toca.
- No contesta a lo que no se sabe. La última pregunta se queda abierta.
- Es una sola pantalla sin desplazamiento: el cuadro, el texto y los botones tienen que caber a la vez en todas las medidas.
