# Aprender a mirar

Cuatro experiencias interactivas sobre dibujo y pintura, para el navegador. Sin compilación ni dependencias.

1. **[Trazo](trazo/)**: con qué se dibuja. Cuatro siglos de tizas, plumas y aguadas.
2. **[Pensar a mano](pensar-a-mano/)**: para qué se dibuja. Una hoja y seis ejercicios.
3. **[El color inocente](color/)**: por qué un color cambia según su vecino. De Chevreul al óleo.
4. **[¿De qué color es lo blanco?](blanco/)**: qué hace la luz con las cosas. De la vela al mediodía.

**Pruébalas:** https://chuchivic.github.io/aprender-a-mirar/

Nacieron en [Cacharros](https://github.com/chuchivic/cacharros), donde las direcciones antiguas redirigen aquí. Los créditos de las obras están dentro de cada página.

## Portada

`index.html` enseña un mismo bodegón en cuatro franjas: línea, tanteo, color y luz. Hay dos juegos de imágenes, `img/ancha-*` para pantallas apaisadas e `img/alta-*` para móviles. La versión al óleo viene de «¿De qué color es lo blanco?»; las otras tres se dibujan con `taller/bodegon.html` a partir del volumen y el color de esa escena.

La sanguina de Trazo es de Andrea del Sarto (Metropolitan Museum of Art, acceso abierto).

En local: `python3 -m http.server 8000` y abre `http://localhost:8000/`.
