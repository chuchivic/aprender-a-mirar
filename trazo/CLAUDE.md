# trazo/ · Trazo

Qué hay en la página y de dónde salen las imágenes está en el [README](README.md). Todo el código está en `index.html`: estilos, textos y un solo `<script>`.

## Secciones

Inicio (`#lienzo`, la línea que sigue a la de Del Sarto), `#maestros`, las nueve hojas (`plata`, `pluma`, `sanguina`, `humo`, `aguada`, `tizas`, `grafito`, `conte`, `cana`), `#linea`, `#beneficios`, `#mancha` y `#papel`.

## Piezas

- `TIPO`: los materiales. Un comentario encima explica cada letra. `k` es la familia: `t` tiza, `l` tinta, `p` pincel.
- `pincelada(c, s)`: pinta un trazo según su material. `pinta` lo repite entero.
- `Hoja`: un lienzo en el que se dibuja (`abre`, `sigue`, `cierra`, `limpia`, `todo`). Los trazos están en `st`.
- Cada hoja de maestro es una `.era` con dos lienzos: `.prueba`, para probar el material, y `.lam`, el calco. `MUESTRA` tiene el ejemplo que se ve antes de tocar.
- `lee` mide tu trazo y `retrata` lo cuenta en «Tu línea».
- `mancha`, `RETOS` y `corre` (el reloj de cinco minutos).

## Ojo

- No se guarda nada: al recargar se empieza de cero.
- En el inicio, con el dedo, la hoja manda sobre la página. Se baja tocando el dibujo de Del Sarto o la flecha.
- Los botones que aún no sirven guardan su sitio, para que la hoja no salte al aparecer.
- El calco tiene que coincidir con la obra al girar el móvil o cambiar el tamaño de la ventana.
