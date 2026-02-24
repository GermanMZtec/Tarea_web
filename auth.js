const AUTH_KEY    = "usuarios";
const SESSION_KEY = "sesionActiva";
const TOKEN_KEY   = "authToken";

// ── Utilidades de usuarios
function getUsuarios() {
  return JSON.parse(localStorage.getItem(AUTH_KEY) || "[]");
}

function saveUsuarios(usuarios) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(usuarios));
}

// ── Generación de token 
function generarToken(usuario) {
  const header  = { alg: "HS256-like", typ: "TOKEN" };
  const payload = {
    sub  : usuario.usuario,
    name : usuario.nombre,
    email: usuario.email,
    iat  : Date.now(),
    exp  : Date.now() + 2 * 60 * 60 * 1000
  };

  const b64Header  = btoa(JSON.stringify(header));
  const b64Payload = btoa(JSON.stringify(payload));

  const checksum = Array.from(b64Payload)
    .reduce((acc, c) => acc + c.charCodeAt(0), 0)
    .toString(16);

  return `${b64Header}.${b64Payload}.${checksum}`;
}


function validarToken() {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (!token) return null;

  try {
    const partes = token.split('.');
    if (partes.length !== 3) return null;

    const payload = JSON.parse(atob(partes[1]));

    if (Date.now() > payload.exp) {
      logout();
      return null;
    }

    const checksumEsperado = Array.from(partes[1])
      .reduce((acc, c) => acc + c.charCodeAt(0), 0)
      .toString(16);

    if (partes[2] !== checksumEsperado) return null;

    return payload;

  } catch (e) {
    return null;
  }
}

// ── Registro
function registrarUsuario({ nombre, email, usuario, contrasena }) {
  const usuarios = getUsuarios();

  if (usuarios.find(u => u.usuario === usuario)) {
    return { ok: false, mensaje: "El nombre de usuario ya está en uso." };
  }
  if (usuarios.find(u => u.email === email)) {
    return { ok: false, mensaje: "El email ya está registrado." };
  }

  const nuevo = { nombre, email, usuario, contrasena, creadoEn: new Date().toISOString() };
  usuarios.push(nuevo);
  saveUsuarios(usuarios);

  console.log("Usuario registrado:", nuevo);
  console.log("Usuarios en sistema:", JSON.parse(JSON.stringify(usuarios)));

  return { ok: true, mensaje: "¡Registro exitoso! Redirigiendo al login…" };
}

// ── Login ─────────────────────────────────────────────────────────────────────

function loginUsuario({ usuario, contrasena }) {
  const usuarios   = getUsuarios();
  const encontrado = usuarios.find(u => u.usuario === usuario && u.contrasena === contrasena);

  if (!encontrado) {
    return { ok: false, mensaje: "Usuario o contraseña incorrectos." };
  }

  const token      = generarToken(encontrado);
  const sesionData = { usuario: encontrado.usuario, nombre: encontrado.nombre, email: encontrado.email };

  sessionStorage.setItem(SESSION_KEY, JSON.stringify(sesionData));
  sessionStorage.setItem(TOKEN_KEY, token);

  console.log(" Token generado:", token);
  console.log(" Sesión iniciada:", sesionData);

  return { ok: true, usuario: encontrado, mensaje: "¡Bienvenido, " + encontrado.nombre + "!" };
}

// ── Sesión 

function getSesion() {
  return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
}

function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  window.location.href = "index.html";
}

function requireAuth() {
  const payload = validarToken();
  if (!payload) {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    window.location.href = "index.html";
  }
}
