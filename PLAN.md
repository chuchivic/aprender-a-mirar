# Plan de rediseño

Reescrito el 29 de diciembre de 2026 alrededor de la pared. La versión anterior, con el bodegón como hilo, está en el historial de este archivo.

Sale de recorrer las ocho páginas en móvil (390×844) y escritorio (1440×900) con navegador simulado, y de una maqueta de la portada que se puede mover. Las medidas en «pantallas» son del móvil. Lo que no se ha podido mirar: un teléfono de verdad y las estadísticas, que solo ve quien tiene la cuenta.

## La idea

**Siete historias sueltas y una pared.** La portada es una pared a oscuras con siete cuadros. Llevas la vela. Cada cuadro se despierta cuando la acercas y enseña de qué va. Entras en el que quieras y, al volver, lo que has hecho cuelga al lado.

Las historias no tienen que compartir objeto, ni paleta, ni final. Lo común es la pared, la vela y que lo tuyo se queda.

**Y una puerta.** Con siete cosas iguales delante no se sabe por dónde empezar. Se empieza por lo blanco: es el cuadro más grande, la vela se enciende a su lado, es el primero en despertar y el botón lo dice. Las demás están abiertas desde el primer momento.

## Lo que cambia

| Hoy | Con la pared |
|---|---|
| Un bodegón con cinco franjas | Siete cuadros, cada uno con su imagen |
| Cinco paradas en orden y tres propinas | Siete historias. El orden es un consejo |
| Un limón en común | Cada historia con lo suyo |
| Al acabar cada parada, un ejercicio con el limón y la jarra | Se cuelga lo que has hecho en la propia historia |
| «Seguir: Trazo» | «Volver a la pared», y al lado una sugerencia |

## Lo que no se toca

- La llama que sigue al dedo y el título que se enciende con ella.
- La paleta y el carácter de cada historia. Con la pared, además, se nota que es a propósito.
- El tono, los créditos con sus dudas, no puntuar, no guardar nada fuera del aparato.
- HTML, CSS y JavaScript a mano, sin compilar.
- Las direcciones de las siete páginas y las claves de `localStorage`.

## Las siete

| Historia | Qué hace el cuadro | Qué se cuelga | ¿Ya se guarda? |
|---|---|---|---|
| Blanco | Pasa de la noche al día | Tus dos respuestas, la de antes y la de después | Sí: `blanco`, `antes` y `ahora` |
| Trazo | La línea de Del Sarto sigue bajando | Tu línea | No |
| Sin línea | La jarra gira | Tu jarra, con la sombra que le pusiste | No |
| Pensar a mano | La hoja se va llenando | Tu hoja | Sí: `pensar-a-mano` |
| Color | Las dos hebras resultan ser la misma | Tu tapiz | Sí: `color-hilos` |
| La del limón | El Fuji se esconde detrás de la ola | El sitio donde dejaste el Fuji | No |
| Quedarse | Un paño se levanta cinco segundos y cae | Lo que recordaste | Sí: `quedarse` |

## Las dos lentas

Quedarse y Limón son buenas, pero tardan en dar algo. No hay que quitarles nada: hay que darles la vuelta.

### Quedarse

Hoy avisa de que dura diez minutos. Enseña el cuadro cinco segundos, pregunta qué has visto y, antes de contestarte, te pide un minuto entero quieto. Lo que señalaste no lo ves encima del cuadro hasta el final del todo, después de las preguntas, el viaje y el dibujo.

- **En la pared es el único tapado.** Al acercar la vela, el paño sube cinco segundos y vuelve a caer. «¿Qué había? Entra y dilo.» Los cinco segundos ya han pasado cuando entras, y entras a contestar.
- **La respuesta, enseguida.** Dices lo que viste, se levanta el paño y tus marcas quedan encima del cuadro. Eso, que hoy va al final, pasa a ser lo segundo.
- **Lo que no viste y acercarse**, después: la cinta azul, la silla, entrar por la jarra hasta que solo hay pintura. Y ahí se puede acabar.
- **El minuto se ofrece, no se pide.** Al final, para quien ya tiene ganas: «Quedarme un minuto», «Cinco preguntas» y «Dibujarlo de memoria». Las tres existen; hoy son peaje.
- «Diez minutos» se va de la entrada y se queda en la despedida, que es donde tiene sentido: ve a un museo y quédate diez minutos delante de uno.

### La composición

Hoy empieza con un limón en una mesa vacía. Lo que engancha, mover el Fuji de Hokusai y ver que el cuadro se cae, está detrás de la mesa, la jarra, el marco y el vacío.

