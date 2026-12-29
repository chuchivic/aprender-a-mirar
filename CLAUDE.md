# Aprender a mirar

Siete experiencias interactivas sobre dibujo y pintura, y una portada: una pared a oscuras con siete cuadros. HTML, CSS y JavaScript a mano, en español. Se publica en https://chuchivic.github.io/aprender-a-mirar/.

## Antes de tocar nada

- Cada experiencia vive en su carpeta. Para cambiar una, lee solo su carpeta y su `README.md` si lo tiene.
- Cada carpeta tiene además su `CLAUDE.md`: dónde está cada sección, qué hace cada pieza y las trampas. Léelo antes que el código y abre solo el archivo que te diga.
- Lo que cuentan los README no se repite en los `CLAUDE.md`. Si un cambio deja uno u otro anticuado, actualízalo en el mismo commit.

| Carpeta | Título | De qué va | Dónde está el código |
|---|---|---|---|
| `/` | Portada | La pared, la vela y lo que has colgado | `pared.js` (la pared) e `index.html` (la lista que hay debajo), `img/pared/`; ver `README.md` |
| `blanco/` | ¿De qué color es lo blanco? | La luz | un `.js` por grupo de secciones; ver su README |
| `trazo/` | Trazo | La línea y con qué se hace | `index.html` y `lapiz.js`, en la raíz |
| `sin-linea/` | Sin línea | La mancha, el volumen y con qué se mancha | `index.html`, `bulto.js` (el relieve) y `lapiz.js`, en la raíz |
| `pensar-a-mano/` | Pensar a mano | Para qué se dibuja | todo en `index.html` |
| `color/` | El color inocente | El color y sus vecinos | un `.js` por parte; `comun.js` tiene lo que comparten |
| `limon/` | ¿Dónde pongo el Fuji? | La composición | un `.js` por parte; ver su README |
| `cuadro/` | Quedarse | Mirar un solo cuadro | `quedarse.js` |

Las siete están abiertas desde el principio. El orden aconsejado es blanco, trazo, sin-linea, pensar-a-mano, color, limon, cuadro. Las cinco primeras aún se llaman «paradas» en el código y en algunas páginas (PLAN.md, fase 3).

## Lo común

