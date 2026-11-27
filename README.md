<div align="center">

<img src="docs/assets/portada-readme.svg" width="100%" alt="Portada del proyecto SeCyT: gestión de proyectos y grupos de I+D"/>

# SeCyT · Gestión de proyectos y grupos de I+D

**Proyecto integrador de Análisis de Sistemas de Información**  
Ingeniería en Sistemas de Información · UTN Facultad Regional San Francisco · 2026

![Proyecto académico](https://img.shields.io/badge/Proyecto-acad%C3%A9mico-24364B?style=flat-square)
![BPMN](https://img.shields.io/badge/Modelado-BPMN-0F766E?style=flat-square)
![UML](https://img.shields.io/badge/An%C3%A1lisis-UML-4F46E5?style=flat-square)
![Frontend](https://img.shields.io/badge/Prototipo-HTML%20%7C%20CSS%20%7C%20JavaScript-EA580C?style=flat-square)

**De entrevistas y relevamiento de procesos a modelos de análisis y un prototipo web interactivo.**

[![Ver demostración](https://img.shields.io/badge/Ver%20demostraci%C3%B3n-Abrir%20prototipo-0F766E?style=for-the-badge&logo=githubpages&logoColor=white)](https://nicolaseschoyez.github.io/secyt-gestion-id/)

</div>

> **Aviso importante — proyecto académico no oficial.** Se elaboró como propuesta para la asignatura Análisis de Sistemas de Información. No es un sistema implementado ni operado por SeCyT/UTN. La información del prototipo es ficticia, el acceso es simulado y no existe una base de datos ni una autenticación institucional reales.

![Vista de listado de grupos de I+D](docs/capturas/listado-grupos.png)

## 01 · El problema

El trabajo analiza la gestión de **proyectos de Investigación y Desarrollo (PID)** y **grupos de I+D** en el ámbito de la Secretaría de Ciencia y Tecnología (SeCyT) de la UTN Facultad Regional San Francisco.

Durante el relevamiento se identificaron dificultades asociadas a información distribuida entre planillas y sistemas, duplicación de registros y actualizaciones manuales. El objetivo fue **comprender los procedimientos existentes y especificar una solución propuesta**, sin asumir que reemplazaría sistemas institucionales en uso.

## 02 · Desarrollo del proyecto

Desarrollé el análisis del sistema desde el relevamiento de necesidades y procesos hasta la elaboración de modelos y un prototipo web interactivo.

| Etapa | Entregable | Qué documenta |
| --- | --- | --- |
| Relevamiento | Entrevistas y análisis de documentación | Actores, procesos, reglas y necesidades |
| Modelo de negocio | [Vistas externas](documentacion/diagramas/vistas-externas/) | Seis procesos identificados; dos seleccionados como clave |
| Modelo de procesos | [BPMN de grupos](documentacion/diagramas/bpmn/bpmn-gestion-grupos-id.png) y [BPMN de proyectos](documentacion/diagramas/bpmn/bpmn-gestion-proyectos-pid.png) | Flujo de actividades, decisiones y comunicaciones |
| Requerimientos | [Informe técnico (PDF)](documentacion/informe-final.pdf) | Alcance, requisitos funcionales y no funcionales, y decisiones de análisis |
| Modelo de requisitos | [Casos de uso](documentacion/diagramas/uml/) y [diagrama de clases](documentacion/diagramas/uml/diagrama-de-clases.png) | Funciones, actores y estructura conceptual de información |
| Modelo de análisis | [Diagramas de comunicación y secuencia](documentacion/diagramas/modelo-analisis/) | Interacciones de cuatro casos de uso |
| Prototipado | [Portal web](docs/) y [capturas](docs/capturas/) | Experiencia de interacción por perfil de usuario |

### Procesos seleccionados

- **Gestión de proyectos de I+D:** desde la apertura de convocatorias y la formulación de propuestas hasta la comunicación de resoluciones y el seguimiento.
- **Gestión de grupos de I+D:** solicitud de conformación, revisión, comunicación del resultado y operaciones posteriores de gestión.

### Perfiles considerados

| Perfil | Responsabilidad representada en el análisis |
| --- | --- |
| Personal de SeCyT | Registra resultados y resoluciones institucionales, consulta y gestiona trámites administrativos. |
| Director/a | Presenta solicitudes y propuestas de PID o grupos, y gestiona integrantes mediante los procedimientos previstos. |
| Investigador/a | Consulta información de proyectos y grupos y su participación, según el alcance propuesto. |

La resolución institucional corresponde a las autoridades competentes: **el sistema propuesto registra o comunica la decisión, no la toma automáticamente**.

## 03 · Prototipo interactivo

El portal permite recorrer una **demostración de interfaz con perfiles diferenciados**, formularios guiados y datos de ejemplo.

<div align="center">
<table>
<tr>
<td width="50%"><img src="docs/capturas/registro-01-datos-generales.png" alt="Registro de grupo: datos generales" /></td>
<td width="50%"><img src="docs/capturas/registro-02-director-integrantes.png" alt="Registro de grupo: director e integrantes" /></td>
</tr>
<tr>
<td align="center"><sub>Registro de grupos · Datos generales</sub></td>
<td align="center"><sub>Registro de grupos · Director e integrantes</sub></td>
</tr>
<tr>
<td><img src="docs/capturas/registro-03-documentacion.png" alt="Registro de grupo: documentación" /></td>
<td><img src="docs/capturas/registro-04-confirmacion.png" alt="Registro de grupo: confirmación" /></td>
</tr>
<tr>
<td align="center"><sub>Documentación</sub></td>
<td align="center"><sub>Revisión y confirmación</sub></td>
</tr>
</table>
</div>

[Ver las seis capturas](docs/capturas/) · [Abrir vista de detalle de grupo](docs/capturas/detalle-grupo.png)

### Ejecutarlo en tu computadora

1. Descargá el repositorio desde **Code → Download ZIP** y extraé el contenido.
2. Para usar la versión sin instalación, abrí [`demo-sin-instalar.html`](demo-sin-instalar.html) directamente con el navegador.
3. Para ejecutar el código fuente modularizado, abrí una terminal en la raíz del repositorio y ejecutá `python -m http.server 8000 --directory docs`. Después entrá a `http://localhost:8000`.
4. Seleccioná **Personal SeCyT**, **Director** o **Investigador**.
5. Usá el botón **Completar** o la clave `Demo2026` para probar los módulos habilitados según el perfil.

**Funcionamiento:** frontend estático desarrollado con HTML, CSS y JavaScript. Los registros de prueba se guardan en el almacenamiento local de ese navegador (`localStorage`); la selección de sesión usa `sessionStorage`. No hay API, servidor, base de datos compartida ni credenciales reales. **No ingreses información personal o institucional sensible.**

[Arquitectura y límites del prototipo](ARQUITECTURA.md) · [Pruebas automatizadas](tests/perfiles.spec.js) · [Historial de versiones](CHANGELOG.md)

### Organización del código

El código del prototipo se mantiene separado por responsabilidad para facilitar su lectura y mantenimiento:

```text
docs/
├── index.html          # Entrada del portal
├── css/
│   └── styles.css      # Presentación visual
├── js/
│   ├── app.js          # Vistas y lógica del portal
│   └── modules/
│       ├── config.js   # Perfiles y catálogos
│       └── helpers.js  # Utilidades compartidas
├── assets/             # Recursos gráficos
└── capturas/           # Imágenes para la documentación
```

El archivo [`demo-sin-instalar.html`](demo-sin-instalar.html) es una **copia autocontenida para distribución**, no el código fuente que se mantiene y edita. Las funciones de acceso y persistencia siguen siendo simuladas.

Las pruebas en `tests/` verifican navegación de los tres perfiles con Playwright y se ejecutan automáticamente mediante GitHub Actions.

### Demostración publicada con GitHub Pages

La versión web se publica desde la carpeta `docs/` de la rama `main`:

**[Abrir el prototipo interactivo de SeCyT](https://nicolaseschoyez.github.io/secyt-gestion-id/)**

El despliegue se actualiza desde GitHub Pages cuando se publican cambios en el repositorio. El portal es una demostración académica sin autenticación ni base de datos institucional.

## 04 · Requisitos y modelos de análisis

El informe desarrolla **ocho requisitos funcionales (RF1–RF8)** relativos al registro de resultados y solicitudes, formulación de proyectos, consultas y gestión de integrantes. También analiza requisitos no funcionales de usabilidad, permisos, trazabilidad, acceso, disponibilidad y otros criterios.

Los cuatro casos de uso desarrollados en el modelo de análisis fueron:

1. Registrar la formulación de un proyecto de I+D — [comunicación](documentacion/diagramas/modelo-analisis/cu1-comunicacion-formulacion-pid.png).
2. Registrar una propuesta de conformación de un grupo de I+D — [comunicación](documentacion/diagramas/modelo-analisis/cu2-comunicacion-propuesta-grupo.png).
3. Registrar la rendición de gastos relacionados con un PID — [secuencia](documentacion/diagramas/modelo-analisis/cu3-secuencia-rendicion-gastos.png).
4. Generar un listado de propuestas para una convocatoria — [secuencia](documentacion/diagramas/modelo-analisis/cu4-secuencia-listado-convocatoria.png).

> Los casos de uso 3 y 4 son ampliaciones del modelo de análisis solicitadas en la asignatura; **no forman parte de RF1–RF8 como requisitos confirmados**.

**Diagramas principales:**

- [BPMN · Gestión de proyectos de I+D](documentacion/diagramas/bpmn/bpmn-gestion-proyectos-pid.png)
- [BPMN · Gestión de grupos de I+D](documentacion/diagramas/bpmn/bpmn-gestion-grupos-id.png)
- [Casos de uso · Grupos](documentacion/diagramas/uml/casos-de-uso-grupos.png)
- [Casos de uso · Proyectos](documentacion/diagramas/uml/casos-de-uso-proyectos.png)
- [Modelo general de clases](documentacion/diagramas/uml/diagrama-de-clases.png)
- [Índice completo de anexos](documentacion/README.md)

## 05 · Herramientas utilizadas

- **Análisis de sistemas:** entrevistas, relevamiento, identificación de procesos y especificación de requerimientos (SRS).
- **Modelado:** BPMN y UML (casos de uso, clases, comunicación y secuencia).
- **Prototipado:** HTML5, CSS3 y JavaScript, sin dependencias para ejecutar el portal.
- **Presentación de resultados:** informe técnico, diagramas, descripciones de casos de uso y capturas de pantalla.

---

<div align="center">
<sub>Proyecto académico · UTN Facultad Regional San Francisco · 2026 · Demostración no oficial</sub>
</div>
