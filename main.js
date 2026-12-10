// 1. Variables y configuración del juego
const { init, GameLoop } = kontra;
const { canvas, context } = init("gameCanvas");

const btnIniciar = document.getElementById("btnIniciar");
const btnAyuda = document.getElementById("ayuda");
const btnReiniciar = document.getElementById("reset");
const btnDeshacer = document.getElementById("undo");
const logEventos = document.getElementById("logEventos");
const panel = document.querySelector("aside");

let jugadorImg, cajaImg, cajaMetaImg;
let partida = null;
let historial = [];
let ayuda = false;
let loop = null;
let tiempo = 0;

// Si mi profe me pide cambiar el límite, lo hago aquí.
const LIMITE_NIVEL_3 = 60;
const COLUMNAS = 11;
const TAMANO = 32;

// # pared, @ jugador, $ caja, . meta. Los espacios son piso libre.
// Para mover una caja de lugar, cambio el $ por un espacio y lo pongo donde quiero.
const niveles = [
  {
    nombre: "Recepción",
    mapa: [
      "###########",
      "#         #",
      "#  ##     #",
      "#   $   . #",
      "# @    ## #",
      "#  ##     #",
      "#         #",
      "###########"
    ]
  },
  {
    nombre: "Clasificación",
    mapa: [
      "###########",
      "#    #    #",
      "#  $   .  #",
      "#  #   #  #",
      "# @  $  . #",
      "#  $ #    #",
      "#  .   ## #",
      "###########"
    ]
  },
  {
    nombre: "Último envío",
    limite: LIMITE_NIVEL_3,
    mapa: [
      "###########",
      "# .  #  . #",
      "#  $   $  #",
      "#    #    #",
      "# #  @  # #",
      "#  $ # $  #",
      "# .     . #",
      "###########"
    ]
  }
];

// 2. Mensajes del juego
function registrarEvento(mensaje) {
  const hora = new Date().toLocaleTimeString();
  logEventos.value += "[" + hora + "] " + mensaje + "\n";
  logEventos.scrollTop = logEventos.scrollHeight;
}

function mostrarMensaje(titulo, texto, boton) {
  document.getElementById("titulo").textContent = titulo;
  document.getElementById("texto").textContent = texto;
  btnIniciar.textContent = boton;
  panel.hidden = false;
}

// 3. Carga de imágenes con promesas
function cargarImagen(ruta) {
  return new Promise((resolve, reject) => {
    const imagen = new Image();
    imagen.onload = () => resolve(imagen);
    imagen.onerror = () => reject(new Error("No se pudo cargar " + ruta));
    imagen.src = ruta;
  });
}

async function prepararRecursos() {
  try {
    // Espero las tres imágenes para que no empiece el juego sin el personaje.
    [jugadorImg, cajaImg, cajaMetaImg] = await Promise.all([
      cargarImagen("jugador.svg"),
      cargarImagen("caja.svg"),
      cargarImagen("cajaMeta.svg")
    ]);
    btnIniciar.disabled = false;
    registrarEvento("Gráficos listos.");
    mostrarMensaje("Bodega 13", "Empuja cada caja hasta un rombo turquesa.", "Iniciar juego");
    btnIniciar.focus();
  } catch (error) {
    registrarEvento(error.message);
    mostrarMensaje("Falta una imagen", error.message, "Volver a intentar");
    btnIniciar.disabled = false;
  }
}

// 4. Funciones auxiliares

// 4.1 Leo el mapa una vez. Después muevo las cajas sin borrar las metas.
function iniciar(n) {
  const plano = niveles[n].mapa.join("");
  const cajas = [];
  const metas = [];

  for (let i = 0; i < plano.length; i++) {
    if (plano[i] === "$") cajas.push(i);
    if (plano[i] === ".") metas.push(i);
  }

  return { n, plano, jugador: plano.indexOf("@"), cajas, metas, pasos: 0 };
}

function colocadas(datos) {
  let total = 0;
  for (const caja of datos.cajas) {
    if (datos.metas.includes(caja)) total++;
  }
  return total;
}

function estado(datos) {
  const limite = niveles[datos.n].limite;
  // Si acomodo la última caja justo en el paso 60, todavía gano.
  if (colocadas(datos) === datos.metas.length) return "ganado";
  if (limite !== undefined && datos.pasos >= limite) return "agotado";
  return "jugando";
}

// 4.2 Cada fila tiene 11 espacios. Para bajar una fila sumo 11 y para subir resto 11.
const direcciones = { U: -COLUMNAS, D: COLUMNAS, L: -1, R: 1 };