- **Se empieza por el Fuji.** Una montaña que se empuja con el dedo, sin explicar nada. Luego la pera de Cézanne y los bordes de Degas.
- **Y después, tu mesa.** Ya has visto que un palmo cambia un cuadro; ahora colocas tú. El orden de dentro no cambia: jarra, marco, vacío.
- **El título, «¿Dónde pongo el Fuji?».** La dirección sigue siendo `limon/`.

## Fases

Cada fase se publica sola y deja la web entera. Un commit por punto. Las dos lentas van antes que la pared porque se pueden arreglar ya, con la portada de hoy.

### 0. Red

- [x] `taller/revisa.mjs`: abre las ocho páginas en las siete medidas de `CLAUDE.md` y avisa de errores en consola, desplazamiento horizontal y botones de menos de 44 px. Sin dependencias en el repo: usa el Playwright que haya.
- [x] Trazo: la tira de manos (`.manos`) se desplaza con teclado. Es el único fallo serio que da axe en las ocho páginas, recién cargadas.
- [x] Trazo, Pensar a mano y Color: un `<main>`, que no tienen.
- [ ] Apuntar las estadísticas de hoy: cuánta gente entra en cada página, cuánta prueba algo y en qué parte se va.

### 1. Las dos lentas

- [x] Limón: Hokusai pasa a ser el primero de los tres maestros (`O`, en `limon/maestros.js`). Ojo: el enlace a Quedarse (`k===2`) y las frases de `vuelve` van por número, no por cuadro.
- [x] Limón: se entra por los maestros y al acabar se pasa a la mesa. Hoy es al revés: `vacio.js` ofrece «A los maestros» y `maestros.js` termina en «Volver a la mesa». Los enlaces `#jarra`, `#marco`, `#vacio` y `#maestros` siguen valiendo.
- [x] Limón: título, `description`, `og:`, `claude:search` e imagen de `portada/`.
- [x] Quedarse: el orden nuevo, en `cuadro/quedarse.js`. `recuerdo` va a una escena que pone el cuadro bajo las marcas (sale de `entonces`), y de ahí a `detalles` y `acercarse`. El minuto, las preguntas y el dibujo cuelgan del final.
- [x] Quedarse: lo guardado por quien ya vino se sigue leyendo igual (`marcas`, `notas`, `trazos`, `visto`).

### 2. La pared

- [ ] `pared.js` y la portada nueva, a partir de la maqueta: tres repartos (apaisado, tablet, móvil), la vela con dedo, ratón y flechas, y el tabulador de cuadro en cuadro.
- [ ] La puerta: en la primera visita, la vela se enciende junto a Blanco y el botón dice «Empezar por lo blanco». Si vuelves, se enciende junto a la última historia (`por-donde`) y el botón dice «Seguir con Trazo».
- [ ] Con el dedo, el primer toque arrima la vela y el segundo entra. El botón de abajo entra siempre.
- [ ] Movimiento reducido: el cuadro enseña su final, sin animarse. Quedarse enseña el cuadro sin paño y la pregunta espera dentro.
- [ ] Sin WebGL 2, los siete cuadros con su imagen, su nombre y su enlace.
- [ ] «Créditos» en la portada: Vermeer, Hokusai y Del Sarto, con lo retocado. El cielo de detrás del Fuji es nuestro.
- [ ] Quedarse acepta venir ya mirado desde la pared y empieza por «¿Qué has visto?». Quien entra por enlace directo tiene sus cinco segundos dentro, como hoy.
- [ ] Los enlaces viejos (`#recorrido`, `#zumo`, `#final`) llevan a la pared.
- [ ] `cuenta.js`: partes nuevas de la portada, con un aviso cuando se despierta cada cuadro.
- [ ] Probarla en un teléfono de verdad, y a ser posible modesto, antes de subirla a `main`. La sombra de siete marcos se calcula en cada punto: si va justa, se bajan los puntos, como ya hace Limón.

### 3. Lo tuyo se cuelga

