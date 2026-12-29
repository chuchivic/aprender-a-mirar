# sin-linea/ · Sin línea

Cómo se hace redondo algo plano, sin dibujar contornos. No tiene README.

## Secciones

1. `#hero`: un cuadro de La Tour. «Entorna los ojos» lo deja en manchas.
2. `#taller`: se mancha la sombra de una silueta, se gira y tiene bulto. Está en `bulto.js`; el resto, en el `<script>` de `index.html`. La mancha se cuelga en la pared al soltar (`cuelga` en `bulto.js`), recortada a la silueta.
3. `#goya`: una aguatinta con dos, tres o más grises.
4. `#borde`: se borra la línea de una jarra de tiza y la jarra sigue ahí (`#tiza`).
5. `#humo`: carboncillo y difumino, con Leonardo.
6. `#aguada`: pincel y aguada, con Rembrandt.
7. `#seurat`: barra negra sobre papel con relieve. Se prueba en `#conte`.
8. `#mancha`: una mancha de tinta al azar que se convierte en algo.
9. `#bodegon`: la sombra del limón y la jarra, para la franja de la portada (`../bodegon.js`).
10. `#papel`: coger un lápiz de verdad.

## bulto.js

- `F`: las siluetas (jarra, pera, limón). Si hay un limón guardado en la portada (`mi-limon`) y su contorno se cierra, se añade.
- `T` es la mancha, un lienzo en grises: blanco es papel y negro es sombra.
- `levanta()` convierte la mancha en alturas: busca la forma cuya pendiente se parece a esa sombra. Sin mancha sale un recorte plano. `malla()` hace la pieza y WebGL2 la gira.
- `pasos` son las fotos de la mancha para «Deshacer»; limpiar y cambiar de forma también son pasos. `ej` es lo tuyo mientras se ve el ejemplo, y «Lo mío» lo devuelve.
- `lee` es el resultado (`casi plana`, `hueca`…) y `D` lo que se dice de cada uno. Ninguno es un error.
- Si sale `bulto`, la pieza da la vuelta entera y suena una nota. Los demás resultados solo la mueven.
- `pinta()` es el modo de manchar y `gira()` el de girar (`modo` 0 y 1).

## Con qué se mancha

Los materiales y la hoja (`Lapiz.Hoja`) están en `../lapiz.js`, que también usa Trazo. `MUESTRA` tiene el ejemplo que se ve en cada papel antes de tocar; `mancha` pone la de tinta según `sem`, y `tinta` la calcula punto a punto (una vez por mancha y tamaño).

## Ojo

- Lo que se hace con línea va en Trazo, no aquí.
- La mancha de tinta no se deshace (`fijo`): lo dice su texto.

- La luz entra siempre por la izquierda, en el dibujo y en el cálculo.
- Con el dedo sobre la silueta se mancha, y sobre la pieza girada se mueve la pieza. Alrededor se baja la página: ahí la mancha no se vería (`enSilueta`, `enFigura`).
- La portada enseña una pieza girando con fotos fijas de `img/gira/`.