- `volver.css`: el enlace a la portada y el final de cada parada (`.seguir`: «Seguir: …» y «Dejarlo por hoy»). Color y Limón no lo usan: tienen el suyo.
- `camino.js`: por dónde vas. Va en las cinco paradas y en la portada, después de `cuenta.js`. Apunta la última parada (`por-donde`), pone la barra que vuelve al subir y abre «Dónde estoy». La barra lleva siempre lo mismo y en el mismo sitio: a la izquierda, «Aprender a mirar»; a la derecha, «Dónde estoy» y el sonido (el `<button id="sonido">` de la página, que ella recoge). Una parada nueva no se hace la suya. Las partes de cada página están en su lista `P`: si añades, quitas o cambias de `id` una sección, cámbiala también ahí. Color solo apunta: su barra está en `color/indice.js`, con lo mismo en el mismo sitio.
- `amago.js`: la pista de lo que se arrastra. La propia cosa cede un poco, tres veces como mucho, y no vuelve en cuanto se usa. Lo llevan el foco, los lazos y el anillo de Blanco, y las telas del inicio y el anillo de Color. Si algo nuevo se arrastra y ni se mueve solo ni lo dice un texto al lado, ponle el suyo.
- `pintura.js`: el motor de óleo. Hay dos copias idénticas, `blanco/pintura.js` y `color/pintura.js`. Si cambias una, cambia la otra y prueba las dos experiencias.
- `lapiz.js`: los materiales y las hojas de papel de Trazo y de Sin línea. Lo de línea va en Trazo y lo de mancha en Sin línea.
- `bodegon.js`: «Tu bodegón». Al final de cada parada (`#bodegon`) hay un ejercicio con el limón y la jarra, y lo que sale cuelga en la pared, si esa historia no ha guardado aún nada suyo: la vela (Blanco), la línea (Trazo), la sombra (Sin línea), el tanteo (Pensar a mano, en un `dialog`) y el color (El color inocente). La hoja de Trazo está en su página; las otras cuatro las monta `Bodegon.taller`. El cuarto de detrás es nuestro (`img/*-cuarto.webp`; el color se tiñe sobre `img/*-hilos.webp`).
- `roce.js`: el sonido de Trazo, Sin línea y Pensar a mano (`Roce.pasa`, `Roce.nota`). Blanco tiene el suyo, con llama y viento. Color, Limón y Quedarse no suenan.
- Cuando algo sale bien contesta el cuadro, sin check ni puntos: `Mano.acierta()` (la luz recorre la pintura), la clase `bien` y una nota baja (`nota()`). Una vez por acierto, y nada de eso toca los colores que se están comparando.
- `cuenta.js`: las estadísticas, con GoatCounter y sin cookies. Va en las ocho páginas, antes que los demás scripts. Si añades, quitas o cambias de `id` una sección, cámbiala en su lista `PARTES`; La portada, Limón, Quedarse y Pensar a mano avisan con `Cuenta.en(nombre)`. No envíes nunca lo que alguien dibuja o escribe.
- `cuelga.js`: la clave `pared`, para lo que ninguna historia guardaba: `Cuelga.pon(id, datos)` cuelga (Trazo, Sin línea, el Fuji), `Cuelga.letrero` pone «Descolgar» y `Cuelga.quita` apunta `{no:1}`, que también tapa lo antiguo. Deja en `sessionStorage` `franja` a qué cuadro va la vela.
- `pared.js`: cada cuadro se pinta en su función de `PINTA` y dice en `HECHO` qué se cuelga a su lado. `HECHO` lee lo que guarda cada historia: si cambias ese formato, cámbialo también ahí. Los enlaces de `index.html` tienen que funcionar sin `pared.js`.
- `limon/taller/mesa.mjs` pinta con `blanco/pintura.js`.
- Las tipografías (IM Fell Double Pica para títulos, EB Garamond para texto), los márgenes y los cortes de pantalla están repetidos en cada página. Un cambio «en todas» son ocho `index.html`: repásalos uno a uno.
- Cada experiencia tiene su paleta y su carácter. No los unifiques.

## Publicar

- Se publica directamente: commit y push a `main` en cuanto el cambio esté hecho, sin pedir visto bueno, salvo que se diga lo contrario. Al terminar, todo queda subido al repo, para poder seguirlo en la nube.
- Compartir es un botón discreto al final de cada experiencia, con `compartir.js`, nunca flotando.
- Modelo según la tarea: Opus para experiencias nuevas, 3D, física, rediseños y fallos difíciles; Sonnet, por defecto, para mejoras, arreglos, planes y documentación; Haiku para cambios mínimos y mecánicos.

## Código

- Sin compilación, dependencias ni módulos. Los `<script>` son clásicos y su orden importa: unos dejan objetos globales (`Cuenta`, `Camino`, `Amago`, `Roce`, `Bodegon`, `Pintura`, `Lapiz`, `Mano`, `Memoria`, `Cuarto`) que usan los siguientes.
- Código compacto, con nombres y comentarios en español. Sigue el estilo del archivo que toques y no lo reformatees.
- El navegador puede guardar cada archivo diez minutos y mezclar la página nueva con un `.js` viejo. Si un cambio toca a la vez un `index.html` y un `.js` suyo, sube el número de ese `<script>` (`noche.js?v=2`), o el botón nuevo saldrá sin hacer nada.
- Rutas relativas: el sitio cuelga de `/aprender-a-mirar/`, no de la raíz.
- Lo que hace quien visita se queda en su aparato. Claves de `localStorage`: `pared`, `blanco`, `mi-limon`, `mi-bodegon`, `pensar-a-mano`, `quedarse`, `por-donde` (la última parada), `no-me-cuentes` (quien no quiere salir en las estadísticas) y las de Color: `color-hilos`, `color-inocente-ley`, `color-donde` y `color-ruta`. De `sessionStorage`: `llama`, `franja` (a qué cuadro va la vela al volver) y `mirado` (Quedarse ya se ha visto en la pared). No las renombres ni cambies su formato sin seguir leyendo lo ya guardado. `mi-limon` ya no se escribe; la leen la pared y Sin línea.
- Los programas de `taller/` generan imágenes. No hacen falta para ver la página; cada uno explica su uso al principio o en el README.

