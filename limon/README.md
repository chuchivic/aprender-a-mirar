# ¿Dónde pongo el limón?

En construcción. De momento, cuatro partes: la mesa con el limón, la jarra que entra después, el marco y el vacío.

El limón se arrastra con ratón, dedo, lápiz o flechas; rueda, da sombra y mancha de amarillo la mesa. Al tocar la pared se mueve la llama. Una frase nombra lo que cambia en el cuadro.

La jarra pesa más, empuja al limón y se da la vuelta al tocarla (con teclado, Intro). Las frases pasan a hablar de los dos: juntos, separados, uno tapando al otro o quitándole la luz.

Con el marco las cosas se quedan quietas y se mueve el encuadre: con un dedo, por las esquinas, con dos dedos o con teclado (flechas, Mayúsculas y flechas, más y menos). Lo recortado se cuelga en la pared, hasta tres cuadros de la misma mesa. Los títulos de las cartelas son broma.

En el vacío hay nueve cosas en la mesa. Se toca una y se va; se devuelven de la última a la primera, y cada cual dice «aquí paro». La página no dice si está bien.

Con `#jarra`, `#marco` o `#vacio` en la dirección se entra directamente en esa parte.

- `mesa.js`: la luz. El limón y la jarra son volúmenes que se calculan en directo; cada pincelada toma una sola luz, como en la llama de «¿De qué color es lo blanco?».
- `juego.js`: las manos, el rodar y las frases.
- `marco.js`: el encuadre y la pared.
- `vacio.js`: la mesa llena, quitar y devolver.
- `escena/`: color, relieve y centro de cada pincelada, sin luces.
- `taller/mesa.mjs`: el programa que pinta `escena/` con `blanco/pintura.js`. No hace falta para ver la página. `node taller/mesa.mjs alta`, `ancha`, `piel` y `jarra` (necesita ImageMagick).