function mover(datos, direccion) {
  const cambio = direcciones[direccion];
  const destino = datos.jugador + cambio;

  // Si choco regreso la misma partida. Así no cuento el intento como paso.
  if (!cambio || estado(datos) !== "jugando" || datos.plano[destino] === "#") {
    return datos;
  }

  // Guardo una copia para poder deshacer sin perder la posición de antes.
  const cajas = datos.cajas.slice();
  const indice = cajas.indexOf(destino);

  // indexOf regresa -1 cuando no hay caja enfrente.
  if (indice !== -1) {
    const siguiente = destino + cambio;
    if (datos.plano[siguiente] === "#" || cajas.includes(siguiente)) {
      return datos;
    }
    cajas[indice] = siguiente;
  }

  // Con ...datos conservo el mapa y las metas. Solo actualizo lo que cambió.
  return { ...datos, jugador: destino, cajas, pasos: datos.pasos + 1 };
}

// 4.3 Dibujo el piso, las paredes y los rombos con rectángulos.
function rect(x, y, ancho, alto, color) {
  context.fillStyle = color;
  context.fillRect(x, y, ancho, alto);
}

function dibujarCasilla(i) {
  const columna = i % COLUMNAS;
  const borde = i < COLUMNAS || i >= partida.plano.length - COLUMNAS ||
                columna === 0 || columna === COLUMNAS - 1;

  if (partida.plano[i] === "#") {
    rect(0, 0, 32, 32, "#101926");
    rect(1, 1, 30, 26, "#29384a");
    rect(1, 1, 30, 21, "#50627a");
    rect(2, 2, 28, 2, "#71849a");
    rect(3, 5, 26, 15, "#42536a");
    for (const x of [4, 26]) {
      rect(x, 6, 2, 2, "#27374a");
      rect(x, 17, 2, 2, "#27374a");
    }

    // Las franjas amarillas me ayudan a distinguir los obstáculos.
    if (!borde || columna === 5) {
      rect(7, 9, 18, 7, "#1b2939");
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < 5; j++) {
          rect(10 + k * 5 - Math.floor(j / 2), 10 + j, 3, 1, "#eaa53e");
        }
      }
    }
    rect(3, 27, 26, 2, "#192535");
    return;
  }

  rect(0, 0, 32, 32, "#192331");
  rect(1, 1, 31, 31, i % 2 ? "#2c3949" : "#303e4f");
  rect(1, 1, 31, 1, "#39485a");
  for (let j = 0; j < 4; j++) {
    rect(3 + (i * 7 + j * 13) % 24, 4 + (i * 17 + j * 7) % 24, 3, 1, "#253242");
  }
  if (partida.plano[i - COLUMNAS] === "#") rect(1, 1, 31, 5, "#11192677");

  if (partida.metas.includes(i)) {
    rect(3, 3, 26, 26, "#164649");
    for (const x of [3, 22]) {
      for (const y of [3, 22]) {
        rect(x, y === 3 ? 3 : 27, 7, 2, "#62ffe0");
        rect(x === 3 ? 3 : 27, y, 2, 7, "#62ffe0");
      }
    }
    // El rombo cambia de tamaño cada medio segundo.
    const radio = Math.floor(tiempo * 2) % 2 + 4;
    for (let y = -radio; y <= radio; y++) {
      const mitad = radio - Math.abs(y);
      rect(16 - mitad, 16 + y, mitad * 2 + 1, 1, "#62ffe0");
    }
  }
}

function dibujarTablero() {
  for (let i = 0; i < partida.plano.length; i++) {
    const x = (i % COLUMNAS) * TAMANO;
    const y = Math.floor(i / COLUMNAS) * TAMANO;

    // Muevo el origen a esta casilla. Al terminar lo regreso para dibujar la otra.
    context.save();
    context.translate(x, y);
    dibujarCasilla(i);
    if (partida.cajas.includes(i)) {
      const imagen = partida.metas.includes(i) ? cajaMetaImg : cajaImg;
      context.drawImage(imagen, 0, 0);
    }
    if (partida.jugador === i) context.drawImage(jugadorImg, 0, 0);
    context.restore();
  }
}

