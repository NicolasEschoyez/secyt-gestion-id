# Arquitectura y alcance del prototipo SeCyT

Este repositorio presenta un **prototipo académico estático**, no un sistema institucional operativo. La información utilizada es ficticia y sirve para demostrar los procesos modelados.

## Componentes

| Ruta | Función |
| --- | --- |
| `docs/index.html` | Entrada HTML, estilos y módulo principal. |
| `docs/css/styles.css` | Diseño de interfaz y adaptación visual. |
| `docs/js/app.js` | Vistas, eventos, formularios y flujo de la aplicación. |
| `docs/js/modules/config.js` | Perfiles, opciones, menú y símbolos de interfaz. |
| `docs/js/modules/helpers.js` | Escapado de texto, fechas, moneda, identificadores e íconos. |
| `docs/assets/` | Recursos gráficos de la demo. |
| `docs/capturas/` | Capturas para documentar la interfaz. |
| `documentacion/` | Informe final, especificación y diagramas BPMN/UML. |
| `demo-sin-instalar.html` | Versión autónoma para distribución; no es la fuente principal de mantenimiento. |

## Flujo

1. `index.html` carga `app.js` como módulo ECMAScript.
2. `app.js` importa configuración y utilidades.
3. El usuario selecciona un perfil ficticio: **Director**, **Personal SeCyT** o **Investigador**.
4. La navegación y los formularios muestran y modifican datos de demostración, con permisos simulados por perfil.

## Datos y límites

- `localStorage`: registros de prueba guardados únicamente en el navegador local.
- `sessionStorage`: perfil seleccionado para la sesión.
- No existe backend, API, base de datos central, autorización de servidor ni integración real con SeCyT.
- Las credenciales de ejemplo no protegen información. **Nunca ingresar datos personales ni información institucional sensible.**

## Calidad y publicación

- **GitHub Actions:** comprueba sintaxis, estructura y pruebas de interfaz.
- **Playwright:** comprueba inicio de sesión, navegación y rechazo de credenciales inválidas mediante Chromium.
- **GitHub Pages:** publica `docs/` como sitio estático.
- Las pruebas son funcionales de demostración: **no equivalen a una auditoría de seguridad ni validación institucional**.

La extracción de `config.js` y `helpers.js` reduce responsabilidades del archivo central sin reescribir las operaciones de negocio. Las vistas y controladores permanecen en `app.js` para una refactorización posterior guiada por pruebas. Los documentos académicos originales se conservan como material histórico sin modificaciones a su contenido.
