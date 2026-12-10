# Bodega 13 · Programación Web I

[Jugar Bodega 13 en el navegador](https://yamirt2006.github.io/Bodega13/) · [Ver el repositorio](https://github.com/Yamirt2006/Bodega13)

Mi juego consiste en acomodar las cajas en los rombos turquesa. Puedo empujar una caja a la vez, pero no la puedo jalar. Si la dejo en una esquina y ya no la puedo sacar, presiono **Z** para deshacer el paso o **R** para reiniciar el nivel.

## Cómo lo corro en mi compu

Descomprimo la carpeta, abro `index.html` en Firefox y presiono **Iniciar juego**. También puedo abrir la terminal dentro de la carpeta y ejecutar lo siguiente.

```bash
python3 -m http.server 8000
```

Entro a http://localhost:8000 y para cerrar el servidor uso Ctrl+C. Puedo jugar sin internet porque tengo las imágenes y Kontra.js 10.0.2 en la carpeta.


## ¿Qué archivo abro si me piden un cambio?

| Si mi profe me pide… | Abro | Busco con Ctrl+F |
|---|---|---|
| Cambiar el título o un botón | index.html | BODEGA o btnIniciar |
| Cambiar el fondo de la página | style.css | body |
| Cambiar el límite del nivel 3 | main.js | LIMITE_NIVEL_3 |
| Mover una caja o agregar una pared | main.js | const niveles |
| Cambiar el color del rombo | main.js | #62ffe0 |
| Cambiar las teclas | main.js | const teclas |
| Cambiar el mensaje de victoria | main.js | ¡Bodega en orden! |
| Cambiar el color del casco | jugador.svg | #ffcf44 |
| Cambiar una caja normal o una ya acomodada | caja.svg o cajaMeta.svg | fill |

En la primera versión las reglas estaban en `motor.js` y el dibujo en `juego.js`. Ahora los dos están en `main.js`. La hoja de estilos se llama `style.css`. En `vendor` están la biblioteca y su licencia. Para cambiar las reglas no necesito editar la biblioteca.

## 1. Variables y configuración

Al principio de `main.js` preparo el canvas con Kontra y guardo los botones que voy a usar. El nombre `gameCanvas` tiene que coincidir con el id que puse en el HTML.

```js
const { init, GameLoop } = kontra;
const { canvas, context } = init("gameCanvas");
```

Uso `const` para referencias que no voy a reasignar y `let` para datos que cambian, como `partida`. En `historial` guardo cómo estaba el tablero antes de cada movimiento válido.

Cada mapa tiene 8 filas de 11 caracteres. El símbolo `#` es una pared, `@` es mi personaje, `$` es una caja y el punto es una meta. Los espacios indican por dónde puedo pasar. Debe quedar un solo personaje, tantas cajas como metas y todo el borde cerrado.

## 2. Mensajes para el juego

Con `registrarEvento()` agrego una línea con la hora al cuadro de abajo. Para verlo abro **Registro de eventos**. Por ejemplo, si intento pasar por una pared, aparece «Por ahí no puedo pasar» y no aumenta el contador.

Con `mostrarMensaje()` cambio el título, el texto y el botón que aparecen encima del tablero. Así aprovecho el mismo espacio para la ayuda y el final de cada nivel.

## 3. Carga de imágenes con promesas

Uso `cargarImagen()` para cada SVG. Una promesa me permite esperar el resultado de la carga. Si la imagen se abre, se ejecuta `resolve`. Si falla, se ejecuta `reject`.

En `prepararRecursos()` uso `await Promise.all(...)` para esperar las tres imágenes. Cuando están listas activo **Iniciar juego**. Si falta una, el mensaje indica qué archivo debo revisar. En Linux también importan las mayúsculas de `cajaMeta.svg`.

## 4. Funciones auxiliares

- `iniciar(n)` lee el mapa y guarda las posiciones iniciales. El nivel 1 está en el índice 0.
- `mover()` revisa qué tengo enfrente. Si es una caja, también revisa qué hay detrás de ella.
- `colocadas()` cuenta las cajas que están en una meta.
- `estado()` revisa primero si gané. Así puedo ganar justo en el último movimiento permitido.
- `dibujarCasilla()` pinta el piso, las paredes y las metas. `dibujarTablero()` agrega las imágenes del personaje y las cajas.
- `actualizarPantalla()` cambia los contadores y decide si hace falta mostrar algún mensaje.

### ¿Cómo explico un empujón?

En el nivel 1 empiezo en la posición 46. Como hay 11 columnas, al subir resto 11 y llego a 35. Avanzo una vez a la derecha y llego a 36. La caja está en 37. Si vuelvo a presionar derecha, el programa revisa la casilla 38.

```js
const siguiente = destino + cambio;
if (datos.plano[siguiente] === "#" || cajas.includes(siguiente)) {
  return datos;
}
cajas[indice] = siguiente;
```

Si hay una pared u otra caja, me quedo en el mismo lugar. Como la posición 38 está libre en este ejemplo, la caja se mueve a 38 y yo quedo en 37. Ese empujón cuenta como un solo paso.

## 5. Control del jugador

Uso flechas o WASD. El evento `keydown` detecta la tecla y `avanzar()` intenta el movimiento. Si dejo la tecla presionada, `evento.repeat` evita que se me vaya el personaje de largo. Los botones del celular también llaman a `avanzar()`.

Cuando me muevo guardo la partida anterior con `push()`. Al presionar Z la recupero con `pop()`. En `mover()` hago una copia de las cajas con `slice()` para que el empujón no cambie también la partida que quiero recuperar.

## 6. Inicio del juego

`iniciarJuego(numero)` prepara la partida y limpia el historial. La primera vez crea un `GameLoop`. Al reiniciar uso ese mismo ciclo para que no se acumulen varios.

- En `update(dt)` sumo el tiempo que pasó para animar el rombo.
- En `render()` dibujo el tablero.
- Con `loop.start()` arranco el ciclo.

Si mi profe me pregunta por qué el jugador no avanza 30 veces por segundo, es porque el movimiento depende del teclado o de los botones. El ciclo mantiene la animación aunque yo esté pensando qué hacer.

## Para practicar antes de la clase

**Ejercicio 1. Cambiar el límite.** En `main.js` cambio `const LIMITE_NIVEL_3 = 60;` por `const LIMITE_NIVEL_3 = 35;`. Guardo, recargo y llego al tercer nivel. El contador y la ayuda deben indicar 35. La ruta más corta usa 28, así que me sobran 7 pasos.

**Ejercicio 2. Mover la meta del primer nivel.** Busco esta fila del mapa de Recepción.

```js
"#   $   . #",
```

La cambio por esta otra, conservando las 11 posiciones.

```js
"#   $  .  #",
```

Ahora termino con una flecha arriba y cuatro a la derecha. Antes necesitaba cinco a la derecha. Si la caja cambia a verde en el paso 5, quedó bien.

**Ejercicio 3. Agregar otra tecla para subir.** En `const teclas` agrego `i: "U",` junto a `w: "U",`. Recargo, inicio y reviso que tanto I como W me dejen subir. Si quiero que los demás lo sepan, también cambio el texto de la ayuda.

Después de practicar regreso los valores originales y vuelvo a probar.

## Rutas para revisar que todo siga funcionando

Cada flecha es una pulsación. Los espacios solo ayudan a leer la ruta. Presiono Enter para pasar al siguiente nivel.

| Nivel | Cajas | Pasos mínimos | Ruta original |
|---|---:|---:|---|
| Recepción | 1 | 6 | ↑ →→→→→ |
| Clasificación | 3 | 17 | ↑↑ →→→→ ↓ ←← ↓ ← ↓ ↑ →→→→ |
| Último envío | 4 | 28 | ←← ↓ ↑↑↑ → ↑ ← ↓ →→→→ ↓ → ↑ ↓ ← ↓↓ ← ↓ → ←←←← |

Solo el nivel 3 tiene límite. Para comprobar la derrota con el límite original puedo alternar izquierda y derecha 30 veces desde el inicio de ese nivel. Al llegar a 60 pasos aparece **Reintentar**.
