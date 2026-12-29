# Plan de rediseño

Escrito el 29 de diciembre de 2026, después de recorrer las ocho páginas en móvil (390×844) y escritorio (1440×900) con navegador simulado. Las medidas en «pantallas» son del móvil. Lo que no se ha podido mirar: un teléfono de verdad y las estadísticas, que solo ve quien tiene la cuenta.

## La idea

**El bodegón es el hilo, y se cuenta desde la puerta.** Lo mejor que tiene el proyecto es que el cuadro de la portada acaba siendo de quien visita, franja a franja. Hoy se entera casi al final de la primera parada. El rediseño no cambia cómo se ve nada: cambia el orden en que se cuenta, para que las cinco paradas se noten partes de una misma cosa.

## Lo que ya está bien y no se toca

- El cuarto a oscuras, la llama y el título que se enciende.
- La paleta y el carácter de cada experiencia. Siguen siendo distintas a propósito.
- El tono, los créditos con sus dudas, no puntuar, no guardar nada fuera del aparato.
- HTML, CSS y JavaScript a mano, sin compilar.
- El silencio de Color, Limón y Quedarse.
- La base técnica: en las 16 combinaciones de página y pantalla, ni un error en consola ni desplazamiento horizontal. Al cargar, ningún botón mide menos de 44 px.

## Lo que falla

1. **La franja propia llega sin avisar y muy tarde.** El ejercicio del bodegón está en la pantalla 28 de 33 en Blanco, 18 de 21 en Trazo, 10 de 13 en Sin línea y 22 de 23 en Color. En Pensar a mano es el cuarto de cinco botones del final. Antes de llegar, ni la portada ni la entrada de ninguna parada lo cuentan.
2. **Blanco y Trazo explican antes de dejar probar.** La regla de la casa es al revés. En Color, lo que se toca está a 0,2-0,3 pantallas del principio de cada sección. En Trazo, la hoja de probar está a una pantalla. En Blanco, en seis secciones, a entre 1,1 y 1,8 pantallas y tras unas 100 palabras.
3. **La puerta de entrada es la parada más larga.** Blanco: 33 pantallas y 1.750 palabras, sin decirlo. Solo Pensar a mano dice cuánto dura.
4. **Cada parada tiene dos nombres.** En la portada, «Luz»; dentro y en «Dónde estoy», «¿De qué color es lo blanco?». Nada los une. Y en Color, «parada» es también cada uno de sus 33 ejercicios.
5. **«Dónde estoy» no dice qué llevas hecho.** No distingue la franja tuya de la nuestra ni enseña las propinas. Limón y Quedarse no lo tienen: solo se sale por la portada.
6. **«Tu limón» está en el sitio equivocado.** Se dibuja de memoria, y otro día otro, para verlos juntos. Eso solo cuenta algo si el primero es de antes del recorrido, y está ofrecido como propina para después.
7. **Cada parada se despide en otro orden.** Color dice «Hasta aquí, el recorrido» y después propone el bodegón. En Blanco, detrás de la vela vienen ocho blancos.
8. **Al completar las cinco franjas no pasa casi nada.** Cambia un título y sale «Guardar la imagen».
9. **«Qué pasa cuando dibujas», en Trazo, son cuatro pantallas sin nada que tocar.**
10. **Por dentro, los arreglos se pagan ocho veces.** 76 cortes de pantalla con 45 condiciones distintas, repartidos en ocho páginas y `volver.css`.

## El armazón nuevo

Las cinco paradas comparten el orden, no el aspecto:

| Momento | Qué hay |
|---|---|
| Entrada | Un gesto, y una línea: cuánto dura y qué franja te llevas |
| Pruebas | Primero se toca, luego se explica, luego la obra de quien lo hizo mejor |
| Tu franja | El bodegón, siempre lo primero del cierre |
| Fuera | Lo que se hace en papel o junto a una ventana |
| Seguir | «Seguir: …», «Dejarlo por hoy» y, más callado, compartir |

Vocabulario: **parada** es cada una de las cinco; **franja**, lo que te llevas; **prueba**, cada ejercicio de dentro; **propina**, las tres de fuera. El nombre corto va siempre delante del título: «Luz · ¿De qué color es lo blanco?».

## Fases

Cada fase se publica sola y deja la web entera. Un commit por punto.

### 0. Red

- [ ] `taller/revisa.mjs`: abre las ocho páginas en las siete medidas de `CLAUDE.md` y avisa de errores en consola, desplazamiento horizontal y botones de menos de 44 px. Sin dependencias en el repo: usa el Playwright que haya.
- [ ] Trazo: la tira de manos (`.manos`) se desplaza con teclado. Es el único fallo serio que da axe en las ocho páginas, recién cargadas.
- [ ] Trazo, Pensar a mano y Color: un `<main>`, que no tienen.
- [ ] Apuntar las estadísticas de hoy: por parada, cuánta gente llega a su primera parte y a `bodegon`, y cuánta prueba `bodegon`.

### 1. El hilo