// 4.4 Actualizo los datos del HTML solo cuando cambia algo en la partida.
function actualizarPantalla() {
  const nivel = niveles[partida.n];
  const resultado = estado(partida);
  const final = partida.n === niveles.length - 1;

  document.getElementById("nivel").textContent =
    "Nivel " + (partida.n + 1) + " / " + niveles.length;
  document.getElementById("nombre").textContent = nivel.nombre;
  document.getElementById("cajas").textContent =
    colocadas(partida) + " / " + partida.cajas.length;
  document.getElementById("pasos").textContent =
    partida.pasos + (nivel.limite ? " / " + nivel.limite : "");

  btnDeshacer.disabled = ayuda || historial.length === 0 || resultado !== "jugando";
  panel.hidden = true;

  if (ayuda) {
    let texto = "Usa las flechas o WASD. Empuja una caja a la vez hasta cada rombo. " +
      "No puedes jalar cajas. Z deshace y R reinicia.";
    if (nivel.limite) texto += " Tienes " + nivel.limite + " movimientos.";
    mostrarMensaje("Cómo jugar", texto, "Volver al juego");
  } else if (resultado === "agotado") {
    mostrarMensaje("Sin movimientos", "Intenta una ruta más corta.", "Reintentar");
  } else if (resultado === "ganado") {
    mostrarMensaje(
      final ? "¡Bodega en orden!" : "¡Nivel completado!",
      "Resolviste este nivel en " + partida.pasos + " movimientos.",
      final ? "Jugar de nuevo" : "Siguiente nivel"
    );
  }
}

// 5. Controles del jugador
function avanzar(direccion) {
  if (!partida || ayuda || estado(partida) !== "jugando") return;

  const nueva = mover(partida, direccion);
  if (nueva === partida) {
    registrarEvento("Por ahí no puedo pasar.");
    return;
  }

  if (colocadas(nueva) > colocadas(partida)) registrarEvento("Caja en la meta.");
  historial.push(partida);
  partida = nueva;
  actualizarPantalla();

  if (estado(partida) === "ganado") registrarEvento("Nivel completado.");
  if (estado(partida) === "agotado") registrarEvento("Se acabaron los movimientos.");
}

// La R de la derecha es una clave interna. La tecla r del teclado reinicia.
const teclas = {
  arrowup: "U",    w: "U",
  arrowdown: "D",  s: "D",
  arrowleft: "L",  a: "L",
  arrowright: "R", d: "R"
};

window.addEventListener("keydown", function (evento) {
  if (evento.ctrlKey || evento.altKey || evento.metaKey) return;
  const tecla = evento.key.toLowerCase();

  if (tecla === "enter" && !panel.hidden) {
    evento.preventDefault();
    if (!evento.repeat) btnIniciar.click();
    return;
  }
  if (!partida) return;

  // Si dejo la tecla apretada, solo quiero que avance una casilla.
  if (teclas[tecla]) {
    evento.preventDefault();
    if (!evento.repeat) avanzar(teclas[tecla]);
  } else if (tecla === "r") {
    btnReiniciar.click();
  } else if (tecla === "z") {
    btnDeshacer.click();
  } else if (tecla === "escape" && ayuda) {
    btnAyuda.click();
  }
});

// En el celular las flechas llaman a la misma función que el teclado.
for (const boton of document.querySelectorAll("[data-dir]")) {
  boton.addEventListener("click", () => avanzar(boton.dataset.dir));
}

btnDeshacer.addEventListener("click", function () {
  // pop saca la última partida que guardé antes de moverme.
  partida = historial.pop();
  registrarEvento("Deshice el último paso.");
  actualizarPantalla();
});

btnReiniciar.addEventListener("click", () => iniciarJuego(partida.n));
btnAyuda.addEventListener("click", function () {
  ayuda = !ayuda;
  actualizarPantalla();
});

// 6. Inicio del juego y ciclo de Kontra
function iniciarJuego(numero) {
  partida = iniciar(numero);
  historial = [];
  ayuda = false;
  btnReiniciar.disabled = false;
  btnAyuda.disabled = false;
  registrarEvento("Inicia el nivel " + (numero + 1) + ". " + niveles[numero].nombre);
  actualizarPantalla();

  // Solo creo el ciclo una vez. Si reinicio, me sirve el que ya estaba corriendo.
  if (loop) return;
  loop = GameLoop({
    fps: 30,
    update(dt) {
      // Aquí solo actualizo el tiempo de la animación. El jugador se mueve con teclas.
      tiempo += dt;
    },
    render() {
      dibujarTablero();
    }
  });
  loop.start();
}

// Aprovecho el mismo botón para iniciar, cerrar la ayuda o pasar de nivel.
btnIniciar.addEventListener("click", function () {
  if (!jugadorImg) {
    btnIniciar.disabled = true;
    prepararRecursos();
  } else if (!partida) {
    iniciarJuego(0);
  } else if (ayuda) {
    btnAyuda.click();
  } else if (estado(partida) === "agotado") {
    iniciarJuego(partida.n);
  } else {
    const siguiente = partida.n + 1;
    iniciarJuego(siguiente === niveles.length ? 0 : siguiente);
  }
});

prepararRecursos();
