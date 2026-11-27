// Perfiles, opciones y recursos visuales compartidos.
export const accounts = {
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
export const steps = ['Datos generales', 'Director e integrantes', 'Documentación', 'Confirmación'];
export const roles = ['Investigador/a', 'Becario/a', 'Graduado/a', 'Personal de apoyo'];
export const areas = ['Ingeniería y Tecnología', 'Ciencias Exactas', 'Ciencias Sociales', 'Energía y Ambiente', 'Tecnología Industrial', 'Otra'];
export const documentTypes = [
    { key: 'solicitud', label: 'Nota de solicitud', desc: 'Solicitud de conformación del grupo de investigación.' },
    { key: 'plan', label: 'Plan de trabajo', desc: 'Objetivos, actividades y resultados esperados.' },
    { key: 'cvdir', label: 'Antecedentes del director', desc: 'CV o información curricular de la dirección propuesta.' },
    { key: 'cvintegrantes', label: 'Antecedentes de integrantes', desc: 'Información curricular de las personas propuestas.' },
    { key: 'otros', label: 'Otros documentos', desc: 'Avales u otra documentación complementaria.' }
  ];
export const symbols = {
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
export const menu = [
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
