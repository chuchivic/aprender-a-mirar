# Aprender a mirar

Experiencias interactivas sobre dibujo y pintura, para el navegador. Sin compilación ni dependencias.

El recorrido tiene cinco paradas:

1. **[¿De qué color es lo blanco?](blanco/)**: qué hace la luz con las cosas. De la vela al mediodía. Es la puerta de entrada.
2. **[Trazo](trazo/)**: con qué se hace una línea. Cuatro siglos de plumas, tizas y lápices.
3. **[Sin línea](sin-linea/)**: cómo se hace redondo algo plano. Se mancha la sombra de una silueta y se gira. Con carboncillo, aguada y barra conté.
4. **[Pensar a mano](pensar-a-mano/)**: para qué se dibuja. Una hoja y seis ejercicios.
5. **[El color inocente](color/)**: por qué un color cambia según su vecino. De Chevreul al óleo.

Y aún queda zumo, tres propinas:

- **[¿Dónde pongo el limón?](limon/)**: qué cambia cuando mueves las cosas. Una mesa, una llama y tres maestros desmontados.
- **[Quedarse](cuadro/)**: solo mirar. Diez minutos ante un cuadro de Vermeer.
- **Tu limón**: una hoja en la propia portada para dibujarlo de memoria.

**Pruébalas:** https://chuchivic.github.io/aprender-a-mirar/

Trazo, Pensar a mano, El color inocente y ¿De qué color es lo blanco? nacieron en [Cacharros](https://github.com/chuchivic/cacharros), donde las direcciones antiguas redirigen aquí. Los créditos de las obras están dentro de cada página.

## Por dónde vas

`camino.js` apunta en el aparato la última parada y en qué parte ibas (`localStorage`, clave `por-donde`). La portada cambia con eso su frase y su botón: «Seguir con Trazo» lleva a esa parte, y si la parada estaba acabada, ofrece la siguiente. «Olvidar por dónde iba», al pie, la deja como el primer día. En Blanco, Trazo y Sin línea hay una barra que se va al bajar y vuelve al subir, con la portada y «Dónde estoy»: las cinco paradas y las partes de esa página. En Pensar a mano se abre desde los verbos, y Color tiene su propio índice.

## Portada

`index.html` abre con la habitación de «¿De qué color es lo blanco?» a oscuras, calculada en directo con `blanco/cuarto.js`. La llama sigue al dedo, al ratón o a las flechas, y al entrar en la experiencia continúa donde estaba (`sessionStorage`, clave `llama`).

Al bajar, el mismo bodegón se abre en cinco franjas, una por parada: luz (el cuarto en vivo), línea, mancha, tanteo y color. Las franjas usan el mismo encuadre que el cuarto, así que cada cosa sigue en su sitio. Hay dos juegos de imágenes, `img/ancha-*` para pantallas apaisadas e `img/alta-*` para móviles. Línea, tanteo e hilos se dibujan con `taller/bodegon.html` a partir del volumen y el color de esa escena, y la mancha con `taller/mancha.py`.

Después viene «Aún queda zumo» (`#zumo`), con las tres propinas. El medio limón (`img/medio-limon.webp`) se pinta con `taller/medio-limon.html`. En la hoja se dibuja un limón de memoria; quien lo hace puede dibujar otro después, en `index.html#final`, y ver los dos juntos. `limones.js` lleva la hoja, el trazo y la memoria: los dibujos se quedan en `localStorage` (clave `mi-limon`).

En «Sin línea», `bulto.js` convierte la mancha en relieve: la sombra dice hacia dónde baja la superficie y se busca la altura que mejor encaja, con el contorno fijo. La jarra de tiza se pinta con `taller/jarra.py`. Los once giros de `img/gira/` son capturas suyas.

`lapiz.js` son los lápices, tintas y pinceles sobre papel. Lo usan Trazo, para la línea, y Sin línea, para la mancha.

Las nueve mesas de `img/mesa/` son capturas de «¿Dónde pongo el limón?».

La pared de «Quedarse» (`img/pared.webp` y `portada/quedarse.jpg`) se dibuja con `taller/pared.html`.

La sanguina de Trazo es de Andrea del Sarto (Metropolitan Museum of Art, acceso abierto).

## Estadísticas

`cuenta.js` cuenta, con [GoatCounter](https://www.goatcounter.com/) y sin cookies, cuánta gente llega a cada parte. Cada aviso se llama `experiencia/parte/qué`:

- `llega`: ha estado dos segundos, o la ha tocado
- `10s`, `30s`, `60s`: el tiempo que lleva en ella, con la pestaña a la vista
- `prueba`: ha dibujado, arrastrado o pulsado algo

Por ejemplo, `blanco/sabana/30s`. Para ver qué gusta, compara cada aviso con el `llega` de su parte. Mucho tiempo y poca `prueba` suele querer decir que algo no se entiende. Abre cualquier página con `#no-me-cuentes` al final para que no te cuente a ti. No cuenta en local. El nombre de la cuenta va en `CODIGO`; vacío, no se envía nada.

En local: `python3 -m http.server 8000` y abre `http://localhost:8000/`.

## Lo que queda

- **Blanco: que se note que la ventana se abre y se cierra** (`#escena`, `blanco/ventana.js`). Pedido el 27 de diciembre de 2026, sin hacer. Cerrada tiene «Abrir», pero nada dice que la hoja se pueda arrastrar. Abierta desaparece el botón y no hay nada que diga que se cierra; en un móvil de 390 px de ancho solo asoma una tira de la hoja en el borde izquierdo. Plan:
  1. Un botón que está siempre: «Abrir» con la ventana cerrada y «Cerrar» con la ventana abierta. Abierta, va junto a «Toca una sombra». Cerrar la mueve sola, como al abrir pero en la mitad de tiempo, y vuelven la noche y «Fuera ya es de día». A medio abrir tampoco desaparece (hoy no queda ningún botón).
  2. Una marca pequeña de dos flechas sobre el tirador, cerrada y abierta, que se va la primera vez que arrastras la hoja. Tiene que caber entera en la tira que asoma en el móvil.
  3. Si con eso no basta, que en vertical la hoja abierta asome al menos 44 px. Toca el sombreador y el dibujo sin WebGL, así que solo si hace falta.

  Al hacerlo: subir a `ventana.js?v=2`, mirar que el botón quepa con las etiquetas de los colores en los dos móviles (de pie y tumbado) y probar con dedo, teclado y movimiento reducido.
- **Probar en un móvil de verdad.** Hasta ahora solo se ha visto en un navegador simulado. Sobre todo, la barra que vuelve al subir (Blanco, Trazo y Sin línea) y que la sábana de Blanco y «Juntos», de Color, quepan con sus botones.
- **Mirar las estadísticas de Blanco** cuando haya unas semanas de datos: comparar el `llega` de cada parte y ver dónde cae.
- **Solo si cae**, reordenar Blanco o darle un recorrido corto, como el de Color.

«Ejemplo», en Sin línea y Pensar a mano, se queda así: «Ver un ejemplo» no cabe en el móvil.
