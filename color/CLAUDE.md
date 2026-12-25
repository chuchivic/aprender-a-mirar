# color/ · El color inocente

Por qué un color cambia según su vecino. Empieza con una hebra gris de lana, pasa por el telar y acaba en óleo y papeles de color. No tiene README.

## Dónde está cada parte

Los textos y los estilos están en `index.html`. Los archivos cargan en este orden: `pintura`, `comun`, `caso`, `gramatica`, `color`, `estudio`, `paleta`, `imitar`, `cuadros`, `turno`, `entradas`, `hilo`, `indice`.

| Parte | Archivo | Secciones |
|---|---|---|
| Inicio | `color.js` | las dos telas |
| El caso | `caso.js` | `caso`, `encajes`, `vecinos`, `fantasma`, `ley` |
| La gramática | `gramatica.js` | `tono`, `ovillo`, `tres`, `tabla`, `cafe`, `escaparate`, `granada` |
| El óleo | `color.js` | `juntos`, `mezclados`, `pizca` |
| | `paleta.js` | `paleta` |
| | `imitar.js` | `imitar` |
| | `estudio.js` | `acordes`, `roto`, `veladuras`, `halo`, `sombra` |
| Los cuadros | `cuadros.js` | `sorolla`, `delacroix`, `vangogh`, `seurat` |
| Tu turno | `turno.js` | `mentir`, `igualar`, `transparencia`, `frontera`, `escalera`, `salvar`, `tapiz` |

`entradas.js` pinta el título grande de cada parte (en el óleo lo hace `color.js`). `hilo.js` dibuja la hebra que baja por el margen. `indice.js` es la barra de arriba: si añades o quitas una sección, cámbiala también en su lista `P` y en `PARTES` de `../cuenta.js`, y dale su banda del tapiz en `COL` (`turno.js`).

## Piezas

- `Taller` (`comun.js`): lana, telas y papeles. `alVer(elemento, f)` prepara cada sección al acercarse; `hebra` y `tejido` dibujan lana; `ENTRA` dice por dónde entra y sale la hebra en cada parte; `NEUTRO` y `GRIS` son el gris de la página, sacado de una mezcla.
- `Estudio` (`color.js`): óleo. `lienzo` crea una superficie, `trazo` da una pincelada, `zona` limita dónde se pinta y `mano` atiende al dedo, al ratón y al lápiz.
- Aquí no hay `Mano` ni sonido ni accidentes: son de Blanco.
- `localStorage`, con `Taller.recuerda` y `Taller.apunta`: `color-hilos` (lo que se ha tocado, para el tapiz final), `color-inocente-ley` y `color-donde` (la última sección en la que alguien se paró; al llegar al tapiz se borra). Las dos primeras estaban en `sessionStorage` y aún se leen de ahí. Lo pintado en «Salva este cuadro» no se guarda.

## Ojo

- `pintura.js` es una copia exacta de la de Blanco. Cambia las dos.
- El color de partida no cambia nunca en los ejercicios de vecinos: solo lo de alrededor. Es la gracia; no «corrijas» el gris.
- `imitar` es el ejercicio de Zorn de Blanco (`#z-busca`) con otros tubos, sin negro, y otros cuadros. El código es aparte: aquí no hay `Mano`. Si añades un cuadro, el anillo tiene que empezar en un color que salga (`busca().d` por debajo de 9).
- La hebra se recalcula con las cajas `.cuadro` de cada sección. Si mueves un cuadro, mira que no pase por encima de un texto.
- `#juntos` ocupa todo el ancho, así que lleva márgenes por los que se puede bajar la página con el dedo.
- En tablet tumbada van a dos columnas `delacroix`, `vangogh`, `seurat`, `acordes`, `salvar`.
