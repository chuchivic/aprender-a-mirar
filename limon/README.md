# ¿Dónde pongo el limón?

En construcción. De momento, solo la mesa: un limón, una madera y una llama.

El limón se arrastra con ratón, dedo, lápiz o flechas; rueda, da sombra y mancha de amarillo la mesa. Al tocar la pared se mueve la llama. Una frase nombra lo que cambia en el cuadro.

- `mesa.js`: la luz. El limón es un volumen que se calcula en directo; cada pincelada toma una sola luz, como en la llama de «¿De qué color es lo blanco?».
- `juego.js`: las manos, el rodar y las frases.
- `escena/`: color, relieve y centro de cada pincelada, sin luces.
- `taller/mesa.mjs`: el programa que pinta `escena/` con `blanco/pintura.js`. No hace falta para ver la página. `node taller/mesa.mjs alta`, `ancha` y `piel` (necesita ImageMagick).
