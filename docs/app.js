(() => {
  'use strict';
  const KEY = 'secyt-portal-demo-v1';
  const SESSION_KEY = 'secyt-portal-demo-session-v2';
  const accounts = {
    secyt: {
      name: 'Personal de SeCyT',
      role: 'Personal SeCyT',
      email: 'secyt@demo.utn.edu.ar',
      initials: 'SC',
      summary: 'Controlar PID y grupos, registrar resoluciones y gestionar altas y bajas.',
      icon: 'clipboard'
    },
    investigador: {
      name: 'Investigador/a',
      role: 'Investigador',
      email: 'investigador@demo.utn.edu.ar',
      initials: 'IN',
      summary: 'Gestionar perfil/CVar y consultar sus participaciones.',
      icon: 'book'
    },
    director: {
      name: 'Director/a de grupo',
      role: 'Director',
      email: 'director@demo.utn.edu.ar',
      initials: 'DG',
      summary: 'Formular PID y grupos; gestionar integrantes mediante solicitudes.',
      icon: 'users'
    }
  };
  let auth = null, selectedRole = 'director';
  try {
    const a = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
    if (a && accounts[a.key]) auth = { key: a.key, ...accounts[a.key] }
  } catch {
  }
  const roleIs = (...keys) => !!auth && keys.includes(auth.key);
  const canCreateGroup = () => roleIs('director');
  const canCreateProject = () => roleIs('director');
  const canAddExpense = () => roleIs('director');
  const canReviewGroup = () => roleIs('secyt');
  function allowedPages() {
    return auth?.key === 'secyt' ? ['inicio', 'grupos', 'proyectos', 'solicitudes', 'gestiones-grupos', 'convocatorias', 'investigadores', 'rendiciones', 'consultas', 'reportes', 'ayuda'] : auth?.key === 'director' ? ['inicio', 'grupos', 'wizard', 'proyectos', 'solicitudes', 'gestiones-grupos', 'rendiciones', 'consultas', 'ayuda'] : ['inicio', 'grupos', 'proyectos', 'perfil', 'participaciones', 'consultas', 'ayuda']
  }
  function visibleGroups() {
    return db.groups.filter(g => auth?.key === 'secyt' ? g.status !== 'Borrador' : auth?.key === 'investigador' ? g.status === 'Aprobada' : (g.ownerEmail === auth.email))
  }
  function loginScreen() {
    return `<div class="login-shell"><header class="login-bar"><img src="assets/utn.png" alt="UTN"><span class="login-divider"></span><img src="assets/secyt.png" alt="SeCyT San Francisco"><span class="login-top-note">PORTAL ACADÉMICO · 2026</span></header><div class="login-layout"><section class="login-hero"><span class="login-eyebrow">UTN · FACULTAD REGIONAL SAN FRANCISCO</span><h1>Investigación que se organiza, conocimiento que avanza.</h1><p>Un espacio de demostración para la gestión de grupos y proyectos de investigación y desarrollo.</p><div class="login-highlights"><div>${ico('users', 21)}<span>Propuestas de grupos</span></div><div>${ico('layers', 21)}<span>Proyectos de I+D</span></div><div>${ico('clipboard', 21)}<span>Seguimiento de solicitudes</span></div></div><div class="login-hero-footer">PROTOTIPO DE ANÁLISIS DE SISTEMAS · NO OFICIAL</div></section><section class="login-main"><div class="login-headline"><span class="login-mini">ACCESO AL PORTAL</span><h2>Iniciar sesión</h2><p>Elegí el perfil con el que querés ingresar. Cada uno tiene funcionalidades diferentes.</p></div><div class="login-role-grid">${Object.entries(accounts).map(([key, a]) => `<button type="button" class="login-role ${selectedRole === key ? 'selected' : ''}" data-action="select-role" data-role="${key}" aria-pressed="${selectedRole === key}"><span class="login-role-icon">${ico(a.icon, 23)}</span><strong>${esc(a.role)}</strong><small>${esc(a.summary)}</small>${selectedRole === key ? `<span class="login-selected">${ico('check', 13)} Seleccionado</span>` : ''}</button>`).join('')}</div><form id="login-form" class="login-form"><div class="field"><label for="login-email">Correo de demostración</label><input type="email" id="login-email" name="email" autocomplete="username" required value="${esc(accounts[selectedRole].email)}"></div><div class="field"><label for="login-password">Contraseña de demostración</label><div class="login-pass-row"><input type="password" id="login-password" name="password" autocomplete="current-password" required placeholder="Ingresá la clave de prueba"><button type="button" data-action="toggle-pass" aria-label="Mostrar u ocultar contraseña">${ico('eye')}</button></div></div><div class="login-demo-hint"><div>${ico('info', 17)} <span>Acceso de prueba: <strong>${esc(accounts[selectedRole].email)}</strong><br>Contraseña: <strong>Demo2026</strong></span></div><button type="button" data-action="fill-login">Completar</button></div><div id="login-error" role="alert" class="login-error" hidden></div><button class="btn orange login-submit" type="submit">Ingresar como ${esc(accounts[selectedRole].role)} ${ico('arrow')}</button></form><div class="login-disclaimer">Acceso simulado sin autenticación real. No ingreses contraseñas personales ni datos confidenciales. Los registros de prueba quedan únicamente en este navegador.</div></section></div></div>`
  }
  function login(f) {
    const a = accounts[selectedRole];
    const email = String(f.elements.namedItem('email').value || '').trim().toLowerCase();
    const password = f.elements.namedItem('password').value;
    const e = document.getElementById('login-error');
    if (email !== a.email || password !== 'Demo2026') {
      e.textContent = 'Las credenciales no coinciden con el perfil seleccionado. Utilizá los datos de demostración.';
      e.hidden = false;
      return
    }
    auth = { key: selectedRole, ...a };
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ key: auth.key }))
    } catch {
    }
    page = 'inicio';
    activeGroup = null;
    render();
    notify('Sesión de demostración iniciada: ' + a.role)
  }
  function logout() {
    auth = null;
    try {
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
    }
    activeGroup = null;
    page = 'inicio';
    closeModal();
    render()
  }

  const steps = ['Datos generales', 'Director e integrantes', 'Documentación', 'Confirmación'];
  const roles = ['Investigador/a', 'Becario/a', 'Graduado/a', 'Personal de apoyo'];
  const areas = ['Ingeniería y Tecnología', 'Ciencias Exactas', 'Ciencias Sociales', 'Energía y Ambiente', 'Tecnología Industrial', 'Otra'];
  const documentTypes = [
    { key: 'solicitud', label: 'Nota de solicitud', desc: 'Solicitud de conformación del grupo de investigación.' },
    { key: 'plan', label: 'Plan de trabajo', desc: 'Objetivos, actividades y resultados esperados.' },
    { key: 'cvdir', label: 'Antecedentes del director', desc: 'CV o información curricular de la dirección propuesta.' },
    { key: 'cvintegrantes', label: 'Antecedentes de integrantes', desc: 'Información curricular de las personas propuestas.' },
    { key: 'otros', label: 'Otros documentos', desc: 'Avales u otra documentación complementaria.' }
  ];
  const symbols = {
    home: '<path d="M3 10.2 12 3l9 7.2V21h-7v-7h-4v7H3z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 17l9 5 9-5"/>',
    receipt: '<path d="M4 2h16v20l-4-2-4 2-4-2-4 2zM8 8h8M8 12h8M8 16h5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    chart: '<path d="M4 20V11h4v9zM10 20V4h4v16zM16 20v-7h4v7z"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.2 9a3 3 0 0 1 5.6 1.4c0 2.1-2.8 2.8-2.8 4M12 18h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
    edit: '<path d="m4 20 4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11L4 20Z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
    file: '<path d="M5 2h9l5 5v15H5zM14 2v5h5M8 12h8M8 16h8"/>',
    upload: '<path d="M12 16V3m-5 5 5-5 5 5M3 16v5h18v-5"/>',
    download: '<path d="M12 3v13m-5-5 5 5 5-5M3 17v4h18v-4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 10h18"/>',
    bolt: '<path d="m13 2-9 11h7l-1 9 10-12h-7z"/>',
    lock: '<rect x="5" y="10" width="14" height="12" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    eye: '<path d="M2 12c2.5-5 5.8-7 10-7s7.5 2 10 7c-2.5 5-5.8 7-10 7S4.5 17 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    save: '<path d="M4 3h13l3 3v15H4zM7 3v7h9V3M7 21v-8h10v8"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    book: '<path d="M4 5h7a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H4zM20 5h-3a3 3 0 0 0-3 3v13a3 3 0 0 1 3-3h3z"/>',
    alert: '<path d="M12 3 2 21h20zM12 9v5M12 18h.01"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    clipboard: '<rect x="5" y="5" width="14" height="17" rx="2"/><path d="M9 5V3h6v2M9 12h6M9 16h6"/>',
    filter: '<path d="M4 7h16M7 12h10M10 17h4"/>',
    close: '<path d="m5 5 14 14M19 5 5 19"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7h.01"/>',
    external: '<path d="M14 4h6v6M10 14 20 4M20 13v7H4V4h7"/>'
  };
  function ico(name, size = 18) {
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${symbols[name] || symbols.file}</svg>`
  }
  function esc(v = '') {
    return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  }
  function today() {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
  }
  function now() {
    return new Date().toISOString()
  }
  function dateStr(t) {
    if (!t) return '—';
    try {
      const d = /^\d{4}-\d{2}-\d{2}$/.test(t) ? new Date(t + 'T12:00:00') : new Date(t);
      return d.toLocaleDateString('es-AR')
    } catch {
      return t
    }
  }
  function money(n) {
    return Number(n || 0).toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 2 })
  }
  function id() {
    return 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8)
  }
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d && Array.isArray(d.groups) && Array.isArray(d.projects) && Array.isArray(d.renditions)) return d
    } catch {
    }
    return { groups: [], projects: [], renditions: [] }
  }
  let db = load();
  let page = 'inicio', activeGroup = null, step = 1, listFilter = 'Todos', searchTerm = '', projectFilter = 'Todos', queryTerm = '';
  let toastTimer = null;
  let storageWarningShown = false;
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(db))
    } catch {
      if (!storageWarningShown) {
        storageWarningShown = true;
        notify('Este navegador limita el almacenamiento local. Los cambios se conservan mientras la página siga abierta.')
      }
    }
  }
  function notify(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), 3400)
  }
  function group() {
    return visibleGroups().find(x => x.id === activeGroup)
  }
  function makeGroup() {
    return {
      id: id(),
      code: '',
      status: 'Borrador',
      ownerEmail: auth?.email || '',
      ownerRole: auth?.key || 'director',
      step: 1,
      created: now(),
      updated: now(),
      general: { nombre: '', acronimo: '', area: '', linea: '', disciplina: '', resumen: '', objetivo: '', fundamentacion: '', palabras: '', facultad: 'San Francisco', fecha: today(), correo: '', telefono: '' },
      director: { nombre: '', legajo: '', email: '', departamento: '', telefono: '', dedicacion: '' },
      members: [],
      docs: {},
      docNotes: '',
      accepted: false
    }
  }
  function demoValues(g) {
    Object.assign(g.general, {
      nombre: 'Grupo de Sistemas Aplicados y Tecnología',
      acronimo: 'GSAT',
      area: 'Ingeniería y Tecnología',
      linea: 'Sistemas y procesamiento de datos',
      disciplina: 'Sistemas de Información',
      resumen: 'Investigación aplicada en soluciones de software y gestión de datos.',
      objetivo: 'Desarrollar herramientas informáticas que permitan mejorar procesos y facilitar la investigación aplicada.',
      fundamentacion: 'El grupo propone investigar soluciones informáticas aplicadas a necesidades de instituciones y organizaciones, integrando formación, investigación y transferencia tecnológica.',
      palabras: 'software, bases de datos, investigación',
      facultad: 'San Francisco',
      fecha: today(),
      correo: 'grupo.ejemplo@sanfrancisco.utn.edu.ar',
      telefono: 'Interno de ejemplo'
    });
    Object.assign(g.director, { nombre: 'Ana Pérez', legajo: 'L-1024', email: 'ana.perez@ejemplo.edu.ar', departamento: 'Sistemas de Información', telefono: '03564-000000', dedicacion: 'Parcial' });
    g.members = [
      { id: id(), nombre: 'Lucía Fernández', legajo: 'L-1097', rol: 'Investigador/a', departamento: 'Sistemas de Información', email: 'lucia.fernandez@ejemplo.edu.ar' },
      { id: id(), nombre: 'Julián Torres', legajo: '39000111', rol: 'Becario/a', departamento: 'Sistemas de Información', email: 'julian.torres@ejemplo.edu.ar' }
    ];
    g.docs = {
      solicitud: { name: 'Solicitud_ejemplo.pdf', size: 482000, demo: true },
      plan: { name: 'Plan_trabajo_ejemplo.pdf', size: 1275000, demo: true },
      cvdir: { name: 'CV_director_ejemplo.pdf', size: 358000, demo: true }
    };
    g.updated = now()
  }
  const menu = [
    ['inicio', 'home', 'Mi inicio'],
    ['grupos', 'users', 'Grupos de I+D'],
    ['proyectos', 'layers', 'Proyectos I+D'],
    ['solicitudes', 'clipboard', 'Altas y bajas PID'],
    ['gestiones-grupos', 'users', 'Gestiones de grupos'],
    ['convocatorias', 'file', 'Convocatorias'],
    ['investigadores', 'book', 'Investigadores'],
    ['perfil', 'book', 'Mi perfil académico'],
    ['participaciones', 'users', 'Mis participaciones'],
    ['rendiciones', 'receipt', 'Rendiciones'],
    ['consultas', 'search', 'Consultas'],
    ['reportes', 'chart', 'Reportes'],
    ['ayuda', 'help', 'Acerca del prototipo']
  ];
  function shell() {
    return `<div class="app"><header class="top"><div class="brandrow"><button class="icon-btn menu-button" data-action="menu" aria-label="Abrir menú">${ico('menu')}</button><img class="utn" src="assets/utn.png" alt="UTN"><span class="top-divider"></span><img class="secyt" src="assets/secyt.png" alt="SeCyT Facultad Regional San Francisco"></div><div class="topright"><span class="mark-demo">PROTOTIPO ACADÉMICO</span><button class="icon-btn" data-nav="ayuda" title="Ayuda" aria-label="Ayuda">${ico('help', 19)}</button><span class="divider"></span><span class="avatar">${esc(auth.initials)}</span><span class="identity"><strong>${esc(auth.name)}</strong><small>${esc(auth.role)} · Demostración</small></span><button type="button" class="btn mini logout-btn" data-action="logout" title="Cerrar sesión">${ico('lock', 13)} Salir</button></div></header><div class="appgrid"><aside class="sidebar"><div class="side-cap">Espacio de gestión</div>${menu.filter(([key]) => allowedPages().includes(key)).map(([key, icon, label]) => `<button class="nav ${page === key || (page === 'wizard' && key === 'grupos') ? 'active' : ''}" data-nav="${key}">${ico(icon)}<span>${label}</span>${key === 'grupos' && db.groups.length ? `<small>${db.groups.length}</small>` : ''}</button>`).join('')}<div class="side-bottom"><strong>SeCyT · UTN San Francisco</strong><p>Demostración académica. No representa un sistema oficial ni envía información a SeCyT.</p><button data-nav="ayuda">${ico('info', 13)} &nbsp; Alcance y uso del portal</button></div></aside><main class="page"><div id="view"></div><footer class="footer"><span>Portal SeCyT · Prototipo de Análisis de Sistemas 2026</span><span>Uso académico · Datos almacenados únicamente en este navegador</span></footer></main></div></div>`
  }
  function crumb(...parts) {
    return `<div class="crumb"><a href="#" data-nav="inicio">Inicio</a>${parts.map(p => `<span>›</span><span>${esc(p)}</span>`).join('')}</div>`
  }
  function head(title, subtitle, actions = '', eyebrow = 'PORTAL DE INVESTIGACIÓN') {
    return `<div class="head"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${subtitle}</p></div>${actions ? `<div class="head-actions">${actions}</div>` : ''}</div>`
  }
  function statusTag(s) {
    let typ = ['Presentada', 'Finalizado', 'Aprobada'].includes(s) ? 'green' : s === 'Borrador' ? 'orange' : ['En evaluación', 'Observada'].includes(s) ? 'blue' : ['Rechazada', 'Denegada'].includes(s) ? 'red' : 'gray';
    return `<span class="badge ${typ}">${esc(s || 'Sin estado')}</span>`
  }
  function empty(title, detail, action = '', icon = 'file') {
    return `<div class="empty"><div class="empty-icon">${ico(icon, 27)}</div><h3>${title}</h3><p>${detail}</p>${action}</div>`
  }
  function panel(title, body, right = '') {
    return `<section class="panel"><div class="panel-head"><h2>${title}</h2>${right}</div><div class="panel-body">${body}</div></section>`
  }
  function stat(n, label, icon) {
    return `<div class="panel stat"><span class="stat-icon">${ico(icon)}</span><span class="num">${n}</span><span class="label">${label}</span></div>`
  }
  function dash() {
    return roleHome()
  }
  function groups() {
    const filtered = visibleGroups().filter(g => (listFilter === 'Todos' || g.status === listFilter) && `${g.general.nombre} ${g.general.acronimo} ${g.director.nombre}`.toLowerCase().includes(searchTerm.toLowerCase()));
    return `${crumb('Grupos de I+D')}${head('Grupos de investigación', 'Gestión de solicitudes de conformación de grupos. Los registros corresponden exclusivamente a esta demostración.', `${canCreateGroup() ? `<button class="btn orange" data-action="new-group">${ico('plus')} Registrar propuesta</button>` : ''}`)}<div class="toolbar"><div class="controls"><input id="groups-search" class="search-input" type="search" placeholder="Buscar por nombre, sigla o director" value="${esc(searchTerm)}" aria-label="Buscar grupos"><select id="groups-filter" class="search-input" style="width:175px"><option ${listFilter === 'Todos' ? 'selected' : ''}>Todos</option><option ${listFilter === 'Borrador' ? 'selected' : ''}>Borrador</option><option ${listFilter === 'Presentada' ? 'selected' : ''}>Presentada</option>${['Aprobada', 'Denegada', 'Observada'].map(x => `<option ${listFilter === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div><span class="muted text-sm">${filtered.length} de ${visibleGroups().length} registros</span></div><div class="panel"><div class="table-wrap">${filtered.length ? `<table class="table"><thead><tr><th>Grupo / propuesta</th><th>Responsable</th><th>Fecha</th><th>Estado</th><th class="right">Acciones</th></tr></thead><tbody>${filtered.map(g => `<tr><td><span class="td-main">${esc(g.general.nombre || 'Propuesta sin nombre')}</span><span class="td-sub">${esc(g.code || g.general.acronimo || 'Sin sigla')} · ${esc(g.general.area || 'Área no definida')}</span></td><td>${esc(g.director.nombre || 'Pendiente')}</td><td>${dateStr(g.updated)}</td><td>${statusTag(g.status)}</td><td><div class="table-actions"><button class="btn mini" data-action="open-group" data-id="${g.id}">${g.status === 'Borrador' && canCreateGroup() ? 'Continuar' : 'Ver detalle'}</button>${canCreateGroup() && g.status === 'Borrador' ? `<button class="btn mini red" data-action="delete-group" data-id="${g.id}" title="Eliminar">${ico('trash', 14)}</button>` : ''}${canCreateGroup() && g.status === 'Aprobada' ? `<button class="btn mini" data-action="group-manage" data-id="${g.id}">Gestionar integrantes</button>` : ''}${canReviewGroup() && g.status === 'Presentada' ? `<button class="btn mini orange" data-action="review-group" data-id="${g.id}">Evaluar</button>` : ''}</div></td></tr>`).join('')}</tbody></table>` : empty('No hay propuestas para mostrar', 'Probá con otra búsqueda o comenzá el registro de una nueva solicitud.', `${canCreateGroup() ? `<button class="btn orange" data-action="new-group">${ico('plus')} Nueva propuesta</button>` : ''}`, 'users')}</div></div>`
  }
  function projects() {
    return projectsByRole()
  }
  function renditions() {
    const selected = db.renditions.filter(r => roleIs('secyt') || ownProjects().some(p => p.id === r.projectId));
    const total = selected.reduce((x, r) => x + Number(r.amount || 0), 0);
    return `${crumb('Rendiciones de gastos')}${head('Rendiciones de gastos', 'Simulación de registro y totalización de gastos vinculados a proyectos PID.', `${canAddExpense() ? `<button class="btn orange" data-action="add-rendition">${ico('plus')} Nueva rendición</button>` : ''}`)}<div class="info warn"><span class="info-icon">!</span><div><strong>Supuesto de análisis del caso de uso 3.</strong> No se verificaron los campos ni el circuito real de rendiciones en SeCyT. Registrar aquí no implica aprobación, reintegro o pago.</div></div><div class="statgrid" style="grid-template-columns:repeat(2,1fr)">${stat(selected.length, 'Gastos registrados', 'receipt')}${stat(money(total), 'Importe acumulado', 'chart')}</div><div class="panel"><div class="table-wrap">${selected.length ? `<table class="table"><thead><tr><th>Proyecto</th><th>Concepto</th><th>Fecha</th><th>Comprobante</th><th>Importe</th><th class="right">Acciones</th></tr></thead><tbody>${selected.map(r => `<tr><td>${esc(projectName(r.projectId))}</td><td><span class="td-main">${esc(r.concept)}</span><span class="td-sub">${esc(r.category)}</span></td><td>${dateStr(r.date)}</td><td>${esc(r.fileName || 'No indicado')}</td><td><strong>${money(r.amount)}</strong></td><td class="right">${canAddExpense() ? `<button class="btn mini red" data-action="delete-rendition" data-id="${r.id}">${ico('trash', 14)}</button>` : ''}</td></tr>`).join('')}</tbody></table>` : empty('Todavía no hay rendiciones', 'Podés cargar un gasto de ejemplo para probar su registro y cálculo.', `${canAddExpense() ? `<button class="btn orange" data-action="add-rendition">${ico('plus')} Agregar gasto</button>` : ''}`, 'receipt')}</div></div>`
  }
  function projectName(id) {
    const p = db.projects.find(p => p.id === id);
    return p ? p.nombre : 'Proyecto no disponible'
  }
  function consultations() {
    const q = queryTerm.trim().toLowerCase();
    const gs = visibleGroups().filter(g => !q || `${g.general.nombre} ${g.general.acronimo} ${g.director.nombre}`.toLowerCase().includes(q));
    const ps = visibleProjects().filter(p => !q || `${p.nombre} ${p.codigo} ${p.director}`.toLowerCase().includes(q));
    return `${crumb('Consultas')}${head('Consulta de registros', 'Buscá información entre las propuestas de grupos y los proyectos guardados en esta demostración.')}<div class="panel panel-pad"><div class="field"><label for="global-search">Buscar por nombre, código o responsable</label><input class="search-input" id="global-search" value="${esc(queryTerm)}" placeholder="Escribí un término y presioná Buscar..."></div><button class="btn orange mt10" data-action="do-search">${ico('search')} Buscar</button></div><div class="split space-top"><section class="panel"><div class="panel-head"><h2>Grupos (${gs.length})</h2></div><div class="panel-body">${gs.length ? gs.map(g => `<div class="result-card"><div><strong>${esc(g.general.nombre || 'Sin denominación')}</strong><small>${esc(g.general.acronimo || 'Sin sigla')} · ${esc(g.director.nombre || 'Director pendiente')}</small></div><button class="btn mini" data-action="open-group" data-id="${g.id}">Abrir</button></div>`).join('') : empty('Sin coincidencias', 'No se encontraron grupos.', '', 'users')}</div></section><section class="panel"><div class="panel-head"><h2>Proyectos (${ps.length})</h2></div><div class="panel-body">${ps.length ? ps.map(p => `<div class="result-card"><div><strong>${esc(p.nombre)}</strong><small>${esc(p.codigo)} · ${esc(p.director)}</small></div><button class="btn mini" data-action="view-project" data-id="${p.id}">Abrir</button></div>`).join('') : empty('Sin coincidencias', 'No se encontraron proyectos.', '', 'layers')}</div></section></div>`
  }
  function reports() {
    const counts = [['Borrador', db.groups.filter(g => g.status === 'Borrador').length], ['Presentada', db.groups.filter(g => g.status === 'Presentada').length]];
    const max = Math.max(1, ...counts.map(x => x[1]));
    const projectsByStatus = [...new Set(db.projects.map(p => p.status))].map(s => [s, db.projects.filter(p => p.status === s).length]);
    return `${crumb('Reportes')}${head('Indicadores de gestión', 'Resumen visual de los registros del prototipo. Los indicadores no corresponden a datos reales de SeCyT.', `<button class="btn" data-action="export-csv">${ico('download')} Exportar registros CSV</button>`)}<div class="statgrid">${stat(db.groups.length, 'Total de propuestas', 'users')}${stat(db.groups.filter(g => g.status === 'Presentada').length, 'Presentadas', 'check')}${stat(db.projects.length, 'Proyectos', 'layers')}${stat(money(db.renditions.reduce((v, r) => v + Number(r.amount || 0), 0)), 'Gastos simulados', 'receipt')}</div><div class="split">${panel('Propuestas de grupos por estado', `<div class="barchart">${counts.map(([name, count]) => `<div class="barrow"><strong>${name}</strong><span class="bartrack"><span style="width:${100 * count / max}%"></span></span><b>${count}</b></div>`).join('')}</div>`)}${panel('Proyectos por estado', projectsByStatus.length ? `<div class="barchart">${projectsByStatus.map(([name, count]) => `<div class="barrow"><strong>${esc(name)}</strong><span class="bartrack"><span style="width:${100 * count / Math.max(1, ...projectsByStatus.map(x => x[1]))}%"></span></span><b>${count}</b></div>`).join('')}</div>` : empty('Sin proyectos', 'Podés cargar datos de prueba para mostrar indicadores.', '', 'chart'))}</div><div class="space-top">${panel('Trazabilidad académica', `<div class="notice"><b>Casos de uso.</b> El registro de grupos corresponde al CU «Registrar una propuesta de conformación de un grupo de I+D» (RF2). Las pantallas de proyectos y rendiciones constituyen una demostración complementaria; sus estados y validaciones no deben interpretarse como procedimiento institucional confirmado.</div>`)}</div>`
  }
  function help() {
    return helpByRole()
  }
  function widgetField(scope, key, label, { type = 'text', required = false, placeholder = '', options = null, full = false, rows = 3, help = '', max = 500 } = {}) {
    const g = group();
    const value = g?.[scope]?.[key] ?? '';
    const path = `${scope}.${key}`;
    let control = '';
    if (type === 'textarea') control = `<textarea data-field="${path}" rows="${rows}" maxlength="${max}" placeholder="${esc(placeholder)}" ${required ? 'required' : ''}>${esc(value)}</textarea>`;
    else if (options) control = `<select data-field="${path}" ${required ? 'required' : ''}><option value="">Seleccionar...</option>${options.map(s => `<option value="${esc(s)}" ${s === value ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>`;
    else control = `<input data-field="${path}" type="${type}" value="${esc(value)}" ${placeholder ? `placeholder="${esc(placeholder)}"` : ''} ${required ? 'required' : ''} ${type === 'text' ? `maxlength="${max}"` : ''}>`;
    return `<div class="field ${full ? 'full' : ''}"><label>${esc(label)}${required ? ' <span class="req">*</span>' : ''}</label>${control}${help ? `<small class="hint">${esc(help)}</small>` : ''}</div>`
  }
  function wizardStepOne() {
    return `<div class="sect-title">Identificación del grupo</div><div class="fields">${widgetField('general', 'nombre', 'Denominación del grupo', { required: true, placeholder: 'Nombre completo del Grupo de I+D', max: 150 })}${widgetField('general', 'acronimo', 'Sigla o acrónimo', { placeholder: 'Ej.: GSAT', max: 20 })}</div><div class="rule"></div><div class="sect-title">Área y objetivos de investigación</div><div class="fields triple">${widgetField('general', 'area', 'Área temática', { options: areas })}${widgetField('general', 'linea', 'Línea de investigación', { placeholder: 'Ej.: Sistemas y procesamiento de datos' })}${widgetField('general', 'disciplina', 'Disciplina', { placeholder: 'Ej.: Sistemas de Información' })}</div><div class="fields space-top">${widgetField('general', 'resumen', 'Resumen breve', { type: 'textarea', max: 350, rows: 3, placeholder: 'Presentación resumida de la propuesta.' })}${widgetField('general', 'objetivo', 'Objetivo general', { type: 'textarea', required: true, max: 750, rows: 3, placeholder: 'Describí el objetivo general de la propuesta.' })}${widgetField('general', 'fundamentacion', 'Fundamentación', { type: 'textarea', full: true, rows: 4, max: 2000, placeholder: 'Justificación, antecedentes y relevancia del grupo propuesto.' })}${widgetField('general', 'palabras', 'Palabras clave', { full: true, placeholder: 'Separadas por coma; por ejemplo: software, datos, investigación' })}</div><div class="rule"></div><div class="sect-title">Información administrativa y contacto</div><div class="fields triple">${widgetField('general', 'facultad', 'Facultad Regional', { required: true, options: ['San Francisco', 'Otra Facultad Regional'] })}${widgetField('general', 'fecha', 'Fecha de solicitud', { required: true, type: 'date' })}${widgetField('general', 'correo', 'Correo de contacto', { required: true, type: 'email', placeholder: 'contacto@ejemplo.edu.ar' })}${widgetField('general', 'telefono', 'Teléfono de contacto', { placeholder: 'Opcional' })}</div>`
  }
  function wizardStepTwo() {
    const g = group();
    return `<div class="sect-title">Dirección propuesta</div><div class="info"><span class="info-icon">i</span><div>El director propuesto identifica a la persona responsable de presentar la solicitud. El proceso de evaluación y aprobación corresponde a etapas posteriores.</div></div><div class="fields triple">${widgetField('director', 'nombre', 'Nombre y apellido', { required: true, placeholder: 'Nombre completo' })}${widgetField('director', 'legajo', 'Legajo o identificación', { required: true, placeholder: 'Legajo del director' })}${widgetField('director', 'email', 'Correo electrónico', { required: true, type: 'email', placeholder: 'nombre@ejemplo.edu.ar' })}${widgetField('director', 'departamento', 'Departamento / carrera', { placeholder: 'Dependencia del director' })}${widgetField('director', 'telefono', 'Teléfono', { placeholder: 'Opcional' })}${widgetField('director', 'dedicacion', 'Dedicación', { options: ['Exclusiva', 'Semiexclusiva', 'Simple', 'Otra'] })}</div><div class="rule"></div><div style="display:flex;justify-content:space-between;gap:12px;align-items:center;margin-bottom:15px"><div class="sect-title" style="margin:0">Integrantes propuestos <span class="badge gray">${g.members.length}</span></div><button class="btn soft" data-action="add-member">${ico('plus')} Agregar integrante</button></div>${g.members.length ? `<div class="member-head" style="display:grid;grid-template-columns:1.3fr .85fr 1fr auto;gap:14px"><span>Persona</span><span>Legajo / DNI</span><span>Participación</span><span>Acciones</span></div>${g.members.map(m => `<div class="member-item"><div><strong>${esc(m.nombre)}</strong><small>${esc(m.email || 'Sin correo')}</small></div><div><strong>${esc(m.legajo)}</strong><small>${esc(m.departamento || 'Departamento no indicado')}</small></div><div>${statusTag(m.rol)}</div><div class="three-actions"><button class="btn mini" data-action="edit-member" data-id="${m.id}" title="Editar">${ico('edit', 14)}</button><button class="btn mini red" data-action="remove-member" data-id="${m.id}" title="Quitar">${ico('trash', 14)}</button></div></div>`).join('')}` : empty('Todavía no hay integrantes', 'Agregá al menos una persona para representar la composición propuesta del grupo.', `<button class="btn soft" data-action="add-member">${ico('plus')} Agregar integrante</button>`, 'users')}<div class="notice mt18"><b>Supuesto del prototipo:</b> se solicita al menos un integrante además del director para continuar. Esta validación no representa una exigencia institucional verificada.</div>`
  }
  function wizardStepThree() {
    const g = group();
    const loaded = documentTypes.filter(d => g.docs[d.key]).length;
    return `<div class="info warn"><span class="info-icon">!</span><div><strong>Documentación ilustrativa.</strong> Los nombres de los documentos sugeridos no constituyen una lista de requisitos oficiales de SeCyT para grupos. Podés continuar sin adjuntarlos. Se guardan solo sus nombres y tamaños; los archivos no se envían ni conservan completos.</div></div><div style="display:flex;justify-content:space-between;align-items:center;margin:0 0 13px"><div class="sect-title" style="margin:0">Documentación de respaldo (referencial)</div><span class="badge blue">${loaded} de ${documentTypes.length} tipos</span></div>${documentTypes.map(d => {
      const f = g.docs[d.key];
      return `<div class="upload"><div class="upload-ico">${ico('file', 19)}</div><div><strong>${d.label}</strong><small>${d.desc}</small>${f ? `<div class="uploaded">${ico('check', 12)} ${esc(f.name)} · ${(f.size / 1024).toLocaleString('es-AR', { maximumFractionDigits: 0 })} KB${f.demo ? ' · archivo ficticio' : ''}</div>` : ''}</div><div class="controls"><span class="badge ${f ? 'green' : 'gray'}">${f ? 'Seleccionado' : 'Sin adjuntar'}</span><input type="file" accept="application/pdf,.pdf" data-doc-input="${d.key}" hidden><button class="btn mini" data-action="upload-doc" data-key="${d.key}">${ico('upload', 14)} ${f ? 'Cambiar' : 'Adjuntar'}</button>${f ? `<button class="btn mini red" data-action="remove-doc" data-key="${d.key}" title="Quitar">${ico('trash', 14)}</button>` : ''}</div></div>`
    }).join('')}<div class="drop">${ico('upload', 22)}<br><strong>Archivos PDF de hasta 10 MB</strong><br>Esta pantalla simula la selección de documentación; no almacena los bytes de los archivos.</div><div class="field"><label>Observaciones sobre la documentación</label><textarea id="doc-notes" maxlength="1000" placeholder="Aclaraciones complementarias (opcional)">${esc(g.docNotes)}</textarea></div>`
  }
  function summary(g) {
    const gen = g.general, dir = g.director;
    return `<div class="summary-grid"><div class="mini-panel"><h3>${ico('users', 15)} Datos del grupo</h3><div class="inner"><div class="kv"><strong>Denominación</strong><span>${esc(gen.nombre || '—')}</span><strong>Acrónimo</strong><span>${esc(gen.acronimo || '—')}</span><strong>Área temática</strong><span>${esc(gen.area || '—')}</span><strong>Línea</strong><span>${esc(gen.linea || '—')}</span><strong>Objetivo</strong><span>${esc(gen.objetivo || '—')}</span><strong>Facultad</strong><span>${esc(gen.facultad || '—')}</span></div></div></div><div class="mini-panel"><h3>${ico('users', 15)} Dirección propuesta</h3><div class="inner"><div class="kv"><strong>Responsable</strong><span>${esc(dir.nombre || '—')}</span><strong>Identificación</strong><span>${esc(dir.legajo || '—')}</span><strong>Correo</strong><span>${esc(dir.email || '—')}</span><strong>Departamento</strong><span>${esc(dir.departamento || '—')}</span><strong>Fecha</strong><span>${dateStr(gen.fecha)}</span></div></div></div><div class="mini-panel"><h3>${ico('users', 15)} Integrantes (${g.members.length})</h3><div class="inner">${g.members.length ? `<ul class="list">${g.members.map(m => `<li><span class="doticon">${ico('users', 15)}</span><div><strong>${esc(m.nombre)}</strong><small>${esc(m.rol)} · ${esc(m.legajo)}</small></div></li>`).join('')}</ul>` : '<span class="muted">Sin integrantes registrados.</span>'}</div></div><div class="mini-panel"><h3>${ico('file', 15)} Documentación (${Object.keys(g.docs).length})</h3><div class="inner">${Object.keys(g.docs).length ? `<ul class="list">${documentTypes.filter(d => g.docs[d.key]).map(d => `<li><span class="doticon">${ico('file', 15)}</span><div><strong>${d.label}</strong><small>${esc(g.docs[d.key].name)}</small></div></li>`).join('')}</ul>` : '<span class="muted">No se indicó documentación adicional.</span>'}</div></div></div>`
  }
  function wizardStepFour() {
    const g = group();
    return `<div class="info"><span class="info-icon">i</span><div>Revisá la propuesta antes de confirmar su presentación. La operación registrará un estado local de demostración, no un envío real a SeCyT.</div></div>${summary(g)}<div class="info success space-top"><span class="info-icon">✓</span><div>Al confirmar, la propuesta se identificará con un código de demostración y pasará a estado <strong>Presentada</strong>. La evaluación o aprobación del grupo <strong>no</strong> se realiza en esta pantalla.</div></div><label class="check"><input id="accept" type="checkbox" ${g.accepted ? 'checked' : ''}><span>Declaro que revisé los datos de la propuesta y deseo registrar la presentación simulada.</span></label>`
  }
  function wizard() {
    let g = group();
    if (!g) {
      page = 'grupos';
      return groups()
    }
    if (g.status !== 'Borrador' || !canCreateGroup()) return groupDetailsPage(g);
    const text = ['Datos generales del grupo', 'Director e integrantes propuestos', 'Documentación complementaria', 'Revisión y confirmación'];
    const subtitle = [
      'Identificá el grupo y sus objetivos.',
      'Registrá a la persona responsable y el equipo propuesto.',
      'Asociá documentación de ejemplo de manera opcional.',
      'Verificá la solicitud antes de simular su presentación.'
    ];
    return `${crumb('Grupos de I+D', 'Nueva propuesta')}${head('Conformación de un grupo de I+D', 'Caso de uso: Registrar una propuesta de conformación de grupo de I+D.', '<button class="btn" data-nav="grupos">' + ico('back') + ' Volver a grupos</button>', 'MODELO DE REQUISITOS · RF2')}
<div class="stepper">${steps.map((x, i) => `<button class="step ${i + 1 === step ? 'current' : i + 1 < step ? 'done' : ''}" data-action="jump-step" data-step="${i + 1}" title="${i + 1 < step ? 'Volver a esta etapa' : 'Etapa ' + (i + 1)}"><span class="round">${i + 1 < step ? ico('check', 15) : i + 1}</span><span>${esc(x)}</span></button>`).join('')}</div>
<div class="wizard-layout"><section class="panel wizard-panel"><div class="panel-head"><div><h2>Paso ${step}: ${text[step - 1]}</h2><span class="panel-sub">${subtitle[step - 1]}</span></div><span class="badge orange">${step} de 4</span></div><div class="panel-body"><div id="wizard-error" style="display:none"></div>${step === 1 ? wizardStepOne() : step === 2 ? wizardStepTwo() : step === 3 ? wizardStepThree() : wizardStepFour()}</div><div class="wizard-foot"><div class="left">${step === 1 ? `<button class="btn" data-action="cancel-wizard">Cancelar</button>` : `<button class="btn" data-action="previous">${ico('back')} Anterior</button>`}</div><div class="right"><button class="btn" data-action="save-draft">${ico('save')} Guardar borrador</button>${step === 4 ? `<button class="btn orange" data-action="submit-group">${ico('check')} Confirmar presentación</button>` : `<button class="btn orange" data-action="next">Siguiente ${ico('arrow')}</button>`}</div></div></section>
<aside class="panel aside-card"><div class="panel-head"><h3>${ico('clipboard', 17)} Estado de la propuesta</h3></div><div class="panel-body"><span class="badge orange">Borrador</span><div class="aside-status">Los datos se guardan automáticamente en este navegador. También podés usar «Guardar borrador».</div><div class="aside-meta"><span>Etapa</span><strong>${step} de 4</strong></div><div class="aside-meta"><span>Área</span><strong>${esc(g.general.area || 'Pendiente')}</strong></div><div class="aside-meta"><span>Integrantes</span><strong>${g.members.length}</strong></div><div class="aside-meta"><span>Último cambio</span><strong>${dateStr(g.updated)}</strong></div><div style="font-size:11px;color:#8b9ba7;margin-top:17px">Avance del formulario</div><div class="progress-track"><span style="width:${step * 25}%"></span></div><div class="rule"></div><button class="btn full soft" data-action="fill-example">${ico('bolt')} Cargar datos de ejemplo</button><p class="hint" style="line-height:1.5;margin-top:8px">Reemplaza los datos de este borrador con información totalmente ficticia para la demostración.</p></div></aside></div>`
  }
  function groupDetailsPage(g) {
    return `${crumb('Grupos de I+D', g.code || 'Detalle')}${head('Detalle de la propuesta', `Código ${esc(g.code || '—')} · Registro local de demostración.`, `<button class="btn" data-action="export-group" data-id="${g.id}">${ico('download')} Descargar JSON</button><button class="btn" data-nav="grupos">Volver</button>`)}<div class="info success"><span class="info-icon">✓</span><div>Esta solicitud tiene estado <strong>${esc(g.status)}</strong> en la demostración. El resultado y la autorización institucional reales no se registran aquí.</div></div><div class="panel panel-pad">${summary(g)}<div class="space-top"><div class="kv"><strong>Código</strong><span>${esc(g.code)}</span><strong>Estado</strong><span>${esc(g.status)}</span><strong>Registro</strong><span>${dateStr(g.updated)}</span>${g.review ? `<strong>Resultado de SeCyT</strong><span>${esc(g.review.result)} · ${esc(g.review.notes || 'Sin observaciones')} · ${dateStr(g.review.date)}</span>` : ''}</div></div></div><div class="space-top">${canCreateGroup() ? `<button class="btn" data-action="new-group">${ico('plus')} Crear otra propuesta</button>` : ''}</div>`
  }
  /* Funcionalidades diferenciadas por rol · extensión del prototipo académico */
  function visibleProjects() {
    return db.projects.filter(p => roleIs('secyt') || (roleIs('director') && p.ownerEmail === auth.email) || (roleIs('investigador') && (p.status === 'Homologado' || (p.members || []).some(m => m.email === auth.email))));
  }
  function ownProjects() {
    return db.projects.filter(p => p.ownerEmail === accounts.director.email)
  }
  function ownsProject(p) {
    return roleIs('director') && p && p.ownerEmail === auth.email
  }
  function submittedProject(p) {
    return Boolean(p.submittedAt || (p.status && p.status !== 'Formulado'))
  }
  function ensureExtraData() {
    db.memberRequests ??= [];
    db.groupRequests ??= [];
    db.interests ??= [];
    db.investigatorProfiles ??= {};
    db.proposalLists ??= [];
    db.activities ??= [];
    for (const p of db.projects) {
      p.members ??= [];
      p.ownerEmail ??= (p.director === accounts.director.name ? accounts.director.email : '');
      p.docStatus ??= 'Pendiente de revisión';
      p.history ??= [];
    }

  }
  ensureExtraData();
  function stateNote() {
    return `<div class="info warn"><span class="info-icon">!</span><div><strong>Simulación académica.</strong> Este portal no está vinculado con SAPCyT. Las validaciones y los estados locales no reemplazan actos, firmas ni autorizaciones institucionales.</div></div>`
  }
  function roleHome() {
    const queued = db.memberRequests.filter(r => r.status === 'Recibida').length, pending = db.projects.filter(p => p.status === 'Presentado' || p.status === 'En revisión documental').length, own = visibleProjects();
    if (roleIs('secyt')) return `${crumb('Inicio', 'Personal SeCyT')}${head('Mesa de gestión de SeCyT', 'Verificación administrativa, registro de resultados y seguimiento de las propuestas recibidas.', '<button class="btn" data-nav="convocatorias">' + ico('file') + ' Listados por convocatoria</button>', 'ÁREA ADMINISTRATIVA · RF1 Y RF4')}
 <div class="statgrid">${stat(db.groups.filter(g => g.status === 'Presentada').length, 'Grupos por revisar', 'users')}${stat(pending, 'PID para verificar', 'layers')}${stat(queued, 'Altas / bajas pendientes', 'clipboard')}${stat(db.projects.length, 'PID en el registro', 'book')}</div>
 <div class="split">${panel('Tareas de gestión', `<ul class="list"><li><span class="doticon">${ico('users')}</span><div><strong>Propuestas de grupos</strong><small>Revisar solicitudes de conformación y registrar el resultado correspondiente.</small></div><button class="btn mini" data-nav="grupos">Abrir</button></li><li><span class="doticon">${ico('layers')}</span><div><strong>Propuestas de PID</strong><small>Control documental y carga de resoluciones recibidas de las instancias competentes.</small></div><button class="btn mini" data-nav="proyectos">Analizar</button></li><li><span class="doticon">${ico('clipboard')}</span><div><strong>Movimientos de integrantes</strong><small>Registrar solicitudes de alta y baja presentadas por directores.</small></div><button class="btn mini" data-nav="solicitudes">Gestionar</button></li><li><span class="doticon">${ico('file')}</span><div><strong>Listado de convocatoria</strong><small>Generar archivo de propuestas presentadas para eventual remisión a Rectorado.</small></div><button class="btn mini" data-nav="convocatorias">Generar</button></li></ul>`)}${panel('Alcance del rol', `<div class="notice"><b>SeCyT gestiona y registra.</b> La homologación no se concede por hacer clic en este prototipo: la resolución corresponde a los órganos competentes. SeCyT registra el documento y comunica el resultado.</div><div class="mt18"><button class="btn full" data-nav="reportes">${ico('chart')} Ver indicadores de gestión</button></div>`)}</div>`;
    if (roleIs('director')) return `${crumb('Inicio', 'Dirección')}${head('Mi espacio de dirección', 'Formulación y seguimiento administrativo de los proyectos y grupos a tu cargo.', `<button class="btn orange" data-action="add-project">${ico('plus')} Formular PID</button>`, 'DIRECCIÓN DE PID Y GRUPOS · RF2, RF3, RF7 Y RF8')}
 <div class="statgrid">${stat(ownProjects().length, 'Mis PID', 'layers')}${stat(visibleGroups().length, 'Mis solicitudes de grupos', 'users')}${stat(db.memberRequests.filter(r => r.ownerEmail === auth.email).length, 'Solicitudes de integrantes', 'clipboard')}${stat(db.renditions.filter(r => ownProjects().some(p => p.id === r.projectId)).length, 'Gastos de PID (supuesto)', 'receipt')}</div>
 <div class="split">${panel('Acciones de dirección', `<ul class="list"><li><span class="doticon">${ico('file')}</span><div><strong>Formular un PID</strong><small>Registrar título, convocatoria, objetivos, documentación y composición inicial.</small></div><button class="btn mini" data-action="add-project">Iniciar</button></li><li><span class="doticon">${ico('users')}</span><div><strong>Administrar integrantes del PID</strong><small>Solicitar alta o baja mediante nota. No se modifica directamente la nómina institucional.</small></div><button class="btn mini" data-nav="solicitudes">Solicitudes</button></li><li><span class="doticon">${ico('users')}</span><div><strong>Conformación de grupos I+D</strong><small>Crear solicitudes, gestionar integrantes propuestos y consultar respuestas propias.</small></div><button class="btn mini" data-nav="grupos">Abrir</button></li><li><span class="doticon">${ico('receipt')}</span><div><strong>Rendiciones</strong><small>Registro referencial de gastos propios (CU3, supuesto del análisis).</small></div><button class="btn mini" data-nav="rendiciones">Abrir</button></li></ul>`)}${panel('Seguimiento privado', `<p>Este perfil muestra solamente sus propios PID y solicitudes. No publica una tabla global de proyectos aprobados o rechazados.</p><div class="notice"><b>Importante:</b> las notificaciones institucionales sobre sus propios proyectos se muestran si fueron registradas por SeCyT. No es un permiso para resolver la homologación.</div>`)}</div>`;
    const prof = db.investigatorProfiles[auth.email] || {};
    return `${crumb('Inicio', 'Investigación')}${head('Mi espacio de investigación', 'Información académica personal, participación en grupos y proyectos y consultas institucionales.', '<button class="btn orange" data-nav="perfil">' + ico('edit') + ' Completar perfil</button>', 'INVESTIGADOR · RF5 Y RF6')}
 <div class="statgrid">${stat(visibleProjects().filter(p => (p.members || []).some(m => m.email === auth.email)).length, 'PID en los que participo', 'layers')}${stat(db.groups.filter(g => g.status === 'Aprobada').length, 'Grupos aprobados consultables', 'users')}${stat(db.interests.filter(i => i.investigatorEmail === auth.email).length, 'Intereses registrados', 'clipboard')}${stat(prof.cvar ? 'Vinculado' : 'Pendiente', 'CVar referenciado', 'book')}</div>
 <div class="split">${panel('Herramientas para investigadores', `<ul class="list"><li><span class="doticon">${ico('book')}</span><div><strong>Perfil y antecedentes</strong><small>Datos académicos, categoría declarada, enlace a CVar y líneas de investigación.</small></div><button class="btn mini" data-nav="perfil">Editar</button></li><li><span class="doticon">${ico('users')}</span><div><strong>Mis participaciones</strong><small>Consultar proyectos a los que fui incorporado y manifestaciones de interés.</small></div><button class="btn mini" data-nav="participaciones">Consultar</button></li><li><span class="doticon">${ico('search')}</span><div><strong>Buscar grupos y proyectos</strong><small>Consultar información compartible, sin intervenir en evaluaciones ni datos privados.</small></div><button class="btn mini" data-nav="consultas">Buscar</button></li></ul>`)}${panel('¿Qué puede aportar un investigador?', `<p>Datos de su trayectoria, <b>CVar</b> y antecedentes para la integración a un PID. También puede manifestar interés en participar, como <b>funcionalidad propuesta</b> que requiere confirmación en SeCyT.</p><div class="info warn"><span class="info-icon">!</span><div>Completar un perfil no equivale a obtener una categoría ni a integrarse formalmente a un proyecto.</div></div>`)}</div>`;
  }
  function projectStage(p) {
    return p.status === 'Formulado' ? 'En formulación' : p.status === 'Presentado' || p.status === 'En revisión documental' ? 'Presentado / en trámite' : p.status === 'Observado' ? 'Con observaciones' : 'Notificación registrada'
  }
  function projectsByRole() {
    const arr = visibleProjects().filter(p => (projectFilter === 'Todos' || (roleIs('secyt') ? p.status : projectStage(p)) === projectFilter) && `${p.nombre} ${p.codigo || ''} ${p.director || ''}`.toLowerCase().includes(searchTerm.toLowerCase()));
    const staff = roleIs('secyt'), dir = roleIs('director');
    return `${crumb('Proyectos de I+D')}${head(
      staff ? 'Análisis administrativo de PID' : dir ? 'Mis proyectos de I+D' : 'Proyectos y equipos de investigación',
      staff ? 'Revisá documentación y registrá resoluciones institucionales.' : dir ? 'Formulá proyectos y gestioná solicitudes de modificaciones de integrantes.' : 'Consultá información compartible sobre proyectos y participaciones.',
      dir ? `<button class="btn orange" data-action="add-project">${ico('plus')} Formular PID</button>` : '',
      staff ? 'PERSONAL SeCyT · RF4' : dir ? 'DIRECCIÓN · RF3 Y RF8' : 'INVESTIGADOR · CONSULTAS'
    )}
 ${stateNote()}${staff ? `<div class="info"><span class="info-icon">i</span><div><strong>Evaluación institucional:</strong> esta pantalla permite verificar documentación y <b>registrar</b> un dictamen/resolución recibida. La decisión de homologación corresponde a los órganos competentes.</div></div>` : dir ? `<div class="info"><span class="info-icon">i</span><div>Solo ves los proyectos a tu cargo. Las altas y bajas se presentan como <b>solicitudes</b>; la composición oficial cambia cuando SeCyT registra su tratamiento.</div></div>` : `<div class="info"><span class="info-icon">i</span><div>Para participar formalmente en un PID se requiere el circuito institucional correspondiente. Aquí podés consultar información y manifestar interés de manera simulada.</div></div>`}
 <div class="toolbar"><div class="controls"><input id="projects-search" class="search-input" placeholder="Buscar por título, convocatoria o dirección" value="${esc(searchTerm)}"><select id="projects-filter" class="search-input">${(staff ? ['Todos', 'Formulado', 'Presentado', 'En revisión documental', 'Observado', 'Homologado', 'Denegado'] : ['Todos', 'En formulación', 'Presentado / en trámite', 'Con observaciones', 'Notificación registrada']).map(s => `<option ${s === projectFilter ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div><span class="muted text-sm">${arr.length} proyectos visibles</span></div>
 <section class="panel"><div class="table-wrap">${arr.length ? `<table class="table"><thead><tr><th>Proyecto</th><th>Convocatoria</th><th>Dirección</th><th>${staff ? 'Situación registrada' : dir ? 'Trámite propio' : 'Acceso'}</th><th class="right">Acciones</th></tr></thead><tbody>${arr.map(p => `<tr><td><strong>${esc(p.nombre)}</strong><small class="td-sub">${esc(p.codigo || 'Sin código')} · ${esc(p.area || 'Sin área')}</small></td><td>${esc(p.convocatoria || '—')}</td><td>${esc(p.director || '—')}</td><td>${staff ? statusTag(p.status) : dir ? statusTag(projectStage(p)) : '<span class="badge blue">Ficha informativa</span>'}</td><td class="right"><div class="table-actions"><button class="btn mini" data-action="view-project" data-id="${p.id}">Ver ficha</button>${dir && p.status === 'Formulado' ? `<button class="btn mini orange" data-action="submit-project" data-id="${p.id}">Presentar</button>` : ''}${dir && p.status === 'Observado' ? `<button class="btn mini orange" data-action="edit-project" data-id="${p.id}">Reformular</button>` : ''}${dir && submittedProject(p) ? `<button class="btn mini" data-action="request-pid-change" data-id="${p.id}">Alta / baja</button>` : ''}${staff && submittedProject(p) ? `<button class="btn mini orange" data-action="review-project" data-id="${p.id}">Registrar resolución</button>` : ''}${staff ? `<button class="btn mini" data-action="check-project-docs" data-id="${p.id}">Documentos</button>` : ''}</div></td></tr>`).join('')}</tbody></table>` : empty('No hay PID en esta vista', dir ? 'Comenzá una formulación o cargá ejemplos.' : staff ? 'Aún no se presentaron proyectos en esta demostración.' : 'No tenés proyectos vinculados y todavía no hay fichas de consulta.', '', 'layers')}</div></section>`
  }
  function projectDetailsNew(p) {
    const staff = roleIs('secyt'), director = ownsProject(p), researcher = roleIs('investigador');
    if (!visibleProjects().some(x => x.id === p.id)) return;
    const info = `<div class="kv"><strong>Denominación</strong><span>${esc(p.nombre)}</span><strong>Convocatoria</strong><span>${esc(p.convocatoria || '—')}</span><strong>Director</strong><span>${esc(p.director || '—')}</span><strong>Código</strong><span>${esc(p.codigo || 'Sin código')}</span><strong>Área</strong><span>${esc(p.area || 'No indicada')}</span><strong>Objetivo</strong><span>${esc(p.objetivo || 'No consignado')}</span><strong>Integrantes registrados</strong><span>${(p.members || []).length}</span>${staff ? `<strong>Estado administrativo</strong><span>${esc(p.status)}</span><strong>Documentación</strong><span>${esc(p.docStatus)}</span>` : director ? `<strong>Seguimiento de mi PID</strong><span>${esc(projectStage(p))}</span>${p.resolution?.notified ? `<strong>Resultado notificado</strong><span>${esc(p.resolution.result)} · ${esc(p.resolution.reference)}</span>` : ''}` : '<strong>Disponibilidad</strong><span>Consulta de información compartible</span>'}</div>`;
    modal(
      'Ficha de proyecto de I+D',
      `<div class="info"><span class="info-icon">i</span><div>Esta ficha representa un registro local de ejemplo. No sustituye SAPCyT ni las comunicaciones formales.</div></div>${info}<div class="sect-title space-top">Equipo de trabajo</div>${p.members?.length ? `<ul class="list">${p.members.map(m => `<li><span class="doticon">${ico('users')}</span><div><strong>${esc(m.name)}</strong><small>${esc(m.role || 'Integrante')} · ${staff || director ? esc(m.email || '') : ''}</small></div></li>`).join('')}</ul>` : '<p class="muted">La nómina todavía no fue informada.</p>'}${director ? `<div class="space-top"><button class="btn orange" data-action="request-pid-change" data-id="${p.id}">${ico('plus')} Solicitar alta o baja</button>${['Formulado', 'Observado'].includes(p.status) ? ` <button class="btn" data-action="edit-project" data-id="${p.id}">Editar formulación</button>` : ''}</div>` : ''}${researcher ? `<div class="space-top"><button class="btn soft" data-action="interest" data-id="${p.id}">Manifestar interés (simulación)</button></div>` : ''}`,
      `<button class="btn" data-action="close-modal">Cerrar</button>`,
      true
    )
  }
  function projectFormNew(p = null) {
    if (!roleIs('director')) return;
    modal(
      p ? 'Editar formulación de PID' : 'Formular nuevo PID',
      `<div class="info warn"><span class="info-icon">!</span><div>Formulación preliminar (RF3). El formulario real corresponde a SAPCyT y a la convocatoria; este es un modelo académico simplificado.</div></div><form id="project-form" data-id="${esc(p?.id || '')}"><div class="fields">${formInput('nombre', 'Título del proyecto', p?.nombre || '', 'text', true)}${formInput('codigo', 'Código interno de referencia', p?.codigo || '')}${formInput('director', 'Director responsable', p?.director || accounts.director.name, 'text', true)}${formInput('convocatoria', 'Convocatoria', p?.convocatoria || '2026', 'text', true)}${formInput('area', 'Área temática', p?.area || '')}${formInput('programa', 'Programa I+D+i', p?.programa || '')}<div class="field full"><label for="pid-objetivo">Objetivo del proyecto <span class="req">*</span></label><textarea name="objetivo" id="pid-objetivo" rows="4" required maxlength="1500">${esc(p?.objetivo || '')}</textarea></div><div class="field full"><label for="pid-documento">Documentación respaldatoria (PDF, simulada)</label><input id="pid-documento" type="file" name="documento" accept="application/pdf,.pdf"><small class="hint">Solo se guardará el nombre del PDF. No se envía ni se conserva su contenido.</small></div></div><div class="right mt18"><button class="btn orange" type="submit">${ico('save')} ${p ? 'Guardar formulación' : 'Guardar borrador PID'}</button></div></form>`,
      '',
      true
    )
  }
  function saveProjectNew(f) {
    if (!roleIs('director')) return;
    const d = Object.fromEntries(new FormData(f));
    const existing = db.projects.find(p => p.id === f.dataset.id);
    if (existing && (!ownsProject(existing) || !['Formulado', 'Observado'].includes(existing.status))) return;
    if (!d.nombre?.trim() || !d.director?.trim() || !d.objetivo?.trim() || !d.convocatoria?.trim()) {
      notify('Completá título, director, objetivo y convocatoria.');
      return
    }
    const file = f.querySelector('#pid-documento').files[0];
    if (file && (!file.name.toLowerCase().endsWith('.pdf') || file.size > 10 * 1024 * 1024)) {
      notify('Seleccioná un PDF de hasta 10 MB.');
      return
    }
    const upd = {
      nombre: d.nombre,
      codigo: d.codigo || '',
      director: d.director,
      convocatoria: d.convocatoria,
      area: d.area || '',
      programa: d.programa || '',
      objetivo: d.objetivo,
      docFile: file?.name || existing?.docFile || '',
      updated: now()
    };
    if (existing) {
      if (existing.status === 'Observado') {
        existing.history ??= [];
        existing.history.push({ date: now(), action: 'Reformulación de PID, respuesta a observaciones' });
        existing.previousResolutions ??= [];
        if (existing.resolution) existing.previousResolutions.push(existing.resolution);
        delete existing.resolution;
        existing.status = 'Formulado'
      }
      Object.assign(existing, upd)
    } else db.projects.unshift({ id: id(), ...upd, ownerEmail: auth.email, status: 'Formulado', created: now(), members: [], history: [], docStatus: 'Pendiente de revisión' });
    save();
    closeModal();
    go('proyectos');
    notify('Formulación guardada: todavía no fue presentada')
  }
  function submitProject(idValue) {
    const p = db.projects.find(p => p.id === idValue);
    if (!ownsProject(p) || p.status !== 'Formulado') return;
    if (!confirm('¿Presentar este PID en la demostración? Su formulación quedará registrada como presentada para SeCyT.')) return;
    p.status = 'Presentado';
    p.submittedAt = now();
    p.history.push({ date: now(), action: 'Presentación simulada por dirección' });
    save();
    render();
    notify('PID presentado localmente; pendiente de verificación administrativa')
  }
  function projectDocsModal(p) {
    if (!roleIs('secyt')) return;
    modal('Verificación documental · PID', `<p><strong>${esc(p.nombre)}</strong></p><div class="info"><span class="info-icon">i</span><div>La verificación corresponde a administradores regionales y SeCyT; no implica evaluación científica ni homologación.</div></div><form id="project-docs-form" data-id="${p.id}"><div class="field"><label>Resultado del control documental</label><select name="docStatus"><option ${p.docStatus === 'Pendiente de revisión' ? 'selected' : ''}>Pendiente de revisión</option><option ${p.docStatus === 'Documentación completa' ? 'selected' : ''}>Documentación completa</option><option ${p.docStatus === 'Requiere subsanación' ? 'selected' : ''}>Requiere subsanación</option></select></div><div class="field mt18"><label>Observaciones del control</label><textarea name="notes" rows="3" maxlength="1000">${esc(p.docNotes || '')}</textarea></div><button class="btn orange mt18" type="submit">Guardar verificación</button></form>`)
  }
  function saveProjectDocs(f) {
    if (!roleIs('secyt')) return;
    const p = db.projects.find(p => p.id === f.dataset.id);
    if (!p) return;
    p.docStatus = f.elements.docStatus.value;
    p.docNotes = f.elements.notes.value;
    p.history ??= [];
    p.history.push({ date: now(), action: 'SeCyT registró control documental: ' + p.docStatus });
    if (p.status === 'Presentado' && p.docStatus === 'Documentación completa') p.status = 'En revisión documental';
    save();
    closeModal();
    render();
    notify('Control documental registrado')
  }
  function projectReviewModal(p) {
    if (!roleIs('secyt') || !submittedProject(p)) return;
    modal('Registrar resolución institucional de PID', `<div class="info warn"><span class="info-icon">!</span><div><strong>RF4:</strong> SeCyT registra una resolución recibida. La evaluación y la homologación corresponden a las instancias institucionales competentes, no se deciden en esta pantalla.</div></div><p><strong>${esc(p.nombre)}</strong></p><form id="project-review-form" data-id="${p.id}"><div class="fields"><div class="field"><label>Resultado que consta en la resolución</label><select name="result"><option>Homologado</option><option>Denegado</option><option>Observado</option></select></div>${formInput('reference', 'Referencia de resolución / dictamen', '', 'text', true)}<div class="field full"><label>Observaciones / fundamento institucional</label><textarea name="notes" rows="3" maxlength="1200"></textarea></div></div><label class="check mt18"><input type="checkbox" name="notified" value="yes"> Marcar resultado como comunicado al Director (simulación)</label><button class="btn orange mt18" type="submit">Registrar resultado</button></form>`)
  }
  function saveProjectReview(f) {
    if (!roleIs('secyt')) return;
    const p = db.projects.find(p => p.id === f.dataset.id);
    if (!p || !submittedProject(p)) return;
    const ref = f.elements.reference.value.trim();
    if (!ref) {
      notify('Se requiere una referencia de resolución para no simular una aprobación automática.');
      return
    }
    const d = Object.fromEntries(new FormData(f));
    p.resolution = { result: d.result, reference: ref, notes: d.notes, date: now(), notified: Boolean(d.notified) };
    p.status = d.result;
    p.history ??= [];
    p.history.push({ date: now(), action: 'Resolución institucional registrada: ' + d.result, reference: ref });
    save();
    closeModal();
    render();
    notify('Resultado de resolución registrado, sin sustituir la decisión institucional')
  }
  function memberRequestModal(p) {
    if (!ownsProject(p) || !submittedProject(p)) return;
    modal(
      'Solicitar alta / baja de integrante PID',
      `<div class="info"><span class="info-icon">i</span><div>El sitio de SeCyT San Francisco indica que la incorporación o baja de integrantes se solicita con una <strong>nota</strong> que identifica al PID, al integrante y la fecha. Esta acción registra una solicitud para su tratamiento; no altera la nómina del PID inmediatamente.</div></div><p><strong>${esc(p.nombre)}</strong> · ${esc(p.codigo || 'Sin código')}</p><form id="member-request-form" data-id="${p.id}"><div class="fields"><div class="field"><label>Tipo de solicitud</label><select name="type" required><option>Alta</option><option>Baja</option></select></div>${formInput('name', 'Nombre y apellido del integrante', '', 'text', true)}${formInput('identifier', 'DNI / legajo', '', 'text', true)}${formInput('role', 'Rol en el PID', 'Investigador/a', 'text', true)}${formInput('email', 'Correo del integrante', '', 'email')}${formInput('effectiveDate', 'Fecha efectiva solicitada', today(), 'date', true)}<div class="field full"><label>Motivo y datos complementarios</label><textarea name="notes" rows="3" maxlength="1200" placeholder="Descripción breve de la solicitud de modificación"></textarea></div><div class="field full"><label>Nota de solicitud (PDF de ejemplo)</label><input type="file" name="noteFile" accept="application/pdf,.pdf"><small class="hint">Solo conservamos el nombre, no los bytes.</small></div></div><button class="btn orange mt18" type="submit">Enviar solicitud a SeCyT (demo)</button></form>`,
      '',
      true
    )
  }
  function saveMemberRequest(f) {
    if (!roleIs('director')) return;
    const p = db.projects.find(p => p.id === f.dataset.id);
    if (!ownsProject(p) || !submittedProject(p)) return;
    const d = new FormData(f);
    let req = {
      id: id(),
      projectId: p.id,
      ownerEmail: auth.email,
      type: String(d.get('type')),
      name: String(d.get('name')).trim(),
      identifier: String(d.get('identifier')).trim(),
      role: String(d.get('role')).trim(),
      email: String(d.get('email')).trim(),
      effectiveDate: String(d.get('effectiveDate')),
      notes: String(d.get('notes')),
      status: 'Recibida',
      date: now(),
      noteFile: f.querySelector('input[type=file]').files[0]?.name || ''
    };
    if (!req.name || !req.identifier || !req.effectiveDate) {
      notify('Identificá al integrante y la fecha solicitada.');
      return
    }
    const file = f.querySelector('input[type=file]').files[0];
    if (file && (!file.name.toLowerCase().endsWith('.pdf') || file.size > 10 * 1024 * 1024)) {
      notify('La nota debe ser PDF de hasta 10 MB.');
      return
    }
    db.memberRequests.unshift(req);
    save();
    closeModal();
    go('solicitudes');
    notify('Solicitud de ' + req.type.toLowerCase() + ' registrada para SeCyT')
  }
  function requestsPage() {
    const staff = roleIs('secyt');
    const requests = db.memberRequests.filter(r => staff || r.ownerEmail === auth.email);
    return `${crumb('Movimientos de integrantes')}${head(
      staff ? 'Solicitudes de altas y bajas' : 'Mis solicitudes de integrantes',
      staff ? 'Tratamiento administrativo de notas sobre la nómina de PID.' : 'Solicitá incorporaciones o bajas para proyectos a tu cargo.',
      !staff ? '<button class="btn" data-nav="proyectos">Ir a mis PID</button>' : '',
      'RF8 · MOVIMIENTOS DE INTEGRANTES'
    )}${stateNote()}<section class="panel"><div class="table-wrap">${requests.length ? `<table class="table"><thead><tr><th>PID</th><th>Trámite</th><th>Integrante</th><th>Fecha solicitada</th><th>Estado</th><th class="right">Acciones</th></tr></thead><tbody>${requests.map(r => `<tr><td>${esc(projectName(r.projectId))}</td><td>${statusTag(r.type)}</td><td><strong>${esc(r.name)}</strong><small class="td-sub">${esc(r.identifier)} · ${esc(r.role)}</small></td><td>${dateStr(r.effectiveDate)}</td><td>${statusTag(r.status)}</td><td class="right"><button class="btn mini" data-action="view-member-request" data-id="${r.id}">Detalle</button>${staff && r.status === 'Recibida' ? ` <button class="btn mini orange" data-action="process-member-request" data-id="${r.id}">Tramitar</button>` : ''}</td></tr>`).join('')}</tbody></table>` : empty('No hay solicitudes', staff ? 'No hay notas de alta o baja de PID recibidas.' : 'Desde la ficha de un PID presentado, seleccioná «Solicitar alta o baja».', '', 'clipboard')}</div></section>`
  }
  function requestDetail(r) {
    modal(
      'Solicitud de ' + r.type,
      `<div class="kv"><strong>Proyecto</strong><span>${esc(projectName(r.projectId))}</span><strong>Integrante</strong><span>${esc(r.name)}</span><strong>Legajo / DNI</strong><span>${esc(r.identifier)}</span><strong>Rol</strong><span>${esc(r.role)}</span><strong>Fecha solicitada</strong><span>${dateStr(r.effectiveDate)}</span><strong>Estado</strong><span>${esc(r.status)}</span><strong>Nota referenciada</strong><span>${esc(r.noteFile || 'Sin archivo asociado')}</span><strong>Observaciones</strong><span>${esc(r.reviewNote || r.notes || '—')}</span></div>`,
      '<button class="btn" data-action="close-modal">Cerrar</button>'
    )
  }
  function processRequest(r) {
    if (!roleIs('secyt') || r.status !== 'Recibida') return;
    modal('Registrar tratamiento de solicitud', `<div class="info warn"><span class="info-icon">!</span><div>El estado <b>Registrada</b> actualiza la nómina solo en esta demo, como reflejo de una tramitación supuesta. No se generan autorizaciones institucionales.</div></div><p><b>${esc(r.type)}: ${esc(r.name)}</b> · ${esc(projectName(r.projectId))}</p><form id="process-request-form" data-id="${r.id}"><div class="field"><label>Resultado del tratamiento</label><select name="status"><option>Registrada</option><option>Observada</option></select></div><div class="field mt18"><label>Referencia / observaciones</label><textarea name="notes" rows="3" required maxlength="1200" placeholder="Fundamento, nota o verificación realizada"></textarea></div><button class="btn orange mt18" type="submit">Registrar tratamiento</button></form>`)
  }
  function saveProcessedRequest(f) {
    if (!roleIs('secyt')) return;
    const r = db.memberRequests.find(r => r.id === f.dataset.id);
    if (!r || r.status !== 'Recibida') return;
    const notes = f.elements.notes.value.trim();
    if (!notes) {
      notify('Agregá observaciones o referencia del trámite.');
      return
    }
    r.status = f.elements.status.value;
    r.reviewNote = notes;
    r.reviewDate = now();
    if (r.status === 'Registrada') {
      const p = db.projects.find(p => p.id === r.projectId);
      if (p) {
        p.members ??= [];
        if (r.type === 'Alta' && !p.members.some(m => m.identifier === r.identifier)) p.members.push({ name: r.name, identifier: r.identifier, role: r.role, email: r.email, effectiveDate: r.effectiveDate });
        if (r.type === 'Baja') p.members = p.members.filter(m => m.identifier !== r.identifier);
        p.history ??= [];
        p.history.push({ date: now(), action: r.type + ' de integrante registrada para demostración', person: r.name })
      }
    }
    save();
    closeModal();
    render();
    notify('Resultado del tratamiento guardado')
  }
  function convocatoriaPage() {
    if (!roleIs('secyt')) return help();
    const years = [...new Set(db.projects.map(p => p.convocatoria).filter(Boolean))].sort().reverse();
    return `${crumb('Convocatorias')}${head(
      'Listado de propuestas por convocatoria',
      'Preparación de un archivo consolidado para su eventual remisión a Rectorado.',
      `<button class="btn" data-action="export-call" ${years.length ? '' : 'disabled'}>${ico('download')} Exportar listado CSV</button>`,
      'MODELO DE ANÁLISIS · CU4 (SUPUESTO)'
    )}<div class="info warn"><span class="info-icon">!</span><div>El punto 4.6 solicita este caso de uso, pero el procedimiento exacto no pudo verificarse. Se filtran propuestas <b>presentadas</b> por convocatoria. El sistema <b>no envía</b> datos a Rectorado.</div></div><div class="panel panel-pad"><div class="fields"><div class="field"><label for="call-select">Convocatoria</label><select id="call-select">${years.map(y => `<option value="${esc(y)}">${esc(y)}</option>`).join('') || '<option>Sin convocatorias registradas</option>'}</select></div><div class="field"><label>Criterio de selección</label><input readonly value="PID presentados, excluye formulaciones sin presentar"></div></div><div class="mt18"><button class="btn orange" data-action="generate-call">${ico('file')} Generar listado</button></div><div id="list-preview" class="space-top"></div></div>`
  }
  function generateCall(exportOnly = false) {
    if (!roleIs('secyt')) return;
    const year = document.getElementById('call-select')?.value || '';
    const ps = db.projects.filter(p => p.convocatoria === year && submittedProject(p));
    if (!ps.length) {
      notify('No hay propuestas presentadas para esta convocatoria.');
      return
    }
    if (exportOnly) {
      const rows = [['Código', 'Título', 'Director', 'Convocatoria', 'Fecha de presentación'], ...ps.map(p => [p.codigo || '', p.nombre, p.director, p.convocatoria, p.submittedAt || p.created])];
      downloadFile(`Listado_PID_Convocatoria_${year}.csv`, rows.map(row => row.map(x => '"' + String(x ?? '').replace(/"/g, '""') + '"').join(';')).join('\r\n'), 'text/csv;charset=utf-8');
      return
    }
    document.getElementById('list-preview').innerHTML = `<div class="info success"><span class="info-icon">✓</span><div>Listado generado para la convocatoria <strong>${esc(year)}</strong>. Se encontraron <b>${ps.length}</b> propuestas presentadas. No se realizó un envío.</div></div><div class="table-wrap"><table class="table"><thead><tr><th>Código</th><th>Proyecto</th><th>Director</th><th>Presentación</th></tr></thead><tbody>${ps.map(p => `<tr><td>${esc(p.codigo || '—')}</td><td>${esc(p.nombre)}</td><td>${esc(p.director)}</td><td>${dateStr(p.submittedAt || p.created)}</td></tr>`).join('')}</tbody></table></div><button class="btn orange mt18" data-action="export-call">${ico('download')} Descargar CSV para revisión</button>`
  }
  function investigatorPage() {
    if (!roleIs('investigador')) return help();
    const p = db.investigatorProfiles[auth.email] || {};
    return `${crumb('Investigadores', 'Mi perfil')}${head('Mi perfil de investigación', 'Información académica declarada por el investigador para facilitar su identificación y participación.', '', 'PERFIL ACADÉMICO · PROPUESTA COMPLEMENTARIA')}<div class="info"><span class="info-icon">i</span><div>La UTN utiliza CVar o currículum estructurado para integrantes de PID. Este formulario almacena referencias en el navegador, <b>no verifica categoría</b> ni transfiere información a SAPCyT.</div></div><div class="panel panel-pad"><form id="investigator-form"><div class="sect-title">Datos personales y vinculación académica</div><div class="fields">${formInput('name', 'Nombre y apellido', p.name || 'Investigador de demostración', 'text', true)}${formInput('legajo', 'Legajo / DNI (referencial)', p.legajo || '')}${formInput('department', 'Facultad / Departamento', p.department || 'UTN San Francisco')}${formInput('category', 'Categoría declarada (no verificada)', p.category || 'Sin categoría informada')}${formInput('cvar', 'Enlace público a CVar / CV', p.cvar || '', 'url')}${formInput('email', 'Correo institucional', auth.email, 'email')}</div><div class="sect-title">Especialidad y antecedentes</div><div class="field"><label>Líneas de investigación de interés</label><textarea name="lines" rows="3" maxlength="900">${esc(p.lines || '')}</textarea></div><div class="field"><label>Publicaciones y antecedentes (referencias)</label><textarea name="publications" rows="3" maxlength="1400">${esc(p.publications || '')}</textarea></div><div class="field"><label>Actividades de investigación</label><textarea name="activities" rows="3" maxlength="1400">${esc(p.activities || '')}</textarea></div><button class="btn orange mt18" type="submit">${ico('save')} Guardar mi perfil</button></form></div><p class="text-sm muted mt18">Esta pantalla es una propuesta de interfaz, basada en la necesidad de gestionar investigadores y sus datos, sin afirmar que SeCyT solicite todos estos campos.</p>`
  }
  function saveInvestigator(f) {
    if (!roleIs('investigador')) return;
    const d = Object.fromEntries(new FormData(f));
    if (!d.name?.trim()) {
      notify('Ingresá el nombre.');
      return
    }
    db.investigatorProfiles[auth.email] = { ...d, updated: now() };
    save();
    render();
    notify('Perfil académico de demostración guardado')
  }
  function participationPage() {
    if (!roleIs('investigador')) return help();
    const own = db.projects.filter(p => (p.members || []).some(m => m.email?.toLowerCase() === auth.email.toLowerCase()));
    const interests = db.interests.filter(i => i.investigatorEmail === auth.email);
    return `${crumb('Investigadores', 'Mis participaciones')}${head('Participaciones e intereses', 'Consultá incorporaciones registradas a PID y manifestaciones de interés.', '', 'INVESTIGADOR · CONSULTA DE PARTICIPACIÓN')}${panel('Proyectos donde figuro como integrante', own.length ? `<ul class="list">${own.map(p => `<li><span class="doticon">${ico('layers')}</span><div><strong>${esc(p.nombre)}</strong><small>${esc(p.codigo || 'Sin código')} · Dirección ${esc(p.director)}</small></div><button class="btn mini" data-action="view-project" data-id="${p.id}">Ficha</button></li>`).join('')}</ul>` : empty('Sin participaciones registradas', 'La integración oficial requiere un trámite del director; un interés no equivale a alta.', '', 'users'))}<div class="space-top">${panel('Manifestaciones de interés (propuesta funcional)', interests.length ? `<ul class="list">${interests.map(i => `<li><span class="doticon">${ico('file')}</span><div><strong>${esc(projectName(i.projectId))}</strong><small>Registrado el ${dateStr(i.date)} · Sin efecto administrativo</small></div></li>`).join('')}</ul>` : empty('Sin manifestaciones', 'En la consulta de proyectos podés manifestar interés sin incorporarte formalmente.', '', 'book'))}</div>`
  }
  function interestProject(p) {
    if (!roleIs('investigador')) return;
    const old = db.interests.find(i => i.projectId === p.id && i.investigatorEmail === auth.email);
    if (old) {
      notify('Ya manifestaste interés por este PID.');
      return
    }
    db.interests.unshift({ id: id(), projectId: p.id, investigatorEmail: auth.email, date: now() });
    save();
    closeModal();
    go('participaciones');
    notify('Interés registrado solo en esta demostración; no crea una incorporación')
  }
  function researcherDirectory() {
    if (!roleIs('secyt')) return help();
    const all = Object.entries(db.investigatorProfiles);
    return `${crumb('Investigadores')}${head('Directorio de investigadores', 'Datos declarados para consultas y seguimiento académico. No se asignan categorías desde esta pantalla.', '', 'PERSONAL SeCyT · RF6')}${panel('Perfiles declarados', all.length ? `<table class="table"><thead><tr><th>Investigador</th><th>Departamento</th><th>Categoría declarada</th><th>CV</th></tr></thead><tbody>${all.map(([email, p]) => `<tr><td><strong>${esc(p.name || email)}</strong><small class="td-sub">${esc(email)}</small></td><td>${esc(p.department || '—')}</td><td>${esc(p.category || 'No indicada')} (no verificada)</td><td>${p.cvar ? '<span class="badge blue">Referencia registrada</span>' : '—'}</td></tr>`).join('')}</tbody></table>` : empty('Sin perfiles registrados', 'Ingresá como Investigador para cargar un perfil de ejemplo.', '', 'book'))}`
  }
  function groupRequestModal(g) {
    if (!roleIs('director') || g.ownerEmail !== auth.email || g.status !== 'Aprobada') return;
    modal(
      'Solicitar gestión del Grupo de I+D',
      `<div class="info"><span class="info-icon">i</span><div>RF7 · El director propone la gestión; SeCyT verifica y registra su resultado. No se cambia de manera automática el registro del grupo.</div></div><p><b>${esc(g.general.nombre)}</b></p><form id="group-request-form" data-id="${g.id}"><div class="fields"><div class="field"><label>Gestión solicitada</label><select name="type"><option>Incorporación de integrante</option><option>Baja de integrante</option><option>Cambio de director</option><option>Actualización de datos del grupo</option></select></div>${formInput('person', 'Nombre de integrante o nuevo director (si corresponde)')}${formInput('identifier', 'DNI / legajo (si corresponde)')}${formInput('role', 'Rol propuesto (si corresponde)')}${formInput('email', 'Correo electrónico de integrante (opcional)', '', 'email')}<div class="field full"><label>Motivo / detalle de la solicitud <span class="req">*</span></label><textarea name="details" rows="4" required maxlength="1400"></textarea></div></div><button type="submit" class="btn orange mt18">${ico('file')} Registrar solicitud</button></form>`,
      '',
      true
    )
  }
  function saveGroupRequest(f) {
    if (!roleIs('director')) return;
    const g = db.groups.find(g => g.id === f.dataset.id);
    if (!g || g.ownerEmail !== auth.email || g.status !== 'Aprobada') return;
    const d = Object.fromEntries(new FormData(f));
    if (!d.details?.trim()) {
      notify('Describí la gestión solicitada.');
      return
    }
    db.groupRequests.unshift({
      id: id(),
      groupId: g.id,
      ownerEmail: auth.email,
      type: d.type,
      person: d.person || '',
      identifier: d.identifier || '',
      role: d.role || '',
      email: d.email || '',
      details: d.details,
      status: 'Recibida',
      date: now()
    });
    save();
    closeModal();
    go('gestiones-grupos');
    notify('Gestión de grupo enviada a la bandeja de SeCyT (simulación)')
  }
  function groupManagementPage() {
    const staff = roleIs('secyt');
    const requests = db.groupRequests.filter(r => staff || r.ownerEmail === auth.email);
    return `${crumb('Gestión de grupos')}${head(staff ? 'Gestiones de grupos recibidas' : 'Mis gestiones de grupos', staff ? 'Solicitudes de incorporación, baja, cambio de dirección y actualización de datos.' : 'Solicitudes posteriores a la conformación del grupo.', '', 'GESTIÓN DE GRUPOS · RF7')}${stateNote()}${panel('Solicitudes', requests.length ? `<table class="table"><thead><tr><th>Grupo</th><th>Gestión</th><th>Presentada</th><th>Estado</th><th class="right">Acciones</th></tr></thead><tbody>${requests.map(r => `<tr><td>${esc(db.groups.find(g => g.id === r.groupId)?.general.nombre || '—')}</td><td>${esc(r.type)}${r.person ? `<small class="td-sub">${esc(r.person)}</small>` : ''}</td><td>${dateStr(r.date)}</td><td>${statusTag(r.status)}</td><td class="right"><button class="btn mini" data-action="view-group-request" data-id="${r.id}">Detalle</button>${staff && r.status === 'Recibida' ? ` <button class="btn mini orange" data-action="process-group-request" data-id="${r.id}">Tramitar</button>` : ''}</td></tr>`).join('')}</tbody></table>` : empty('No hay gestiones solicitadas', staff ? 'Aún no se recibieron gestiones de grupos.' : 'Desde la ficha de tu grupo aprobado podés presentar una gestión.', '', 'users'))}`
  }
  function groupRequestDetails(r) {
    modal('Gestión de grupo', `<div class="kv"><strong>Grupo</strong><span>${esc(db.groups.find(g => g.id === r.groupId)?.general.nombre || '—')}</span><strong>Operación</strong><span>${esc(r.type)}</span><strong>Persona</strong><span>${esc(r.person || '—')}</span><strong>Detalle</strong><span>${esc(r.details)}</span><strong>Estado</strong><span>${esc(r.status)}</span><strong>Observaciones de SeCyT</strong><span>${esc(r.reviewNote || 'Sin tratar')}</span></div>`)
  }
  function processGroupRequest(r) {
    if (!roleIs('secyt') || r.status !== 'Recibida') return;
    modal('Registrar resultado de gestión de grupo', `<div class="info warn"><span class="info-icon">!</span><div>La verificación y autorización son institucionales. El prototipo solo registra el resultado simulado y actualiza datos cuando corresponde.</div></div><p>${esc(r.type)} — ${esc(r.person || 'Grupo')}</p><form id="process-group-request-form" data-id="${r.id}"><div class="field"><label>Resultado registrado</label><select name="status"><option>Confirmada</option><option>Observada</option></select></div><div class="field mt18"><label>Referencia / observaciones</label><textarea name="notes" rows="4" required maxlength="1400"></textarea></div><button class="btn orange mt18" type="submit">Registrar resultado</button></form>`)
  }
  function saveProcessGroupRequest(f) {
    if (!roleIs('secyt')) return;
    const r = db.groupRequests.find(r => r.id === f.dataset.id);
    if (!r || r.status !== 'Recibida') return;
    const n = f.elements.notes.value.trim();
    if (!n) {
      notify('Agregá una referencia o explicación.');
      return
    }
    r.status = f.elements.status.value;
    r.reviewNote = n;
    r.reviewDate = now();
    const g = db.groups.find(g => g.id === r.groupId);
    if (g && r.status === 'Confirmada') {
      if (r.type === 'Incorporación de integrante' && r.person) {
        g.members.push({ id: id(), nombre: r.person, legajo: r.identifier, rol: r.role || 'Investigador/a', email: r.email })
      }
      if (r.type === 'Baja de integrante' && r.identifier) {
        g.members = g.members.filter(m => m.legajo !== r.identifier)
      }
      if (r.type === 'Cambio de director' && r.person) {
        g.director.nombre = r.person;
        g.director.legajo = r.identifier || g.director.legajo;
        g.director.email = r.email || g.director.email
      }
      if (r.type === 'Actualización de datos del grupo') {
        g.managementNotes = (g.managementNotes || []).concat({ date: now(), notes: r.details })
      }
      g.updated = now()
    }
    save();
    closeModal();
    render();
    notify('Resultado de la gestión guardado')
  }
  function helpByRole() {
    return `${crumb('Ayuda y alcance')}${head('Alcance del portal académico', 'Funciones diferenciadas por actor, con trazabilidad a los requisitos y casos de uso.', '', 'GUÍA DE LA DEMOSTRACIÓN')}<div class="split">${panel('Módulos según el perfil', `<ul class="list"><li><span class="doticon">${ico('clipboard')}</span><div><strong>Personal SeCyT</strong><small>RF1: resultados de grupos; RF4: registrar resoluciones de PID; verificar documentación, tramitar notas; CU4: listado por convocatoria (supuesto).</small></div></li><li><span class="doticon">${ico('users')}</span><div><strong>Director/a</strong><small>RF2 y RF3: propuestas de grupos y PID; RF7 y RF8: solicitudes de modificación de integrantes; CU3: rendiciones (supuesto).</small></div></li><li><span class="doticon">${ico('book')}</span><div><strong>Investigador/a</strong><small>RF5 y RF6: consultar información; CVar, antecedentes y manifestación de interés como funcionalidades propuestas.</small></div></li></ul>`)}${panel('Información importante', `<div class="info warn"><span class="info-icon">!</span><div><b>Prototipo sin integración con UTN.</b> No hay autenticación real, expedientes, homologaciones automáticas, ni envíos a Rectorado.</div></div><p class="text-sm muted">Los formularios basados en fuentes complementarias se simplificaron con finalidad académica. Se conserva localmente el nombre de los PDF seleccionados, no su contenido. Cada rol comparte el mismo repositorio de demostración dentro de este navegador.</p><button class="btn full" data-action="seed-demo">${ico('bolt')} Cargar datos ficticios para probar los perfiles</button><button class="btn red full mt10" data-action="clear-data">${ico('trash')} Limpiar datos locales</button>`)}</div><div class="space-top">${panel('Criterios de diseño', `<div class="notice"><b>No confundir resultado con decisión.</b> La homologación de PID corresponde a instancias institucionales, y SeCyT registra la resolución recibida. El Director no consulta un tablero global con aprobaciones de proyectos ajenos. Las altas y bajas requieren una solicitud formal.</div><div class="notice mt10"><b>Información pendiente de validación.</b> Rendiciones de PID, generación del listado de convocatoria, detalles de permisos y perfil del investigador se han representado como propuestas de análisis o supuestos.</div><p class="text-sm muted mt18">Referencias consultadas: entrevistas SeCyT del 18 y 25 de agosto de 2026; SRS y UML del TP; disposición SCyT 0006/2026; información publicada por SeCyT UTN San Francisco sobre SAPCyT y altas/bajas de integrantes PID.</p>`)}</div>`
  }

  function render() {
    if (!auth) {
      document.getElementById('app').innerHTML = loginScreen();
      return
    }
    document.getElementById('app').innerHTML = shell();
    const v = document.getElementById('view');
    v.innerHTML = page === 'inicio' ? dash() : page === 'grupos' ? groups() : page === 'wizard' ? wizard() : page === 'proyectos' ? projects() : page === 'rendiciones' ? renditions() : page === 'consultas' ? consultations() : page === 'reportes' ? reports() : page === 'solicitudes' ? requestsPage() : page === 'gestiones-grupos' ? groupManagementPage() : page === 'convocatorias' ? convocatoriaPage() : page === 'perfil' ? investigatorPage() : page === 'participaciones' ? participationPage() : page === 'investigadores' ? researcherDirectory() : help();
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function go(p) {
    if (!auth) return render();
    if (!allowedPages().includes(p)) {
      notify('Tu perfil no tiene habilitado ese módulo en la demostración.');
      return
    }
    page = p;
    document.body.classList.remove('show-sidebar');
    if (['grupos', 'proyectos'].includes(p)) searchTerm = '';
    render()
  }
  function showError(messages) {
    const box = document.getElementById('wizard-error');
    if (!box) return;
    box.style.display = 'block';
    box.className = 'form-error';
    box.innerHTML = `<strong>Revisá los siguientes datos:</strong><ul>${messages.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    box.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }
  function validate(n) {
    const g = group();
    const er = [];
    if (n === 1) {
      if (!g.general.nombre.trim()) er.push('Ingresá la denominación del grupo.');
      if (!g.general.objetivo.trim()) er.push('Indicá el objetivo general.');
      if (!g.general.fecha) er.push('Seleccioná una fecha de solicitud.');
      if (!g.general.facultad) er.push('Seleccioná la Facultad Regional.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g.general.correo)) er.push('Ingresá un correo de contacto válido.')
    }
    if (n === 2) {
      if (!g.director.nombre.trim()) er.push('Ingresá el nombre del director propuesto.');
      if (!g.director.legajo.trim()) er.push('Indicá la identificación del director.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g.director.email)) er.push('Ingresá el correo del director.');
      if (!g.members.length) er.push('Agregá al menos un integrante para esta simulación.')
    }
    if (n === 4 && !g.accepted) er.push('Confirmá que revisaste los datos de la propuesta.');
    return er
  }
  function updateGroupField(target) {
    if (!canCreateGroup()) return;
    const g = group();
    if (!g) return;
    const p = target.dataset.field?.split('.');
    if (!p || p.length !== 2 || !g[p[0]]) return;
    g[p[0]][p[1]] = target.value;
    g.updated = now();
    save()
  }
  function next() {
    if (!canCreateGroup()) return;
    const er = validate(step);
    if (er.length) {
      showError(er);
      return
    }
    const g = group();
    step = Math.min(4, step + 1);
    g.step = step;
    save();
    render()
  }
  function previous() {
    if (!canCreateGroup()) return;
    step = Math.max(1, step - 1);
    render()
  }
  function submitGroup() {
    if (!canCreateGroup()) return;
    const er = [...validate(1), ...validate(2), ...validate(4)];
    if (er.length) {
      showError(er);
      return
    }
    const g = group();
    const max = db.groups.filter(x => x.code?.startsWith(`GI-${new Date().getFullYear()}-`)).map(x => parseInt(x.code.split('-')[2], 10) || 0).reduce((a, b) => Math.max(a, b), 0);
    g.code = `GI-${new Date().getFullYear()}-${String(max + 1).padStart(3, '0')}`;
    g.status = 'Presentada';
    g.updated = now();
    g.step = 4;
    save();
    page = 'wizard';
    render();
    notify(`Presentación simulada registrada: ${g.code}`)
  }
  function downloadFile(name, content, mime) {
    const blob = new Blob([content], { type: mime }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.style.display = 'none';
    document.body.append(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove()
    }, 1000)
  }
  function jsonExport(g) {
    downloadFile(`SeCyT_Propuesta_${g.code || g.general.acronimo || 'borrador'}.json`, JSON.stringify({ ...g, disclaimer: 'PROTOTIPO: sin presentación institucional. Adjuntos: solo metadatos.' }, null, 2), 'application/json')
  }
  function exportCsv() {
    const rows = [
      ['Tipo', 'Código', 'Nombre', 'Estado', 'Responsable'],
      ...db.groups.map(g => ['Grupo', g.code, g.general.nombre, g.status, g.director.nombre]),
      ...db.projects.map(p => ['Proyecto', p.codigo, p.nombre, p.status, p.director])
    ];
    const v = rows.map(x => x.map(y => `"${String(y ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n');
    downloadFile('SeCyT_Registros_Demostracion.csv', '\ufeff' + v, 'text/csv;charset=utf-8')
  }
  function modal(title, body, footer = '', wide = false) {
    document.getElementById('overlay-root').innerHTML = `<div class="modal-back"><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><h2>${esc(title)}</h2><button type="button" class="xbtn" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="modal-content">${body}</div>${footer ? `<div class="modal-actions">${footer}</div>` : ''}</div></div>`
  }
  function closeModal() {
    document.getElementById('overlay-root').innerHTML = ''
  }
  function formInput(key, label, value = '', type = 'text', required = false) {
    return `<div class="field"><label for="modal_${key}">${esc(label)}${required ? ' <span class="req">*</span>' : ''}</label><input id="modal_${key}" name="${key}" type="${type}" value="${esc(value)}" ${required ? 'required' : ''} maxlength="180"></div>`
  }
  function openMember(idMember = '') {
    if (!canCreateGroup()) return;
    const g = group();
    if (!g) return;
    const m = g.members.find(v => v.id === idMember) || { id: '', nombre: '', legajo: '', rol: 'Investigador/a', departamento: '', email: '' };
    modal(m.id ? 'Editar integrante' : 'Agregar integrante', `<form id="member-form" data-id="${esc(m.id)}"><div class="fields">${formInput('nombre', 'Nombre y apellido', m.nombre, 'text', true)}${formInput('legajo', 'Legajo o DNI', m.legajo, 'text', true)}<div class="field"><label for="modal_rol">Rol propuesto <span class="req">*</span></label><select id="modal_rol" name="rol">${roles.map(r => `<option ${r === m.rol ? 'selected' : ''}>${r}</option>`).join('')}</select></div>${formInput('departamento', 'Departamento o área', m.departamento)}${formInput('email', 'Correo electrónico', m.email, 'email')}</div><div class="mt18 right"><button type="submit" class="btn orange">${ico('check')} ${m.id ? 'Guardar cambios' : 'Incorporar integrante'}</button></div></form>`)
  }
  function addMemberForm(f) {
    if (!canCreateGroup()) return;
    const g = group();
    const data = Object.fromEntries(new FormData(f));
    const { nombre, legajo, rol, departamento, email } = data;
    if (!nombre.trim() || !legajo.trim()) {
      notify('Nombre y legajo son obligatorios.');
      return
    }
    if (g.members.some(m => m.legajo.trim().toLowerCase() === legajo.trim().toLowerCase() && m.id !== f.dataset.id)) {
      notify('Ya existe un integrante con ese identificador.');
      return
    }
    if (f.dataset.id) {
      const m = g.members.find(x => x.id === f.dataset.id);
      if (m) Object.assign(m, data)
    } else g.members.push({ ...data, id: id() });
    g.updated = now();
    save();
    closeModal();
    render();
    notify('Integrante guardado')
  }
  function addProjectModal() {
    return projectFormNew()
  }
  function saveProject(f) {
    return saveProjectNew(f)
  }
  function addRenditionModal() {
    const opts = ownProjects().map(p => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('');
    modal('Registrar gasto de PID (simulación)', `<div class="info warn"><span class="info-icon">!</span><div>Supuesto de análisis del CU3: el registro no equivale a aprobación ni reintegro. Se conservan únicamente los datos y el nombre del comprobante seleccionado.</div></div><form id="rendition-form"><div class="fields"><div class="field full"><label>Proyecto <span class="req">*</span></label><select name="projectId" required>${db.projects.length ? opts : '<option value="">No hay proyectos: creá uno primero</option>'}</select></div>${formInput('concept', 'Concepto de gasto', '', 'text', true)}<div class="field"><label>Categoría referencial</label><select name="category"><option>Insumos</option><option>Equipamiento</option><option>Servicios</option><option>Traslados</option><option>Otros</option></select></div>${formInput('amount', 'Importe (ARS)', '', 'number', true)}${formInput('date', 'Fecha', today(), 'date', true)}<div class="field full"><label>Comprobante (opcional, PDF)</label><input type="file" name="comprobante" accept="application/pdf,.pdf"></div></div><div class="mt18 right"><button class="btn orange" type="submit">${ico('save')} Registrar gasto</button></div></form>`)
  }
  function saveRendition(f) {
    if (!canAddExpense()) return;
    const d = new FormData(f);
    let amount = Number(d.get('amount'));
    if (!ownProjects().some(p => p.id === String(d.get('projectId'))) || !d.get('concept')?.trim() || !(amount > 0)) {
      notify('Seleccioná un proyecto, un concepto y un importe mayor a cero.');
      return
    }
    const file = f.querySelector('input[type=file]').files[0];
    if (file && (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf') || file.size > 10 * 1024 * 1024)) {
      notify('El comprobante debe ser PDF de hasta 10 MB.');
      return
    }
    db.renditions.unshift({
      id: id(),
      projectId: String(d.get('projectId')),
      concept: String(d.get('concept')),
      category: String(d.get('category')),
      amount,
      date: String(d.get('date')),
      fileName: file?.name || '',
      created: now()
    });
    save();
    closeModal();
    go('rendiciones');
    notify('Gasto registrado en la demostración')
  }

  function reviewGroup(g) {
    if (!canReviewGroup() || g.status !== 'Presentada') return;
    modal('Registrar resultado de evaluación', `<div class="info"><span class="info-icon">i</span><div><strong>RF1 · Análisis funcional.</strong> El personal SeCyT registra el resultado de la solicitud. Este formulario simula la evaluación; no concede autorizaciones institucionales.</div></div><p><strong>${esc(g.general.nombre || 'Propuesta sin nombre')}</strong> · ${esc(g.code || 'Sin código')}</p><form id="review-form" data-id="${esc(g.id)}"><div class="field"><label for="review-result">Resultado de la evaluación</label><select name="result" id="review-result" required><option value="Aprobada">Aprobada</option><option value="Denegada">Denegada</option><option value="Observada">Observada</option></select></div><div class="field mt18"><label for="review-notes">Observaciones / fundamento</label><textarea id="review-notes" name="notes" rows="4" maxlength="1200" placeholder="Indicá las observaciones correspondientes"></textarea><small class="hint">Obligatorias cuando se observa o deniega una solicitud.</small></div><div class="right mt18"><button class="btn orange" type="submit">${ico('check')} Registrar resultado simulado</button></div></form>`)
  }
  function submitReview(f) {
    if (!canReviewGroup()) return;
    const g = db.groups.find(x => x.id === f.dataset.id);
    if (!g || g.status !== 'Presentada') return;
    const result = f.elements.result.value, notes = f.elements.notes.value.trim();
    if (result !== 'Aprobada' && !notes) {
      notify('Indicá las observaciones al observar o denegar.');
      return
    }
    g.review = { result, notes, date: now(), by: auth.email };
    g.status = result;
    g.updated = now();
    save();
    closeModal();
    go('grupos');
    notify('Resultado de evaluación registrado localmente')
  }
  function groupModal(g) {
    modal(
      'Detalle de propuesta',
      `<div class="info ${g.status === 'Presentada' ? 'success' : ''}"><span class="info-icon">i</span><div>Estado: <strong>${esc(g.status)}</strong>. Este registro no ha sido enviado a una institución.</div></div>${summary(g)}<div class="mt18 text-sm"><strong>Código:</strong> ${esc(g.code || 'Sin asignar')}</div>`,
      `<button class="btn" data-action="close-modal">Cerrar</button><button class="btn orange" data-action="export-group" data-id="${g.id}">${ico('download')} Exportar JSON</button>`,
      true
    )
  }
  function projectModal(p) {
    return projectDetailsNew(p)
  }
  function seed() {
    if (!auth) return;
    if (!confirm('¿Agregar registros FICTICIOS para probar los tres perfiles? No se eliminan datos existentes.')) return;
    const g = makeGroup();
    g.ownerEmail = accounts.director.email;
    demoValues(g);
    g.code = `GI-DEMO-${new Date().getFullYear()}-${String(db.groups.length + 1).padStart(3, '0')}`;
    g.status = 'Presentada';
    db.groups.unshift(g);
    const g2 = makeGroup();
    g2.ownerEmail = accounts.director.email;
    demoValues(g2);
    g2.general.nombre = 'Grupo de Energías y Automatización';
    g2.code = `GI-DEMO-${new Date().getFullYear()}-${String(db.groups.length + 2).padStart(3, '0')}`;
    g2.status = 'Aprobada';
    db.groups.unshift(g2);
    const p1 = {
      id: id(),
      nombre: 'Monitoreo inteligente de procesos industriales',
      codigo: 'PID-UTN-DEMO-01',
      director: 'Dirección de demostración',
      convocatoria: '2026',
      area: 'Sistemas de Información',
      objetivo: 'Desarrollar un sistema de monitoreo de procesos industriales.',
      status: 'Presentado',
      ownerEmail: accounts.director.email,
      submittedAt: now(),
      created: now(),
      docStatus: 'Pendiente de revisión',
      members: [],
      history: []
    };
    const p2 = {
      id: id(),
      nombre: 'Analítica de datos aplicada a la energía',
      codigo: 'PID-UTN-DEMO-02',
      director: 'Dirección de demostración',
      convocatoria: '2026',
      area: 'Ingeniería y Tecnología',
      objetivo: 'Analizar datos de consumo energético.',
      status: 'Homologado',
      ownerEmail: accounts.director.email,
      submittedAt: now(),
      created: now(),
      docStatus: 'Documentación completa',
      resolution: { result: 'Homologado', reference: 'RESOLUCIÓN-FICTICIA-002', date: now(), notified: true },
      members: [{ name: 'Investigador de demostración', identifier: 'L-DEMO', role: 'Investigador/a', email: accounts.investigador.email }],
      history: []
    };
    db.projects.unshift(p1, p2);
    db.memberRequests.unshift({
      id: id(),
      projectId: p2.id,
      ownerEmail: accounts.director.email,
      type: 'Alta',
      name: 'Investigadora nueva de ejemplo',
      identifier: 'DNI-DEMO-123',
      role: 'Investigadora',
      email: 'nuevo@demo.utn.edu.ar',
      effectiveDate: today(),
      notes: 'Solicitud de alta de demostración',
      status: 'Recibida',
      date: now(),
      noteFile: 'nota_alta_ejemplo.pdf'
    });
    db.investigatorProfiles[accounts.investigador.email] ??= {
      name: 'Investigador de demostración',
      department: 'UTN San Francisco',
      category: 'No verificada',
      lines: 'Sistemas inteligentes, ciencia de datos',
      cvar: '',
      publications: '',
      activities: ''
    };
    db.renditions.unshift({ id: id(), projectId: p2.id, concept: 'Insumos de laboratorio (ejemplo)', category: 'Insumos', amount: 18900, date: today(), fileName: 'comprobante_de_ejemplo.pdf', created: now() });
    save();
    render();
    notify('Registros de ejemplo cargados para los tres perfiles')
  }
  function deleteItem(type, idValue) {
    const isGroup = type === 'groups';
    const names = { groups: 'propuesta', projects: 'proyecto', renditions: 'gasto' };
    if (!confirm(`¿Eliminar este registro de ${names[type]}? La acción no se puede deshacer.`)) return;
    db[type] = db[type].filter(v => v.id !== idValue);
    save();
    render();
    notify('Registro eliminado')
  }
  const app = document.getElementById('app');
  app.addEventListener('click', e => {
    const b = e.target.closest('[data-action],[data-nav]');
    if (!b) return;
    if (b.hasAttribute('data-nav')) {
      e.preventDefault();
      go(b.dataset.nav);
      return
    }
    const action = b.dataset.action;
    const v = b.dataset.id;
    if (!auth && !['select-role', 'fill-login', 'toggle-pass'].includes(action)) return;
    switch (action) {
      case 'select-role':
        {
          if (accounts[b.dataset.role]) {
            selectedRole = b.dataset.role;
            render()
          }
          break
        }
      case 'fill-login':
        {
          const a = accounts[selectedRole];
          document.getElementById('login-email').value = a.email;
          document.getElementById('login-password').value = 'Demo2026';
          document.getElementById('login-error').hidden = true;
          break
        }
      case 'toggle-pass':
        {
          const p = document.getElementById('login-password');
          if (p) p.type = p.type === 'password' ? 'text' : 'password';
          break
        }
      case 'logout':
        logout();
        break;
      case 'review-group':
        {
          const g = db.groups.find(x => x.id === v);
          if (g) reviewGroup(g);
          break
        }
      case 'menu':
        document.body.classList.toggle('show-sidebar');
        break;
      case 'new-group':
        {
          if (!canCreateGroup()) {
            notify('Solo el perfil Director puede registrar grupos en esta demostración.');
            break
          }
          const g = makeGroup();
          db.groups.unshift(g);
          activeGroup = g.id;
          step = 1;
          page = 'wizard';
          save();
          render();
          break
        }
      case 'open-group':
        {
          const g = visibleGroups().find(g => g.id === v);
          if (!g) break;
          activeGroup = g.id;
          step = g.step || 1;
          page = 'wizard';
          if (!canCreateGroup() || g.status !== 'Borrador') {
            page = 'wizard'
          }
          render();
          break
        }
      case 'new-project':
      case 'add-project':
        if (canCreateProject()) addProjectModal(); else notify('Tu perfil no puede formular proyectos en la demostración.');
        break;
      case 'add-rendition':
        if (canAddExpense()) addRenditionModal(); else notify('Este registro está habilitado para el perfil Director en la demostración.');
        break;
      case 'next':
        next();
        break;
      case 'previous':
        previous();
        break;
      case 'jump-step':
        {
          const dest = Number(b.dataset.step);
          if (dest <= step) {
            step = dest;
            render()
          } else notify('Avanzá con Siguiente para validar cada etapa.');
          break
        }
      case 'save-draft':
        save();
        notify('Borrador guardado en este navegador');
        break;
      case 'cancel-wizard':
        go('grupos');
        break;
      case 'fill-example':
        {
          if (group() && confirm('¿Reemplazar los datos de este borrador por datos ficticios de ejemplo?')) {
            demoValues(group());
            save();
            render();
            notify('Datos ficticios cargados')
          }
        }
        break;
      case 'add-member':
        openMember();
        break;
      case 'edit-member':
        openMember(v);
        break;
      case 'remove-member':
        if (confirm('¿Quitar al integrante del borrador?')) {
          const g = group();
          g.members = g.members.filter(x => x.id !== v);
          save();
          render()
        }
        break;
      case 'upload-doc':
        {
          const inp = document.querySelector(`[data-doc-input="${b.dataset.key}"]`);
          inp?.click();
          break
        }
      case 'remove-doc':
        delete group().docs[b.dataset.key];
        save();
        render();
        break;
      case 'submit-group':
        submitGroup();
        break;
      case 'export-group':
        {
          const g = db.groups.find(x => x.id === v);
          if (g) jsonExport(g);
          break
        }
      case 'delete-group':
        if (canCreateGroup() && db.groups.some(g => g.id === v && g.status === 'Borrador' && (!g.ownerEmail || g.ownerEmail === auth.email))) deleteItem('groups', v);
        break;
      case 'delete-project':
        if (roleIs('director') && db.projects.some(p => p.id === v && ownsProject(p) && p.status === 'Formulado')) deleteItem('projects', v);
        break;
      case 'delete-rendition':
        if (canAddExpense()) deleteItem('renditions', v);
        break;
      case 'view-project':
        {
          const p = db.projects.find(x => x.id === v);
          if (p) projectModal(p);
          break
        }
      case 'export-csv':
        exportCsv();
        notify('CSV generado');
        break;
      case 'seed-demo':
        seed();
        break;
      case 'clear-data':
        if (confirm('Se eliminarán TODOS los registros almacenados por esta demostración en este navegador. ¿Continuar?')) {
          db = { groups: [], projects: [], renditions: [], memberRequests: [], groupRequests: [], interests: [], investigatorProfiles: {}, proposalLists: [], activities: [] };
          save();
          activeGroup = null;
          go('inicio');
          notify('Datos del prototipo eliminados')
        }
        break;
      case 'do-search':
        {
          queryTerm = document.getElementById('global-search')?.value || '';
          render();
          break
        }
      case 'group-manage':
        {
          const g = db.groups.find(x => x.id === v);
          if (g) groupRequestModal(g);
          break
        }
      case 'view-group-request':
        {
          const r = db.groupRequests.find(x => x.id === v);
          if (r && (roleIs('secyt') || r.ownerEmail === auth.email)) groupRequestDetails(r);
          break
        }
      case 'process-group-request':
        {
          const r = db.groupRequests.find(x => x.id === v);
          if (r) processGroupRequest(r);
          break
        }
      case 'view-member-request':
        {
          const r = db.memberRequests.find(x => x.id === v);
          if (r && (roleIs('secyt') || r.ownerEmail === auth.email)) requestDetail(r);
          break
        }
      case 'process-member-request':
        {
          const r = db.memberRequests.find(x => x.id === v);
          if (r) processRequest(r);
          break
        }
      case 'request-pid-change':
        {
          const p = db.projects.find(x => x.id === v);
          if (p) memberRequestModal(p);
          break
        }
      case 'edit-project':
        {
          const p = db.projects.find(x => x.id === v);
          if (ownsProject(p) && ['Formulado', 'Observado'].includes(p.status)) projectFormNew(p);
          break
        }
      case 'submit-project':
        submitProject(v);
        break;
      case 'check-project-docs':
        {
          const p = db.projects.find(x => x.id === v);
          if (p) projectDocsModal(p);
          break
        }
      case 'review-project':
        {
          const p = db.projects.find(x => x.id === v);
          if (p) projectReviewModal(p);
          break
        }
      case 'generate-call':
        generateCall(false);
        break;
      case 'export-call':
        generateCall(true);
        break;
      case 'interest':
        {
          const p = db.projects.find(x => x.id === v);
          if (p && visibleProjects().some(x => x.id === p.id)) interestProject(p);
          break
        }
      default:
        break

    }
  });
  app.addEventListener('submit', e => {
    if (e.target.id === 'login-form') {
      e.preventDefault();
      login(e.target)
    } else if (e.target.id === 'investigator-form') {
      e.preventDefault();
      saveInvestigator(e.target)
    }
  });
  app.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset.field) {
      updateGroupField(el);
      return
    }
    if (el.id === 'doc-notes') {
      const g = group();
      if (g) {
        g.docNotes = el.value;
        g.updated = now();
        save()
      }
    }
  });
  app.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.field) {
      updateGroupField(el);
      return
    }
    if (el.dataset.docInput) {
      const f = el.files[0];
      if (!f) return;
      if (!f.name.toLowerCase().endsWith('.pdf') && f.type !== 'application/pdf') {
        notify('Elegí un archivo PDF.');
        el.value = '';
        return
      }
      if (f.size > 10 * 1024 * 1024) {
        notify('El archivo supera el límite ilustrativo de 10 MB.');
        el.value = '';
        return
      }
      const g = group();
      g.docs[el.dataset.docInput] = { name: f.name, size: f.size };
      g.updated = now();
      save();
      render();
      notify('Se registró el nombre del PDF; el archivo no se guarda ni se envía');
      return
    }
    if (el.id === 'accept') {
      const g = group();
      g.accepted = el.checked;
      save();
      return
    }
    if (el.id === 'projects-filter') {
      projectFilter = el.value;
      render();
      return
    }
    if (el.id === 'groups-filter') {
      listFilter = el.value;
      render();
      return
    }
    if (el.id === 'projects-filter') {
      projectFilter = el.value;
      render();
      return
    }
  });
  app.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.id === 'global-search') {
      e.preventDefault();
      queryTerm = e.target.value;
      render()
    }
  });

  app.addEventListener('input', e => {
    if (e.target.id === 'groups-search' || e.target.id === 'projects-search') {
      const val = e.target.value, which = e.target.id;
      searchTerm = val;
      const a = e.target.selectionStart;
      render();
      const el = document.getElementById(which);
      if (el) {
        el.focus();
        el.setSelectionRange(a, a)
      }
    }
  });
  const overlay = document.getElementById('overlay-root');
  overlay.addEventListener('click', e => {
    if (e.target.classList.contains('modal-back')) closeModal();
    const b = e.target.closest('[data-action]');
    if (!b) return;
    if (b.dataset.action === 'close-modal') closeModal();
    if (b.dataset.action === 'export-group') {
      const g = db.groups.find(x => x.id === b.dataset.id);
      if (g) jsonExport(g)
    }
    if (b.dataset.action === 'group-manage') {
      const g = db.groups.find(x => x.id === b.dataset.id);
      if (g) groupRequestModal(g)
    }
    if (b.dataset.action === 'request-pid-change') {
      const p = db.projects.find(x => x.id === b.dataset.id);
      if (p) memberRequestModal(p)
    }
    if (b.dataset.action === 'edit-project') {
      const p = db.projects.find(x => x.id === b.dataset.id);
      if (p && ownsProject(p) && ['Formulado', 'Observado'].includes(p.status)) projectFormNew(p)
    }
    if (b.dataset.action === 'interest') {
      const p = db.projects.find(x => x.id === b.dataset.id);
      if (p) interestProject(p)
    }
  });
  overlay.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    if (f.id === 'member-form') addMemberForm(f);
    if (f.id === 'project-form') saveProject(f);
    if (f.id === 'rendition-form') saveRendition(f);
    if (f.id === 'review-form') submitReview(f);
    if (f.id === 'project-docs-form') saveProjectDocs(f);
    if (f.id === 'project-review-form') saveProjectReview(f);
    if (f.id === 'member-request-form') saveMemberRequest(f);
    if (f.id === 'process-request-form') saveProcessedRequest(f);
    if (f.id === 'group-request-form') saveGroupRequest(f);
    if (f.id === 'process-group-request-form') saveProcessGroupRequest(f)
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal()
  });
  render();
})();