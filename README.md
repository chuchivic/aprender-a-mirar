# Aprender a mirar

Experiencias interactivas sobre dibujo y pintura, para el navegador. Sin compilación ni dependencias.

La portada es una pared con siete cuadros. Cada uno es una historia y se puede empezar por cualquiera. Este orden es un consejo:

1. **[¿De qué color es lo blanco?](blanco/)**: qué hace la luz con las cosas. De la vela al mediodía. Es la puerta de entrada.
2. **[Trazo](trazo/)**: con qué se hace una línea. Cuatro siglos de plumas, tizas y lápices.
3. **[Sin línea](sin-linea/)**: cómo se hace redondo algo plano. Se mancha la sombra de una silueta y se gira. Con carboncillo, aguada y barra conté.
4. **[Pensar a mano](pensar-a-mano/)**: para qué se dibuja. Una hoja y seis ejercicios.
5. **[El color inocente](color/)**: por qué un color cambia según su vecino. De Chevreul al óleo.
6. **[¿Dónde pongo el Fuji?](limon/)**: qué cambia cuando mueves las cosas. Tres maestros desmontados y, después, tu mesa.
7. **[Quedarse](cuadro/)**: solo mirar. Un cuadro de Vermeer se deja ver cinco segundos y se va. Luego vuelve, y te quedas lo que quieras.

**Pruébalas:** https://chuchivic.github.io/aprender-a-mirar/

Trazo, Pensar a mano, El color inocente y ¿De qué color es lo blanco? nacieron en [Cacharros](https://github.com/chuchivic/cacharros), donde las direcciones antiguas redirigen aquí. Los créditos de las obras están dentro de cada página.

## Por dónde vas

`camino.js` apunta en el aparato la última parada y en qué parte ibas (`localStorage`, clave `por-donde`). La portada cambia con eso su frase y su botón: «Seguir con Trazo» lleva a esa parte, y si la parada estaba acabada, ofrece la siguiente. «Olvidar por dónde iba», en «Créditos», la deja como el primer día. Arriba de cada parada hay una barra con lo mismo en el mismo sitio: «Aprender a mirar», «Dónde estoy» (las cinco paradas y las partes de esa página) y el sonido, si lo hay. En las páginas largas se va al bajar y vuelve al subir.

## Portada

Una pared a oscuras con siete cuadros, uno por historia, y una vela que sigue al dedo, al ratón o a las flechas. Cada cuadro se despierta cuando la acercas. Con el dedo, el primer toque arrima la vela y el segundo entra; el botón de abajo entra siempre.

`index.html` es una lista con los siete enlaces, su imagen y su frase, y vale por sí sola. `pared.js` la convierte en pared si hay WebGL 2. Hay tres repartos: apaisado, tablet y móvil. Si el aparato va a tirones, se pinta con menos puntos.

La primera vez, la vela se enciende junto a lo blanco y el botón dice «Empezar por lo blanco». Si vuelves, se enciende donde ibas. A Blanco se entra con la llama en la mano (`sessionStorage`, clave `llama`). Quien ha visto Quedarse destapado en la pared, y en grande, entra directamente a decir qué había (clave `mirado`).

Al lado de cada cuadro cuelga lo que has hecho, sin tener que pedirlo. La línea de Trazo, la mancha de Sin línea y el sitio del Fuji los apunta `cuelga.js` al hacerlos, en la clave `pared`; al final de esas tres historias se pueden descolgar, y no se borra nada. Lo demás se lee de lo que cada historia ya guardaba: `blanco`, `pensar-a-mano`, `color-hilos` y `quedarse`. Donde no hay nada propio cuelga lo que se dibujó antes: `mi-bodegon` y `mi-limon`. La pared no escribe en ninguna clave. Al volver, la vela va a lo nuevo y el papel se prende.

Las imágenes están en `img/pared/`: las dos luces del cuarto de Blanco, once giros de la jarra de Sin línea, y las obras reducidas. A la sanguina de Del Sarto se le ha quitado el papel. El Fuji suelto sale de `limon/maestros/`. `hebras.webp` es una captura del cuadro de Color, para la lista.

Cada parada de las cinco sigue acabando con un ejercicio sobre el bodegón, que lleva `bodegon.js`. «Llevarlo a la portada» lo cuelga en la pared. Se van en la fase 3 del [plan](PLAN.md), y con ellos las imágenes que ya solo usan ellos o nadie: `img/ancha-*`, `img/alta-*`, `img/gira/`, `img/medio-limon.webp`, `img/noche.webp`, `img/pensar.jpg`, `img/trazo.jpg` y `limones.js`.

En «Sin línea», `bulto.js` convierte la mancha en relieve: la sombra dice hacia dónde baja la superficie y se busca la altura que mejor encaja, con el contorno fijo. La jarra de tiza se pinta con `taller/jarra.py`. Los once giros de `img/pared/gira*.webp` son capturas suyas.

`lapiz.js` son los lápices, tintas y pinceles sobre papel. Lo usan Trazo, para la línea, y Sin línea, para la mancha.

Las nueve mesas de `img/mesa/` son capturas de la mesa de «¿Dónde pongo el Fuji?». Ahora no las usa ninguna página; se guardan para enseñarlas donde no haya WebGL.

La pared de «Quedarse» (`portada/quedarse.jpg` e `img/pared.webp`, que ya no se usa) se dibuja con `taller/pared.html`.

La sanguina de Trazo es de Andrea del Sarto (Metropolitan Museum of Art, acceso abierto).

## Estadísticas

`cuenta.js` cuenta, con [GoatCounter](https://www.goatcounter.com/) y sin cookies, cuánta gente llega a cada parte. Cada aviso se llama `experiencia/parte/qué`:

- `llega`: ha estado dos segundos, o la ha tocado
- `10s`, `30s`, `60s`: el tiempo que lleva en ella, con la pestaña a la vista
- `prueba`: ha dibujado, arrastrado o pulsado algo

Por ejemplo, `blanco/sabana/30s`. Para ver qué gusta, compara cada aviso con el `llega` de su parte. Mucho tiempo y poca `prueba` suele querer decir que algo no se entiende. Abre cualquier página con `#no-me-cuentes` al final para que no te cuente a ti. No cuenta en local. El nombre de la cuenta va en `CODIGO`; vacío, no se envía nada.

En local: `python3 -m http.server 8000` y abre `http://localhost:8000/`.

## Lo que queda

- **El rediseño.** Está en [PLAN.md](PLAN.md), por fases. La pared está hecha; falta que cuelgue lo que se hace en Trazo, Sin línea y el Fuji. Lo de Blanco de aquí abajo es su fase 5.
- **Probar en un móvil de verdad.** Hasta ahora solo se ha visto en un navegador simulado. Sobre todo, la barra que vuelve al subir (Blanco, Trazo y Sin línea) y que la sábana de Blanco y «Juntos», de Color, quepan con sus botones.
- **Mirar las estadísticas de Blanco** cuando haya unas semanas de datos: comparar el `llega` de cada parte y ver dónde cae.
- **Solo si cae**, reordenar Blanco o darle un recorrido corto, como el de Color.

«Ejemplo», en Sin línea y Pensar a mano, se queda así: «Ver un ejemplo» no cabe en el móvil.
