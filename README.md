# Aprender a mirar

Siete experiencias interactivas sobre dibujo y pintura, para el navegador. Sin compilación ni dependencias.

1. **[Trazo](trazo/)**: con qué se dibuja. Cuatro siglos de tizas, plumas y aguadas.
2. **[Sin línea](sin-linea/)**: cómo se hace redondo algo plano. Se mancha la sombra de una silueta y se gira.
3. **[Pensar a mano](pensar-a-mano/)**: para qué se dibuja. Una hoja y seis ejercicios.
4. **[El color inocente](color/)**: por qué un color cambia según su vecino. De Chevreul al óleo.
5. **[¿De qué color es lo blanco?](blanco/)**: qué hace la luz con las cosas. De la vela al mediodía.
6. **[¿Dónde pongo el limón?](limon/)**: qué cambia cuando mueves las cosas. Una mesa, una llama y tres maestros desmontados.
7. **[Quedarse](cuadro/)**: solo mirar. Diez minutos ante un cuadro de Vermeer.

**Pruébalas:** https://chuchivic.github.io/aprender-a-mirar/

Trazo, Pensar a mano, El color inocente y ¿De qué color es lo blanco? nacieron en [Cacharros](https://github.com/chuchivic/cacharros), donde las direcciones antiguas redirigen aquí. Los créditos de las obras están dentro de cada página.

## Portada

`index.html` enseña un mismo bodegón en siete franjas: línea, mancha, tanteo, color, luz, sitio (el limón se mueve) y quietud (se aclara si no se toca nada). Hay dos juegos de imágenes, `img/ancha-*` para pantallas apaisadas e `img/alta-*` para móviles. La versión al óleo viene de «¿De qué color es lo blanco?»; las `sitio` se pintan con su programa, `blanco/taller/ventana.mjs`, cambiando la posición del limón; línea, tanteo e hilos se dibujan con `taller/bodegon.html` a partir del volumen y el color de esa escena, y la mancha con `taller/mancha.py`.

Al llegar, la portada pide dibujar un limón de memoria (se puede saltar). «Quedarse» termina en `index.html#final`, donde se dibuja otro y los dos se ven juntos. `limones.js` lleva la hoja, el trazo y la memoria: los dibujos se quedan en `localStorage` (clave `mi-limon`).

En «Sin línea», `bulto.js` convierte la mancha en relieve: la sombra dice hacia dónde baja la superficie y se busca la altura que mejor encaja, con el contorno fijo. La jarra de tiza se pinta con `taller/jarra.py`. Los once giros de `img/gira/` son capturas suyas.

Las nueve mesas de `img/mesa/` son capturas de «¿Dónde pongo el limón?».

La pared de «Quedarse» (`img/pared.webp` y `portada/quedarse.jpg`) se dibuja con `taller/pared.html`.

La sanguina de Trazo es de Andrea del Sarto (Metropolitan Museum of Art, acceso abierto).

En local: `python3 -m http.server 8000` y abre `http://localhost:8000/`.
