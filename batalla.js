// batalla.js - Lógica del juego de batalla Pokémon

let pokemon1 = null;
let pokemon2 = null;
let turno = 1; // 1 para pokemon1, 2 para pokemon2
let vida1 = 100;
let vida2 = 100;
let contadorAtaqueEspecial1 = 0;
let contadorAtaqueEspecial2 = 0;
let contadorDefensaEspecial1 = 0;
let contadorDefensaEspecial2 = 0;
let logBatalla = [];

async function obtenerPokemon(nombre) {
  try {
    const respuesta = await fetch(`https://pokeapi.co/api/v2/pokemon/${nombre.toLowerCase()}`);
    if (!respuesta.ok) throw new Error('Pokémon no encontrado');
    const data = await respuesta.json();
    return {
      nombre: data.name,
      imagen: data.sprites.front_default,
      ataque: data.stats.find(s => s.stat.name === 'attack').base_stat,
      defensa: data.stats.find(s => s.stat.name === 'defense').base_stat,
      velocidad: data.stats.find(s => s.stat.name === 'speed').base_stat
    };
  } catch (error) {
    alert(`Error al obtener ${nombre}: ${error.message}`);
    return null;
  }
}

async function iniciarBatalla() {
  const nombre1 = document.getElementById('pokemon1').value.trim();
  const nombre2 = document.getElementById('pokemon2').value.trim();
  if (!nombre1 || !nombre2) {
    alert('Ingresa nombres de ambos Pokémon');
    return;
  }
  pokemon1 = await obtenerPokemon(nombre1);
  pokemon2 = await obtenerPokemon(nombre2);
  if (!pokemon1 || !pokemon2) return;

  document.getElementById('seleccion').style.display = 'none';
  document.getElementById('batalla').style.display = 'block';

  document.getElementById('img-pokemon1').src = pokemon1.imagen;
  document.getElementById('img-pokemon2').src = pokemon2.imagen;

  vida1 = 100;
  vida2 = 100;
  turno = 1;
  contadorAtaqueEspecial1 = 0;
  contadorAtaqueEspecial2 = 0;
  contadorDefensaEspecial1 = 0;
  contadorDefensaEspecial2 = 0;
  logBatalla = [];
  actualizarDisplay();

  // Iniciar batalla automática
  setTimeout(siguienteTurno, 1000);
}

function actualizarDisplay() {
  document.getElementById('vida-pokemon1').textContent = `Vida: ${vida1}%`;
  document.getElementById('vida-pokemon2').textContent = `Vida: ${vida2}%`;
  document.getElementById('log-batalla').innerHTML = logBatalla.map(log => `<p>${log}</p>`).join('');
}

function siguienteTurno() {
  if (vida1 <= 0 || vida2 <= 0) {
    mostrarGanador();
    return;
  }

  const atacante = turno === 1 ? pokemon1 : pokemon2;
  const defensor = turno === 1 ? pokemon2 : pokemon1;
  const vidaAtacante = turno === 1 ? vida1 : vida2;
  const vidaDefensor = turno === 1 ? vida2 : vida1;
  let contadorAtaqueEspecial = turno === 1 ? contadorAtaqueEspecial1 : contadorAtaqueEspecial2;
  let contadorDefensaEspecial = turno === 1 ? contadorDefensaEspecial1 : contadorDefensaEspecial2;

  // Elegir acción aleatoriamente
  let accion = Math.floor(Math.random() * 4); // 0: ataque normal, 1: ataque especial, 2: defensa normal, 3: defensa especial

  if (accion === 1 && contadorAtaqueEspecial < 3) accion = 0; // No puede usar ataque especial aún
  if (accion === 3 && contadorDefensaEspecial < 2) accion = 2; // No puede usar defensa especial aún

  let mensaje = `Turno de ${atacante.nombre}: `;

  let dano = 0;
  let fallo = Math.random() < 0.1; // 10% chance de fallo

  if (fallo) {
    mensaje += 'Falló el ataque/defensa.';
  } else {
    switch (accion) {
      case 0: // Ataque normal
        dano = Math.floor(atacante.ataque / 10) + Math.floor(Math.random() * 10);
        mensaje += `Usó ataque normal, hizo ${dano} de daño.`;
        break;
      case 1: // Ataque especial
        dano = Math.floor(atacante.ataque / 5) + Math.floor(Math.random() * 20);
        mensaje += `Usó ataque especial, hizo ${dano} de daño.`;
        if (turno === 1) contadorAtaqueEspecial1 = 0;
        else contadorAtaqueEspecial2 = 0;
        break;
      case 2: // Defensa normal
        dano = 0; // No daña, pero podría reducir daño futuro, pero para simplificar, solo log
        mensaje += 'Usó defensa normal.';
        break;
      case 3: // Defensa especial
        dano = 0;
        mensaje += 'Usó defensa especial.';
        if (turno === 1) contadorDefensaEspecial1 = 0;
        else contadorDefensaEspecial2 = 0;
        break;
    }
  }

  // Aplicar daño
  if (turno === 1) {
    vida2 -= dano;
    contadorAtaqueEspecial1++;
    contadorDefensaEspecial1++;
  } else {
    vida1 -= dano;
    contadorAtaqueEspecial2++;
    contadorDefensaEspecial2++;
  }

  // Vida no baja de 0
  if (vida1 < 0) vida1 = 0;
  if (vida2 < 0) vida2 = 0;

  mensaje += ` Vida del oponente: ${turno === 1 ? vida2 : vida1}%.`;

  logBatalla.push(mensaje);
  actualizarDisplay();

  turno = turno === 1 ? 2 : 1;

  setTimeout(siguienteTurno, 2000); // Próximo turno en 2 segundos
}

function mostrarGanador() {
  const ganador = vida1 > 0 ? pokemon1 : pokemon2;
  document.getElementById('img-ganador').src = ganador.imagen;
  document.getElementById('ganador').style.display = 'block';
}