## Textos

- Español de España, de tú. Frases cortas y concretas, con algo de humor seco. Nada de tono de folleto ni de clase.
- Primero se prueba y luego se explica. Los botones dicen lo que hacen: «Que entre la jarra», «Aquí paro».
- El mismo botón se llama igual en todas: «Deshacer», «Ver un ejemplo» (o «Ejemplo», donde no cabe) y «Volver a lo mío»; para vaciar, «Otro papel» si es papel y «Empezar otra vez» si es pintura. Si el nombre es parte del juego («Raspar todo», «Destejer»), se queda.
- No se puntúa ni se juzga lo que hace la gente.
- Se dice qué es interpretación, qué está retocado y qué es regla nuestra. No inventes datos de obras, autores ni fechas: compruébalos en la ficha del museo.
- Los cuadros son de dominio público, y las fotos salen del Met en acceso abierto o de Wikimedia Commons. Antes de añadir una, comprueba la licencia de la foto, no solo la del cuadro. Toda imagen lleva su crédito en la página, dudas incluidas.
- Al cambiar el contenido de una experiencia, revisa también su `description`, sus `og:`, su `claude:search` si lo tiene y su imagen en `portada/`.

## Pantallas y accesibilidad

- Todo funciona con dedo, ratón, lápiz y teclado (flechas para mover o trazar; Espacio o Intro para actuar).
- Al dibujar con el dedo no se mueve la página. El lienzo y sus mandos se ven a la vez, también con el móvil tumbado, y los botones salen enteros.
- Respeta `prefers-reduced-motion`. El sonido viene puesto: el botón sale marcado y arranca con el primer toque o tecla (antes no deja el navegador).
- Botones de 44 px como poco para el dedo.

Los cortes de pantalla que se repiten, para no inventar otros:

- móvil de pie: `max-width` de 700 a 800 px, según la página
- móvil tumbado: `(max-height:480px) and (min-aspect-ratio:1/1)`. El lienzo se queda fijo a la izquierda; el texto y los botones, a la derecha
- móvil de pie y bajo, o con las barras del navegador puestas: a lo de arriba se le añade `(min-height:481px) and (max-height:760px)`. Encoge un poco el lienzo para que quepa con sus mandos
- tablet de pie: `(pointer:coarse) and (min-width:801px) and (max-width:1100px) and (max-aspect-ratio:1/1)`. Una columna y el lienzo a lo ancho
- `pointer:coarse` está para que los arreglos de tablet no toquen el escritorio

Donde se dibuja, el lienzo lleva `touch-action:none`; donde solo se mira o se mueve algo de lado, `pan-y`. Un lienzo que ocupa todo el ancho necesita márgenes por los que bajar la página.

## Comprobar un cambio

No hay tests. Levanta un servidor en la raíz con `python3 -m http.server 8000` y mira en el navegador la sección cambiada, no solo la primera pantalla:

- móvil de pie, 360×640 y 390×844; tumbado, 667×375 y 844×390
- tablet, 820×1180 y 1180×820
- escritorio, 1440×900

En todas: sin errores en consola, sin desplazamiento horizontal y con el gesto principal probado de verdad. Si tocas algo común, pasa por la portada y por todas las experiencias que lo usan.

`node taller/revisa.mjs` abre las ocho páginas en esas siete medidas y avisa de lo roto (o solo las que le digas: `limon cuadro`). Después de él sigue haciendo falta mirar y probar el gesto.

Con Playwright:

- Para WebGL, abre Chromium con `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`.
- Los lienzos se preparan al acercarse. Espera un momento después de bajar, o saldrán en negro.
- Un toque justo después de arrastrar a veces se pierde. Es cosa de la simulación: espera medio segundo.
- Prueba con dedo simulado (`hasTouch`), no solo con ratón: los fallos de desplazamiento no salen de otra forma.

## Commits

En español, con la experiencia delante y lo que nota quien la usa: «Trazo: el calco ya no se borra al girar el móvil». Un commit por cambio, sin mezclar experiencias salvo que el cambio sea común.
