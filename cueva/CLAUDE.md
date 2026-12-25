# cueva/ · Una pared a oscuras (prueba)

Es una prueba de una experiencia mayor, «Alguien estuvo aquí»: una cueva en siete pasos que acaba con otra persona encontrando tu mano en la pared. Aquí solo está el tercer paso, el bulto. Sirve para saber si alguien, al bajar la luz, ve el animal sin que se lo digan. Por eso ni el título ni los avisos nombran el bisonte hasta «Ver un ejemplo».

No sale en la portada, lleva `noindex` y no tiene `cuenta.js` ni `camino.js`. No guarda nada.

## Dónde está cada cosa

- `taller/pared.mjs`: esculpe el relieve, lo pinta y deja `roca/`. `node taller/pared.mjs ancha` y `alta` (necesita ImageMagick). La silueta del bisonte está en `CUERPO`, `CABEZA` y `PATAS`.
- `roca/`: `altura` (dos bytes por punto), `trazo` (cuánto hay hasta el centro de la pincelada), `color` y `oleo` (el grosor de la pintura). `ancha` es para pantallas apaisadas y `alta` para el móvil de pie.
- `cueva.js`: `LUZ` calcula la luz y las sombras; `FIN` pone el color, el carbón y la antorcha. `Pared` es el lienzo. Después van la antorcha, el carbón, los botones, la mano y `Eco` (el sonido).

## Ojo

- `bis` (dónde cae el bisonte) está repetido en `cueva.js` y en el taller: cámbialos a la vez.
- El bisonte está solo en la altura, nunca en el color. Si se nota de frente, el borde sube demasiado deprisa (`blando`, en `hincha`).
- `lado()` dice cuánto se aparta la luz del bulto, de 0 a 1. De él salen lo lejos que está la antorcha y `saca`, que aplana el relieve de frente y lo exagera de lado. No es física: es una trampa para que la roca parezca lisa.
- El carbón se guarda en puntos de la pared y se pasa de una pared a otra al girar el móvil.
- Con el carbón en la mano, la antorcha sigue donde la dejaste. Si la tocas, la mueves.
- Para mirar por dentro: `pruebaC.ir(.1, .8)` lleva la luz a un sitio de la pantalla.