- [ ] Portada: el panel de las franjas pasa a «Este bodegón lo acabas tú. Cinco paradas, cinco franjas. De momento son nuestras», y cuenta las que llevas (`suyas()`, en `index.html`).
- [ ] Las cinco: una línea en la entrada con lo que dura y la franja que te llevas. En Blanco: «Al final dejas la vela donde quieras, y esa franja es tuya». El tiempo se mide con gente, no a ojo.
- [ ] «Dónde estoy» es el mapa: cada parada con su trozo de bodegón (el suyo si lo ha hecho), nombre corto, título y «tuya». Al pie, las propinas. Va en `camino.js` y en `color/indice.js`.
- [ ] Limón y Quedarse llevan la misma barra. En Quedarse se esconde durante el minuto de mirar. En `camino.js`, como propinas: no cuentan como última parada en `por-donde`.
- [ ] El mismo cierre en las cinco: franja, fuera, seguir. En Blanco, los ocho blancos van antes de la vela, pegados a la pregunta que contestan. En Color, el bodegón sale de `#tapiz`, conserva su `id` y va antes de «Hasta aquí». En Pensar a mano es el botón principal del final.
- [ ] Color: «paradas» pasa a «pruebas» en el recorrido corto, los botones y el tapiz.
- [ ] Compartir deja de ocupar todo el ancho: hoy pesa más que «Seguir».

### 2. El antes y el después

- [ ] Portada: «Antes de empezar, dibuja un limón de memoria», junto al panel de las franjas y siempre opcional. Se quita de las propinas, que quedan en dos. La clave `mi-limon` no cambia, y quien ya tenga uno lo conserva. Hay que cambiar también «tres propinas» en README, Color y portada.
- [ ] Sin línea ya usa ese limón como silueta. Con el cambio, más gente se encontrará con el suyo.
- [ ] El estreno: al traer la quinta franja, la portada se apaga, la llama recorre el bodegón entero y se queda encendido. Debajo, «Guardar la imagen», «Dibuja otra vez un limón» y «Ahora pon un limón junto a una ventana». Las tres cosas existen; hoy están separadas. Con movimiento reducido, sin recorrido.

### 3. Primero se prueba

- [ ] Blanco: en el limón de la llama, el pincel suave, las horas, las doce pinceladas y la sábana, el lienzo va primero y el cuadro después. Los textos se vuelven a escribir: «Savoldo hizo lo mismo con una túnica». Es lo que ya hace Pensar a mano, donde los maestros salen siempre después del intento. Un commit por sección.
- [ ] Zorn se queda en su orden, porque hace falta saber que son cuatro tubos, pero con una frase antes del ejercicio y el resto detrás.
- [ ] Trazo: en cada hoja, la prueba del material sube junto a la obra, delante del texto.
- [ ] Trazo: «Qué pasa cuando dibujas» se queda en «Miras de verdad» y «Recuerdas más». Las otras tres razones, con sus estudios, van plegadas.
- [ ] La Magdalena de La Tour sale en Blanco y en Sin línea; el *Paseo* de Sorolla, en Blanco y en Color. Quien viene de Blanco lee una frase que lo aprovecha: «Ya la conoces. Aquella vez mirabas la luz».

### 4. Blanco, corto (solo si las estadísticas lo piden)

El README ya lo dice: solo si cae. El criterio que propongo: si, pasadas cuatro semanas de la fase 3, menos de la mitad de quienes llegan a `llama` llega a `ventana`.

- Se ven: llama, pregunta, limón, foco, ventana, el negro, la sábana, la pregunta otra vez, ocho blancos y la vela. De 33 pantallas a unas 16.
- Se guardan, con el botón de Color (`.mas`): La Tour, Caravaggio, los lazos, el pincel suave, la nieve, las horas, Zorn y las doce pinceladas.
- Ojo: «Todos son blancos de los cuadros que has visto» deja de ser verdad, las tres frases de paso se guardan con lo suyo y los enlaces a una sección guardada tienen que abrirla.

### 5. Un solo sitio para lo común

- [ ] `base.css`: tipografías, botones, filas, foco y los cinco cortes de `CLAUDE.md`. Cada página conserva sus colores en variables.
- [ ] Se pasa una página por commit, empezando por Sin línea, que es la más corta, y comparando capturas de antes y después. Va al final a propósito: no lo nota nadie y es lo que más puede romper.
- [ ] Sin WebGL, Limón enseña las nueve fotos de `img/mesa/` en vez de una pantalla negra con un aviso.

## Quién hace qué

Fases 0, 1 y 3, Sonnet. El estreno de la fase 2, el recorrido de la 4 y `base.css`, Opus. Los cambios de palabras, Haiku.

## Cómo se sabe si funciona

Sin avisos nuevos: `cuenta.js` ya manda lo necesario. Se compara lo apuntado en la fase 0 con cuatro semanas después de la fase 1.

- De quienes llegan a la primera parte de cada parada, cuántos prueban su `bodegon`.
- De quienes acaban una parada, cuántos entran en la siguiente.
- En Blanco, en qué parte se va la gente, antes y después de la fase 3.

## Lo que no se hace

- Cuentas, medallas, porcentajes ni rachas.
- Una paleta común o un menú fijo.
- Juntar experiencias o quitar obras.
- Un marco de trabajo o un paso de compilación.

## Por decidir

1. **¿«Tu limón» pasa a ser lo primero?** Propongo que sí, opcional. A cambio, la portada pide algo antes de dar nada; por eso va después de la llama y de las franjas, no antes.
2. **¿Blanco corto espera a los datos?** Propongo que sí: la fase 3 puede arreglar buena parte sin esconder nada.
