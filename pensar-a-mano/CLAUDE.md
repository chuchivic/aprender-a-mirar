# pensar-a-mano/ · Pensar a mano

Los ejercicios y el origen están en el [README](README.md). Todo el código está en `index.html`, por bloques con título: grano y materiales, la hoja, tiempo y guardado, sonido, la mano, ejemplos, textos, pasos, maestros, la película y empezar.

## Cómo funciona

- Hay una sola hoja grande y la página se acerca a la parte que toca. `mira(zona)` mueve la vista; `zona(i)` es el sitio de cada ejercicio y `entera()` toda la hoja.
- Tres lienzos: `F`, el papel; `M`, la hoja entera en memoria; `V`, la vista nítida de lo que se mira.
- `E` es todo lo que se guarda: `S` los trazos con su tiempo, `H` lo que ha pasado, `fase`, y el tamaño de la hoja. Va a `localStorage`, clave `pensar-a-mano`, con versión `v:1`.
- `crea()` elige la hoja tumbada (3000 × 1840) o de pie (2000 × 3450) al empezar. Una hoja empezada no cambia de forma al girar el aparato.
- `verbo(i)` abre cada ejercicio: `soltar`, `buscar`, `preguntar`, `encontrar`, `insistir`, `decidir`. Cada uno llama a `entra(paso, modo)`, con modo `dibuja`, `ciego`, `goma` o `nada`, y a `escribe(html, botones)`.
- `ejemplo` y `pasa` hacen la muestra que se dibuja sola; `muestra` enseña a los maestros después; `guion` y `pelicula` redibujan la hoja al final.

- La barra de arriba (volver, «Dónde estoy», sonido) es la de `../camino.js`, quieta. De pie, los verbos van debajo; con sitio, en medio. El sonido es `../roce.js`; `roce` le pasa el tono de cada material.

## Ojo

- Los maestros salen siempre después del intento, nunca antes.
- La condición de `crea()` y los cortes de pantalla de los estilos van a la par. Si cambias unos, revisa la otra.
- La nota y los botones tapan parte de la hoja: `#libre` es el hueco que queda para dibujar, y la vista se ajusta a él.
- Si cambia lo que guarda `E`, tiene que seguir abriendo las hojas antiguas.
