// =====================
//  COMPONENTS.JS — Header y Footer compartidos
// =====================


function renderLayout(tipo = 'private') {
  const headerEl = document.getElementById('app-header');
  const footerEl = document.getElementById('app-footer');

  if (headerEl) headerEl.innerHTML = tipo === 'public' ? _headerPublic() : _headerPrivate();
  if (footerEl) footerEl.innerHTML = _footer();

  // Marcar enlace activo
  _setActiveLink();
}

// ── Header páginas públicas (login / registro) ──────────────────────────────
function _headerPublic() {
  return `
    <div class="header-inner">
      <a class="brand" href="index.html">Mi Proyecto Web</a>
      <nav>
        <a href="index.html">Login</a>
        <a href="registro.html">Registro</a>
      </nav>
    </div>`;
}

// ── Header páginas privadas (requiere sesión) ────────────────────────────────
function _headerPrivate() {
  const sesion = getSesion();
  const nombre  = sesion ? sesion.nombre  : 'Invitado';
  const usuario = sesion ? sesion.usuario : '';
  const iniciales = nombre.split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2);

  return `
    <div class="header-inner">
      <a class="brand" href="inicio.html">Mi Proyecto Web</a>
      <nav>
        <a href="inicio.html">Inicio</a>
        <a href="perfil.html">Perfil</a>
        <a href="dashboard.html">Dashboard</a>
        <a href="batalla.html">Batalla Pokémon</a>
      </nav>
      <div class="user-badge">
        <div class="user-avatar" title="${nombre}">${iniciales}</div>
        <div class="user-info">
          <span class="user-name">${nombre}</span>
          <span class="user-handle">@${usuario}</span>
        </div>
        <button class="btn-logout" onclick="logout()" title="Cerrar sesión">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path fill-rule="evenodd" d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0v2z"/>
            <path fill-rule="evenodd" d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708l3-3z"/>
          </svg>
        </button>
      </div>
    </div>`;
}

// ── Footer ───────────────────────────────────────────────────────────────────
function _footer() {
  return `<p>© 2026 Mi Proyecto Web | Tec</p>`;
}

// ── Marca el enlace activo según la URL actual ───────────────────────────────
function _setActiveLink() {
  const actual = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('#app-header nav a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === actual) a.classList.add('active');
  });
}
