# Bodega 13
 
[▶ Jugar en el navegador](https://yamirt2006.github.io/Bodega13/)

Programación Web I · Rompecabezas original de empujar cajas, tipo Sokoban

## Ejecutar en Linux Mint

1. Extrae el ZIP. Entra en la carpeta Bodega13, donde está index.html.
2. Haz clic derecho en un espacio vacío de la carpeta y elige «Abrir en una terminal».
3. Ejecuta el siguiente comando con Python 3 instalado.

```bash
python3 -m http.server 8000
```

4. Abre http://localhost:8000 en Firefox. Deja la terminal abierta mientras juegas. Para detener el servidor pulsa Ctrl+C.

Si el puerto está ocupado, cambia 8000 por 8001 tanto en la terminal como en el navegador. Si solo quieres acceso desde tu equipo, usa `python3 -m http.server 8000 --bind 127.0.0.1` y abre http://127.0.0.1:8000. También puedes abrir index.html directamente en Firefox. No hace falta internet, instalar paquetes de JavaScript ni compilar.

## Cómo jugar

Lleva todas las cajas a los rombos turquesa. Una caja colocada se vuelve verde y muestra una palomita. Puedes volver a empujarla. No puedes jalar cajas, atravesar paredes ni empujar dos cajas juntas. Los bloques con franjas amarillas también son paredes.

- Flechas o W, A, S, D mueven una casilla por pulsación. En pantallas pequeñas hay botones de dirección.
- Z deshace el último paso mientras el nivel sigue activo. R reinicia el nivel, incluso después de perder.
- «Cómo jugar» abre la ayuda y bloquea el movimiento. Esc la cierra.
- Enter activa la acción del panel abierto. Tras la victoria final puedes empezar otra partida.
- Cada desplazamiento válido suma uno, incluso si empujas una caja. Chocar no suma. Recargar la página borra la partida.

| Nivel | Cajas | Límite | Mínimo comprobado |
|---|---:|---:|---:|
| Recepción | 1 | Sin límite | 6 |
| Clasificación | 3 | Sin límite | 17 |
| Último envío | 4 | 60 | 28 |

El nivel 3 deja 32 movimientos de margen. Completar la última meta en el paso 60 cuenta como victoria. Una caja en una esquina sin meta puede quedar atrapada. El juego no detecta automáticamente esos bloqueos. Usa Z o R.

## Arquitectura y defensa oral

**index.html** organiza el encabezado, los contadores, el lienzo HTML5 Canvas y el panel de mensajes. Carga primero Kontra, luego las reglas y finalmente la interfaz. **estilos.css** adapta el tablero a la ventana y conserva los bordes del pixel art con image-rendering.

**motor.js** contiene las reglas y funciona independientemente del navegador. Cada mapa tiene 11 columnas y 8 filas. El símbolo # representa pared, el espacio representa piso, @ indica el inicio, $ una caja y el punto una meta. El perímetro cerrado impide salir del tablero.

- `iniciar(n)` lee el mapa y separa jugador, cajas y metas. La primera posición es 0. La casilla de columna x y fila y se calcula con y × 11 + x.
- `mover(s, tecla)` suma 1 o −1 en horizontal y 11 o −11 en vertical. Si encuentra una caja, revisa la casilla posterior. Si está libre mueve la caja y ocupa su posición anterior. Nunca mueve la caja que queda detrás del personaje.
- Un choque devuelve el mismo objeto. Un paso válido devuelve otro objeto con una copia de la lista de cajas. Así se puede guardar el estado anterior sin alterarlo.
- `colocadas(s)` cuenta coincidencias entre cajas y metas. `estado(s)` comprueba primero la victoria y después el límite, definido únicamente en el tercer mapa.

**juego.js** conecta las reglas con el usuario. `kontra.init()` prepara el contexto 2D. `kontra.GameLoop()` actualiza el tiempo de la animación y llama a `dibujar()`. Las metas pulsan aunque el personaje esté quieto. El movimiento depende de eventos de teclado o botones, por lo que la velocidad de la computadora no cambia el número de pasos.

- `baldosa()` dibuja suelo, paredes y metas. `caja()` cambia la madera por verde al coincidir con una meta. El personaje se construye con una matriz de colores. No se descargan imágenes.
- `avanzar()` intenta el movimiento y guarda el estado previo solo si tuvo éxito. Z recupera el último estado guardado. `cargar()` limpia el historial al cambiar o reiniciar el nivel.
- `mostrar()` sincroniza contadores y mensajes. La ayuda pausa los controles y la victoria o derrota bloquean nuevos pasos.

**Demostración en clase.** Abre la ayuda, ciérrala y pulsa dos veces izquierda. El contador se queda en 1 porque el segundo intento choca con el muro. Pulsa R, luego arriba y cinco veces derecha. Explica por qué la caja cambia de color y muestra la transición al nivel 2.

## Pruebas reproducibles

Con Node.js 18 o posterior, opcional y solo para pruebas, ejecuta `node pruebas.js` desde la carpeta del juego. Puede tardar varios segundos. La búsqueda en anchura visita posiciones por número creciente de pasos, considera equivalentes las permutaciones de cajas y descarta esquinas sin salida fuera de meta. Reproduce cada solución con el mismo motor y comprueba colisiones, victoria en el último paso y derrota por límite.

Las letras U, D, L y R del resultado indican arriba, abajo, izquierda y derecha. Son una notación de prueba. Para jugar usa las flechas.

```text
1   6   URRRRR
2  17   UURRRRDLLDLDURRRR
3  28   LLDUUURULDRRRRDRUDLDDLDRLLLL
```

## Biblioteca

Kontra.js 10.0.2 se incluye sin cambios en vendor/kontra.min.js junto con su licencia en vendor/LICENSE. El paquete de origen es https://registry.npmjs.org/kontra/-/kontra-10.0.2.tgz. El navegador usa exclusivamente la copia local.
