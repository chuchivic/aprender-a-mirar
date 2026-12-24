# ¿Dónde pongo el limón?

En construcción. De momento, seis partes: la mesa con el limón, la jarra que entra después, el marco, el vacío, los maestros y alguien en una habitación.

El limón se arrastra con ratón, dedo, lápiz o flechas; rueda, da sombra y mancha de amarillo la mesa. Al tocar la pared se mueve la llama. Una frase nombra lo que cambia en el cuadro.

La jarra pesa más, empuja al limón y se da la vuelta al tocarla (con teclado, Intro). Las frases pasan a hablar de los dos: juntos, separados, uno tapando al otro o quitándole la luz.

Con el marco las cosas se quedan quietas y se mueve el encuadre: con un dedo, por las esquinas, con dos dedos o con teclado (flechas, Mayúsculas y flechas, más y menos). Lo recortado se cuelga en la pared, hasta tres cuadros de la misma mesa. Los títulos de las cartelas son broma.

En el vacío hay nueve cosas en la mesa. Se toca una y se va; se devuelven de la última a la primera, y cada cual dice «aquí paro». La página no dice si está bien.

Los maestros son tres obras del Metropolitan Museum of Art, todas de dominio público (CC0) según la ficha del museo:

- Paul Cézanne, *Still Life with Apples and Pears*, h. 1891-92 ([435883](https://www.metmuseum.org/art/collection/search/435883)). Se mueve la perita verde; lo que tapaba está repintado.
- Katsushika Hokusai, *Under the Wave off Kanagawa*, h. 1830-32 ([45434](https://www.metmuseum.org/art/collection/search/45434)). Se mueve el Fuji; el cielo de detrás está repintado.
- Edgar Degas, *A Woman Seated beside a Vase of Flowers (Madame Paul Valpinçon?)*, 1865 ([436121](https://www.metmuseum.org/art/collection/search/436121)). Se mueven los lados del cuadro; no hay nada repintado.

En reposo se ve solo la foto del museo, sin el borde negro. Los trozos repintados aparecen al mover la pieza, y la página lo dice.

En la habitación hay una persona inventada, dormida en un sillón, y un limón en el suelo. Se arrastran el sillón, el limón y la llama; la luz y las sombras se calculan en directo.

Con `#jarra`, `#marco`, `#vacio`, `#maestros` o `#habitacion` en la dirección se entra directamente en esa parte.

- `mesa.js`: la luz. El limón y la jarra son volúmenes que se calculan en directo; cada pincelada toma una sola luz, como en la llama de «¿De qué color es lo blanco?».
- `juego.js`: las manos, el rodar y las frases.
- `marco.js`: el encuadre y la pared.
- `vacio.js`: la mesa llena, quitar y devolver.
- `maestros.js` y `maestros/`: las tres obras y sus piezas; las prepara `taller/maestros.py`.
- `habitacion.js` y `cuarto/`: el cuarto y la persona, pintados sin luz, y un volumen pequeño para las sombras. Los rehace `taller/figura/hazlo.sh` (necesita g++ e ImageMagick).
- `escena/`: color, relieve y centro de cada pincelada, sin luces.
- `taller/mesa.mjs`: el programa que pinta `escena/` con `blanco/pintura.js`. No hace falta para ver la página. `node taller/mesa.mjs alta`, `ancha`, `piel` y `jarra` (necesita ImageMagick).
