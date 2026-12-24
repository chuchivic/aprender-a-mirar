# sin-linea/ · Sin línea

Cómo se hace redondo algo plano, sin dibujar contornos. No tiene README.

## Secciones

1. `#hero`: un cuadro de La Tour. «Entorna los ojos» lo deja en manchas.
2. `#taller`: se mancha la sombra de una silueta, se gira y tiene bulto. Está en `bulto.js`; el resto, en el `<script>` de `index.html`.
3. `#goya`: una aguatinta con dos, tres o más grises.
4. `#borde`: se borra la línea de una jarra de tiza y la jarra sigue ahí (`#tiza`).
5. `#seurat`: barra negra sobre papel con relieve.
6. `#papel`: coger un lápiz de verdad.

## bulto.js

- `F`: las siluetas (jarra, pera, limón). Si hay un limón guardado en la portada (`mi-limon`) y su contorno se cierra, se añade.
- `T` es la mancha, un lienzo en grises: blanco es papel y negro es sombra.
- `levanta()` convierte la mancha en alturas: busca la forma cuya pendiente se parece a esa sombra. Sin mancha sale un recorte plano. `malla()` hace la pieza y WebGL2 la gira.
- `lee` es el resultado (`casi plana`, `hueca`…) y `D` lo que se dice de cada uno. Ninguno es un error.
- `pinta()` es el modo de manchar y `gira()` el de girar (`modo` 0 y 1).

## Ojo

- La luz entra siempre por la izquierda, en el dibujo y en el cálculo.
- Con el dedo sobre la pieza girada se mueve la pieza; por los lados se baja la página.
- La portada enseña una pieza girando con fotos fijas de `img/gira/`.