- [ ] Clave nueva, `pared`, solo para lo que hoy no se guarda: la línea de Trazo, la jarra de Sin línea y el sitio del Fuji. Lo demás se lee de donde ya está.
- [ ] Se cuelga solo al hacerlo, sin botón de «Llevarlo a la portada». Desde la historia se puede descolgar.
- [ ] Al volver, la vela va a tu papel, que se está colgando.
- [ ] Los cinco ejercicios del bodegón salen del final de las páginas, y con ellos `bodegon.js` y las imágenes de las franjas (`img/ancha-*`, `img/alta-*`, `img/medio-limon.webp`). Antes de borrar cada una, comprobar que nadie más la usa.
- [ ] Quien ya dibujó no pierde nada: lo de `mi-bodegon` y `mi-limon` cuelga en la pared hasta que haya algo más nuevo de esa historia. Las claves no se borran.
- [ ] El final de cada historia: «Volver a la pared» y una sugerencia. Blanco sugiere Trazo; Trazo, Sin línea; Sin línea, Pensar a mano; Pensar a mano, Color; Color, el Fuji; el Fuji, Quedarse. Quedarse no sugiere nada: te manda a un museo.
- [ ] `camino.js` y `color/indice.js`: «Dónde estoy» enseña las siete, sin propinas. Limón y Quedarse llevan la misma barra; en Quedarse se esconde mientras miras.
- [ ] Se van las palabras «parada», «franja», «propina» y «recorrido» de las páginas, el README y `CLAUDE.md`.
- [ ] «Guardar tu pared», como imagen, cuando haya algo colgado.

### 4. Primero se prueba

Blanco es la puerta, y es la más larga: 33 pantallas. En seis secciones, lo que se toca llega entre 1,1 y 1,8 pantallas después, tras unas 100 palabras.

- [ ] Blanco: en el limón de la llama, el pincel suave, las horas, las doce pinceladas y la sábana, el lienzo va primero y el cuadro después. Los textos se vuelven a escribir: «Savoldo hizo lo mismo con una túnica». Un commit por sección.
- [ ] Zorn se queda en su orden, porque hace falta saber que son cuatro tubos, pero con una frase antes del ejercicio y el resto detrás.
- [ ] Trazo: en cada hoja, la prueba del material sube junto a la obra, delante del texto.
- [ ] Trazo: «Qué pasa cuando dibujas» se queda en «Miras de verdad» y «Recuerdas más». Las otras tres razones, con sus estudios, van plegadas.

### 5. Blanco, corto (solo si las estadísticas lo piden)

El criterio: si, cuatro semanas después de la fase 4, menos de la mitad de quienes llegan a `llama` llega a `ventana`.

- Se ven: llama, pregunta, limón, foco, ventana, el negro, la sábana, la pregunta otra vez y los ocho blancos. De 33 pantallas a unas 15.
- Se guardan, con el botón de Color (`.mas`): La Tour, Caravaggio, los lazos, el pincel suave, la nieve, las horas, Zorn y las doce pinceladas.
- Ojo: «Todos son blancos de los cuadros que has visto» deja de ser verdad, y los enlaces a una sección guardada tienen que abrirla.

### 6. Un solo sitio para lo común

- [ ] `base.css`: tipografías, botones, filas, foco y los cinco cortes de `CLAUDE.md`. Hoy hay 45 condiciones de pantalla distintas en ocho páginas. Cada una conserva sus colores en variables.
- [ ] Se pasa una página por commit, empezando por Sin línea, que es la más corta, y comparando capturas de antes y después. Va al final porque no lo nota nadie y es lo que más puede romper.

## Quién hace qué

La pared (fase 2) y el orden nuevo de Quedarse, Opus. Lo demás de las fases 0, 1, 3 y 4, Sonnet. `base.css`, Opus. Los cambios de palabras, Haiku.

## Cómo se sabe si funciona

`cuenta.js` ya manda casi todo. Se compara lo apuntado en la fase 0 con cuatro semanas después de la fase 2.

- De quienes ven la portada, cuántos entran en alguna historia.
- Si Blanco sigue siendo la primera. Si no lo es y la gente entra igual, la puerta sobra y no pasa nada.
- En Quedarse, cuántos llegan a ver sus marcas sobre el cuadro, y cuántos eligen el minuto.
- En la del Fuji, cuántos llegan a su propia mesa.

## Lo que no se hace

- Cuentas, medallas, porcentajes ni rachas. Los huecos de la pared no se señalan como pendientes.
- Cuadros cerrados con llave.
- Una paleta común.
- Un marco de trabajo o un paso de compilación.

## Por decidir

1. **¿Se retiran los ejercicios del bodegón?** Propongo que sí: sin las cinco franjas, dibujar el mismo limón al final de cada página no lleva a ningún sitio. Es lo más trabajado que se va.
2. **¿Cómo se llama la composición?** Propongo «¿Dónde pongo el Fuji?». Si prefieres el de hoy, el cuadro de la pared puede seguir siendo la ola.
