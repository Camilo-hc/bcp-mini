# Contexto de desarrollo · bcp-mini

**Corte del 24 de diciembre de 2026** · [Implementación de referencia en GitHub](https://github.com/Camilo-hc/bcp-mini/commit/bc2354d)

## Objetivo del proyecto

Proyecto educativo de preparación para la práctica profesional
en Motorola Solutions, centrado en el desarrollo de una versión
simplificada de APP BCP CHILE para la gestión de continuidad
operacional BCP/DRP.

El plan de práctica fue aprobado por la universidad.

ISO 22301:2019 se utiliza como referencia de estudio.
El prototipo utiliza exclusivamente datos ficticios.

El objetivo principal es adquirir experiencia práctica con las
tecnologías y conceptos que se utilizarán durante la práctica
profesional.

## Metodología de aprendizaje

- Primero teoría y después práctica guiada.
- Sin glosarios ni desafíos autónomos.
- Aprendizaje mediante construcción progresiva del proyecto.
- Explicar el razonamiento detrás de cada decisión técnica.
- Evitar entregar toda la implementación de una sola vez.
- Esperar resultados o capturas antes de avanzar entre etapas.
- Relacionar los conocimientos con las actividades de la práctica.
- Analizar los errores y comprender sus causas.
- Priorizar la comprensión sobre la velocidad de implementación.
- Actualizar la documentación al finalizar cada clase.
- Respaldar los avances en GitHub cuando corresponda.

## Entorno de desarrollo

| Herramienta | Configuración |
|---|---|
| Sistema operativo | Windows |
| Terminal | Windows PowerShell 5.1 |
| Editor | Visual Studio Code |
| Frontend | React + TypeScript |
| Herramienta de compilación | Vite 8.4.4 |
| PWA | vite-plugin-pwa 2.0.0 |
| Automatización | n8n Cloud |
| Almacenamiento remoto | Google Sheets |
| Autorización de Google | OAuth 2.0 |
| Navegador | Google Chrome |
| Control de versiones | Git y GitHub |
| Rama principal | main |

Ruta local del proyecto:

```text
C:\Users\cahc2\Local\Proyectos\bcp-mini
```

Repositorio:

https://github.com/Camilo-hc/bcp-mini

La instancia de n8n Cloud utiliza un periodo de prueba limitado.
Se deben priorizar las actividades que requieren esta plataforma
antes de que termine el periodo gratuito.

## Punto de partida para la próxima sesión

El recorrido completo **React → n8n → Google Sheets** fue
probado desde el navegador con un incidente de Providencia.

La escritura quedó confirmada y el manejo de errores HTTP
200, 400 y 500 fue probado durante las sesiones anteriores.

La aplicación también fue compilada y probada como PWA en
Windows. Se confirmó el funcionamiento offline de la interfaz,
la navegación y la consulta de incidentes estáticos.

El envío de incidentes continúa dependiendo de una conexión
a Internet.

La lista inicial sigue leyendo un archivo estático.

Para reproducir el entorno, consultar el [README](README.md).

**Próximo objetivo de aprendizaje:** identificadores únicos,
idempotencia y prevención de incidentes duplicados.

Actualmente, un incidente nuevo puede desaparecer del panel
después de recargar la aplicación aunque permanezca almacenado
en Google Sheets.

Si la lista vuelve a tener cuatro ejemplos, el siguiente ID
calculado volverá a ser `INC-05`.

## Avance de las cuatro clases

| Día | Trabajo realizado | Evidencia |
|---|---|---|
| Lunes 21 | HTTP, JSON, webhooks, PowerShell, preparación de campos y validaciones en n8n. | Respuestas HTTP 200 y 400 para entradas válidas e inválidas. |
| Martes 22 | Integración del formulario React con n8n, TypeScript, fetch, variables de entorno y manejo de errores. | [77645b4](https://github.com/Camilo-hc/bcp-mini/commit/77645b4) |
| Miércoles 23 | OAuth 2.0, Google Sheets, persistencia, error HTTP 500, recuperación del servicio, diagnóstico de CORS e integración End-to-End. | [24b6321](https://github.com/Camilo-hc/bcp-mini/commit/24b6321) y [889ce3a](https://github.com/Camilo-hc/bcp-mini/commit/889ce3a) |
| Jueves 24 | Arquitectura PWA, Manifest, Service Worker, Workbox, estrategias de caché, compilación, instalación y pruebas offline. | Apertura en Windows, navegación offline, simulación móvil y comprobación de pérdida de datos del formulario. |

## Arquitectura actual

```mermaid
flowchart TD
    A[Usuario] --> B[React + TypeScript]
    B --> C[Service Worker]
    C --> D[Cache Storage]
    D --> E[Recursos estáticos]
    D --> F[incidentes.json]
    B --> G[Servicio HTTP fetch]
    G --> H[Webhook n8n]
    H --> I[Validación de datos]
    I --> J[Google Sheets]
    J --> K[Respuesta HTTP]
    K --> B
```

## Cómo circulan los datos

```mermaid
flowchart TD
    A[Formulario React] --> B[Webhook POST]
    B --> C[Edit Fields]
    C --> D{Campos y RTO válidos}
    D -->|No| E[Error validación 400]
    D -->|Sí| F{Switch}
    F -->|Desconocida| G[Error severidad 400]
    F -->|Severidad permitida| H[Guardar incidente]
    H -->|Success| I[Respuesta exitosa 200]
    H -->|Error| J[Error almacenamiento 500]
```

El [workflow](n8n/workflows/recepcion-incidentes.json) tiene
nueve nodos. Las cuatro salidas válidas del Switch convergen
en un solo nodo de Google Sheets.

### Frontend

- [IncidentForm.tsx](app/src/components/IncidentForm.tsx)
  calcula el ID con el total visible más uno.
- El estado `enviando` limita envíos simultáneos en esa
  instancia del formulario.
- La aplicación incorpora el incidente localmente después
  de recibir la confirmación de n8n.
- Los campos del formulario utilizan `useState`.
- Los datos ingresados no cuentan con persistencia local.
- [n8n.ts](app/src/services/n8n.ts) obtiene la URL desde
  `VITE_N8N_WEBHOOK_URL`.
- El servicio transforma `Crítica` en `critica` y envía
  siete campos.
- Comprueba el estado HTTP y el valor de `ok`.
- [App.tsx](app/src/App.tsx) combina `nuevos` e `iniciales`.
- Reintentar la carga sustituye los incidentes iniciales.
- Recargar toda la página reinicia ambos estados y vuelve
  a consultar `/data/incidentes.json`.

### n8n

- `Webhook` recibe solicitudes HTTP POST.
- `Edit Fields` normaliza la severidad y crea `recibidoEn`
  mediante `$now.toISO()`.
- El nodo `If` comprueba seis textos obligatorios y un RTO
  mayor que cero.
- Una severidad vacía falla en el nodo If.
- Una cadena como `urgente` llega al Switch.
- El Switch acepta `critica`, `alta`, `media` y `baja`.
- `Guardar incidente` utiliza `append` y `autoMapInputData`.
- En caso de error, la respuesta recupera el ID mediante
  `$('Edit Fields').first().json.id`.
- La implementación actual presupone un incidente por solicitud.

## Qué se conserva en Google Sheets

La hoja de cálculo utiliza los siguientes encabezados:

```text
id	sitio	tipo	severidad	descripcion	tecnico	rtoMin	recibidoEn
```

| Campo | Descripción |
|---|---|
| id | Identificador del incidente |
| sitio | Sitio afectado |
| tipo | Tipo de incidente |
| severidad | Severidad normalizada |
| descripcion | Descripción del incidente |
| tecnico | Técnico responsable |
| rtoMin | Objetivo de recuperación en minutos |
| recibidoEn | Fecha y hora generadas por n8n |

El rol de quien reporta y el técnico responsable son datos
distintos. El primero no viaja actualmente en el POST.

Para reconstruir un [Incidente](app/src/types/bcp.ts) desde
Google Sheets habrá que resolver cómo obtener:

- `reportadoPor`
- `estado`
- `minutosTranscurridos`

También será necesario convertir las severidades al formato
utilizado por la interfaz.

Seleccionar un rol en el formulario tampoco acredita la
identidad de una persona. La autenticación y el control
de acceso todavía están pendientes.

## Pruebas manuales del 23 de diciembre

| Entrada | Resultado observado | Comprobación |
|---|---|---|
| INC-002, alta, 60 min | 200 | Fila visible en Sheets. |
| INC-003, critica, 60 min | 200 | Segunda fila visible. |
| INC-004, urgente | 400 · SEVERIDAD_INVALIDA | Sin fila nueva. |
| INC-005, RTO de -30 min | 400 · DATOS_INVALIDOS | Sin fila nueva. |
| INC-006, técnico con espacios | 400 · DATOS_INVALIDOS | Sin fila nueva. |
| INC-007, pestaña inexistente | 500 · ERROR_ALMACENAMIENTO | Respuesta controlada con el ID original. |
| INC-008, media, 120 min | 500 y luego 200 | Se restableció el mapeo automático. Falta comprobar el conteo exacto de filas de este ID. |
| React, Providencia, baja, 180 min | Envío confirmado | Se observó la ejecución en n8n y la fila en Sheets tras corregir la URL. |

Estas pruebas corresponden al flujo de trabajo de la sesión.

Queda pendiente probar una instalación nueva desde la copia
sin credenciales del repositorio.

## Clase del 24 de diciembre · PWA

### Conocimientos estudiados

- Arquitectura de Progressive Web Apps.
- Diferencias entre aplicaciones web, PWA y aplicaciones nativas.
- Web App Manifest.
- Service Workers y ejecución mediante eventos.
- Ciclo de vida de un Service Worker.
- Cache Storage.
- Precaching y Runtime Caching.
- Estrategias Cache First, Network First y Network Only.
- Workbox.
- Compilación de producción.
- Diferencias entre desarrollo y preview.
- Compresión gzip.
- Cache busting mediante hashes.
- Navegación offline con React Router.
- Persistencia de datos y limitaciones de useState.
- Introducción conceptual a IndexedDB.

### Configuración actual de la PWA

Archivo de configuración:

[vite.config.ts](app/vite.config.ts)

| Propiedad | Configuración |
|---|---|
| Nombre | APP BCP CHILE |
| Nombre corto | BCP Chile |
| Idioma | es |
| Start URL | / |
| Scope | / |
| Display | standalone |
| Theme color | #0f172a |
| Background color | #0f172a |
| Iconos | 192x192 y 512x512 |
| Modo de generación | generateSW |
| Registro | autoUpdate |
| cleanupOutdatedCaches | true |
| clientsClaim | true |
| skipWaiting | true |
| navigateFallback | /index.html |

El patrón de precaché incluye recursos JS, CSS, HTML, ICO,
PNG, SVG y JSON.

También existe una estrategia NetworkFirst configurada para
`/data/incidentes.json`, con una caché denominada
`bcp-datos-incidentes`, un máximo de cinco entradas y una
expiración configurada de 24 horas.

Su aplicación efectiva queda pendiente de verificación por
un posible solapamiento con el precaché.

### Compilación y ejecución

Desde el directorio `app/`:

```powershell
npm run build
npm run preview
```

Resultado de la compilación realizada durante la clase:

```text
vite v8.4.4
30 modules transformed
built in 391ms

PWA v2.0.0
mode      generateSW
precache  12 entries (291.82 KiB)

files generated
  dist/sw.js
  dist/workbox-e4022e15.js
```

El archivo JavaScript principal presentó un tamaño de
271.16 kB y un tamaño estimado de 85.40 kB con gzip.

Dirección utilizada durante las pruebas:

```text
http://localhost:4173/
```

### Pruebas realizadas en Chrome DevTools

- Inspección del Manifest.
- Verificación de nombre, colores, iconos y modo standalone.
- Verificación del registro del Service Worker.
- Comprobación de instalación y activación.
- Observación del Service Worker en ejecución y en reposo.
- Inspección de Cache Storage.
- Simulación de pérdida de conexión mediante Offline.
- Simulación de pantalla móvil de 400 × 595 píxeles.
- Apertura de la PWA instalada en Windows.

### Resultados de las pruebas offline

| Prueba | Resultado |
|---|---|
| Recargar el panel principal | Correcto |
| Recuperar estilos CSS | Correcto |
| Ejecutar React | Correcto |
| Consultar los cuatro incidentes estáticos | Correcto |
| Visualizar indicadores RTO | Correcto |
| Navegar al detalle de INC-01 | Correcto |
| Recargar directamente el detalle | Correcto |
| Abrir el formulario | Correcto |
| Completar el formulario | Correcto |
| Enviar un incidente sin conexión | Failed to fetch |
| Conservar campos después del error | Correcto en los campos observados |
| Recargar el formulario después del error | Pérdida de los datos ingresados |
| Sincronización automática | No implementada |
| Apertura como aplicación en Windows | Correcto |
| Instalación en celular físico | No verificada |

### Prueba de incidente sin conexión

Se utilizaron datos ficticios para provocar un fallo controlado.

| Campo | Valor |
|---|---|
| Sitio | Estación Rural Atacama |
| Tipo | Corte de energía |
| Severidad | Crítica |
| RTO | 60 minutos |
| Reportado por | Tecnico |

El intento de envío mostró el mensaje `Failed to fetch`.

Los campos visibles conservaron sus valores después del error.

Posteriormente se recargó la ruta `/nuevo` manteniendo el modo
Offline. Los campos visibles volvieron a sus valores iniciales.

Se comprobó que el estado del formulario almacenado mediante
`useState` no proporciona persistencia entre recargas.

### Recursos observados en Cache Storage

1. Archivo CSS principal.
2. Archivo JavaScript principal.
3. `incidentes.json`.
4. `favicon.svg`.
5. `icons.svg`.
6. `index.html`.
7. `manifest.webmanifest`.
8. `pwa-192x192.png`.
9. `pwa-512x512.png`.
10. `registerSW.js`.

### Hallazgos técnicos

- La compilación informó 12 entradas de precaché y Chrome
  mostró 10. La causa exacta queda pendiente de investigar.
- `incidentes.json` aparece en el precaché de Workbox.
- No apareció la caché personalizada `bcp-datos-incidentes`.
- Existe un posible solapamiento entre el precaché y la
  estrategia NetworkFirst.
- El Manifest no tiene un identificador explícito.
  Chrome utiliza start_url para calcular la identidad.
- El indicador NOC/SOC Activo no representa el estado real
  de conectividad.
- El formulario utiliza useState sin persistencia local.
- El mensaje Failed to fetch puede aparecer ante diferentes
  problemas de comunicación, incluyendo CORS y desconexión.
- La instalación en un dispositivo móvil físico no fue probada.
- No se modificó el código fuente de la aplicación durante
  esta sesión.

### Conclusión de la clase

Una aplicación PWA puede funcionar sin conexión y aun así
perder información ingresada por el usuario.

El almacenamiento de recursos mediante Cache Storage permite
recuperar la interfaz y los datos estáticos disponibles.

La persistencia de formularios, el almacenamiento de incidentes
pendientes y la sincronización requieren implementaciones
adicionales.

Para una aplicación de continuidad operacional es importante
informar al usuario sobre el estado de conectividad, la
antigüedad de los datos y el resultado real de cada envío.

## Diagnóstico para futuras pruebas

| Señal | Qué revisar primero |
|---|---|
| 404 en PowerShell con webhook-test | Activar Execute workflow antes de cada solicitud de prueba. |
| 404 con el webhook de producción | Verificar la URL y que el workflow esté publicado. |
| Failed to fetch en React | Revisar conectividad, URL, solicitud OPTIONS, CORS y configuración de DevTools. |
| columns.schema con defineBelow | Revisar la pestaña y restablecer Map Automatically. Comprobar los ocho encabezados, especialmente descripcion. |
| 500 después de enviar datos válidos | Consultar la salida Error de Guardar incidente. Verificar el ID en la hoja antes de reenviar. |
| Aplicación desactualizada | Revisar la versión compilada, Service Worker y Cache Storage. |
| Datos desaparecen al recargar React | Revisar useState y el origen de los datos iniciales. |
| Datos antiguos sin conexión | Revisar la estrategia de caché y la última actualización disponible. |
| PWA no disponible durante desarrollo | Comprobar el modo de ejecución y utilizar build y preview. |

El 23 de diciembre se detectó un problema de comunicación
relacionado con el uso de la URL temporal del webhook.

Cambiar a la URL publicada en `app/.env.local` y reiniciar
Vite resolvió el bloqueo observado.

Para repetir un fallo controlado de almacenamiento, utilizar
un borrador de prueba con una pestaña inexistente.

Evitar publicar ese cambio.

Al restaurar la pestaña, comprobar el modo de mapeo y ejecutar
una prueba válida.

## Estado general del proyecto

| Funcionalidad | Estado |
|---|---|
| React + TypeScript | Implementado |
| Listado de incidentes estáticos | Implementado |
| Detalle de incidentes | Implementado |
| Formulario de incidentes | Implementado |
| Indicadores RTO con datos estáticos | Implementado |
| Servicio HTTP mediante fetch | Implementado |
| Variables de entorno | Implementado |
| Webhook n8n | Implementado |
| Validación de datos | Implementado |
| Validación de severidad | Implementado |
| Manejo HTTP 200, 400 y 500 | Implementado |
| OAuth 2.0 con Google Sheets | Implementado |
| Escritura en Google Sheets | Implementado |
| Integración End-to-End | Probada |
| PWA | Implementada |
| Service Worker | Implementado |
| Consulta offline de datos estáticos | Probada |
| Apertura de PWA en Windows | Probada |
| Diseño móvil | Probado mediante simulación |
| Identificadores únicos | Pendiente |
| Idempotencia | Pendiente |
| Lectura desde Google Sheets | Pendiente |
| Persistencia de borradores | Pendiente |
| Sincronización offline | Pendiente |
| Google Drive | Pendiente |
| Notificaciones automáticas | Pendiente |
| Backend con Node.js | Pendiente |
| Autenticación | Pendiente |
| RBAC | Pendiente |
| Gemini API | Pendiente |
| Looker Studio | Pendiente |
| Pruebas automatizadas | Pendiente |

## Siguiente práctica guiada

### Tema principal

Identificadores únicos, idempotencia y prevención de incidentes
duplicados.

### Problema actual

El identificador de un incidente se genera a partir del número
de incidentes visibles en la aplicación.

```typescript
totalIncidentes + 1
```

Después de recargar React, los incidentes agregados localmente
desaparecen del estado y la lista vuelve a cargar los cuatro
ejemplos estáticos.

Esto permite reutilizar identificadores que podrían existir
previamente en Google Sheets.

Además, si Google Sheets almacena un incidente y la respuesta
no llega al navegador, un reintento podría generar una fila
duplicada.

### Desarrollo propuesto de la clase

1. Explicar la diferencia entre un identificador único y un
   contador basado en registros visibles.
2. Comprender el concepto de UUID.
3. Comprender el concepto de idempotencia.
4. Analizar las consecuencias de los reintentos HTTP.
5. Reproducir el problema actual utilizando datos ficticios.
6. Registrar un incidente y anotar su identificador.
7. Recargar React y comparar el listado con Google Sheets.
8. Revisar cómo se calcula el identificador actual.
9. Decidir dónde generar el identificador.
10. Definir cómo conservarlo durante un reintento.
11. Diseñar un mecanismo para detectar solicitudes previamente
    procesadas.
12. Implementar la solución progresivamente.
13. Realizar pruebas positivas y negativas.
14. Actualizar documentación y respaldar los cambios.

### Criterios de aceptación

- Dos incidentes distintos deben conservar identificadores
  distintos, incluso después de recargar la aplicación.
- Un reintento del mismo incidente debe conservar su identidad.
- Repetir el mismo envío debe dejar una sola fila almacenada.
- Los incidentes válidos deben seguir almacenándose correctamente.
- Las validaciones existentes deben mantenerse operativas.
- Los errores deben continuar generando respuestas controladas.

## Plan de trabajo pendiente

El proyecto está adelantado respecto al plan de estudio
original en automatización e integración con Google Sheets.

Las siguientes prioridades son orientativas y podrán ajustarse
según el tiempo disponible y la vigencia de n8n Cloud.

### Prioridad 1 · Integridad de datos

- Identificadores únicos.
- UUID.
- Idempotencia.
- Prevención de duplicados.
- Gestión de reintentos.

### Prioridad 2 · Integraciones con n8n Cloud

- Recuperar incidentes almacenados en Google Sheets.
- Implementar un flujo de lectura.
- Mostrar registros remotos al recargar React.
- Integración con Google Drive.
- Creación de carpetas o documentos por incidente.
- Notificaciones automáticas.
- Google Chat u otros canales disponibles.
- Exportación y respaldo seguro de workflows.

### Prioridad 3 · Backend y control de acceso

- Fundamentos de Node.js.
- Construcción de una API.
- Separación entre frontend y backend.
- Validaciones del lado del servidor.
- Autenticación.
- Autorización.
- Control de acceso basado en roles (RBAC).
- Protección de credenciales y secretos.

### Prioridad 4 · Inteligencia artificial y análisis

- Fundamentos de Gemini API.
- Generación de borradores de informes de cierre.
- Análisis de causa raíz (RCA).
- Validación humana de resultados.
- Integración con documentos.
- Looker Studio.
- Indicadores de continuidad operacional.
- Monitoreo territorial del cumplimiento RTO.

### Mejoras futuras de la PWA

- Persistencia de borradores mediante IndexedDB.
- Almacenamiento de incidentes pendientes.
- Sincronización controlada al recuperar conectividad.
- Indicador de conexión.
- Fecha de última actualización.
- Mensajes de error comprensibles para usuarios de terreno.
- Revisión de estrategias de caché.
- Identificador explícito del Manifest.
- Revisión de iconos adaptativos.
- Pruebas en dispositivos móviles físicos.
- Pruebas automatizadas.

## Comandos habituales

### Abrir el proyecto

```powershell
Set-Location "C:\Users\cahc2\Local\Proyectos\bcp-mini"
code .
git status
```

### Ejecutar durante el desarrollo

```powershell
Set-Location "C:\Users\cahc2\Local\Proyectos\bcp-mini\app"
npm run dev
```

### Verificar el código

```powershell
npm run lint
npm run build
```

### Probar la PWA compilada

```powershell
npm run build
npm run preview
```

### Revisar cambios antes del respaldo

Desde la raíz del repositorio:

```powershell
git status
git diff --stat
git diff --check
```

### Revisar historial reciente

```powershell
git log --oneline -10
```

## Control del respaldo

La revisión de `889ce3a` detectó referencias de Google en el
JSON publicado.

La copia corregida elimina las referencias a la credencial,
al documento y a la instancia, conserva el esquema y deja el
flujo desactivado.

El commit de corrección fue:

[ad1776b](https://github.com/Camilo-hc/bcp-mini/commit/ad1776b)

Un commit posterior puede corregir la rama actual, pero las
revisiones antiguas conservan sus datos.

Antes de volver a exportar, comprobar los permisos del documento
en Google Drive.

Mantener fuera del repositorio:

- Credenciales.
- Tokens OAuth.
- Claves API.
- Identificadores privados de Google.
- URLs privadas de webhooks.
- Datos fijados de ejecuciones de n8n.
- Archivos de entorno locales.
- Información confidencial de Motorola.
- Datos operacionales reales.

Desde la raíz del repositorio, revisar el JSON que se incluirá
en el commit después de ejecutar git add.

```powershell
$ruta = 'n8n/workflows/recepcion-incidentes.json'
$contenido = git show ":$ruta" | Out-String
($contenido | ConvertFrom-Json).nodes.Count
$contenido | Select-String -Quiet 'googleSheetsOAuth2Api|docs\.google\.com|instanceId|webhookId|cachedResultUrl'
git diff --cached --stat
```

Para la versión actual del workflow, el conteo esperado es 9
y la búsqueda debe devolver False.

Revisar también el diff, especialmente los datos fijados,
las expresiones y cualquier referencia privada que no detecte
la búsqueda automática.

El conteo esperado deberá actualizarse cuando se incorporen
nuevos nodos al workflow.