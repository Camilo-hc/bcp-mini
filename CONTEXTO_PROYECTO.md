# Contexto de desarrollo · bcp-mini

**Actualizado el 26 de diciembre de 2026** · Clase 5 · Commit funcional local `958a484`.

**Próxima sesión:** clase 6, idempotencia de la escritura en Google Sheets desde n8n. Primero comprobar qué ocurre cuando el webhook recibe dos veces el mismo incidente. La lectura del historial desde React viene después.

[Instrucciones de instalación](README.md) · [Formulario](app/src/components/IncidentForm.tsx) · [Servicio HTTP](app/src/services/n8n.ts) · [Workflow exportado](n8n/workflows/recepcion-incidentes.json)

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

### Trabajo en dos computadores

| Equipo | Raíz del repositorio en PowerShell |
|---|---|
| Laptop | `$HOME\Local\Proyectos\bcp-mini` |
| Segundo PC | `$HOME\Documents\Proyectos\bcp-mini` |

En el segundo PC se usaron Node.js 22.15.0 y npm 10.9.2. PowerShell bloqueó `npm.ps1`. Los comandos `npm.cmd` funcionaron sin modificar la política de ejecución. La URL de producción se configuró en `app/.env` y Git confirmó que la ignora. En la laptop se usó `app/.env.local`.

Cada equipo necesita su propia configuración local. Las variables `VITE_*` llegan al navegador. Mantener las credenciales de Google en n8n.

Repositorio: https://github.com/Camilo-hc/bcp-mini

## Punto de partida para la próxima sesión

1. Comprobar el estado de Git en el equipo activo. El último resultado compartido mostró `958a484` en el segundo PC y `35d78c6` en `origin/main`. Confirmar la publicación del código y la documentación antes de cambiar de equipo.
2. Revisar la vigencia de n8n Cloud. El 26 de diciembre el panel mostraba seis días restantes. La fecha exacta de vencimiento sigue sin confirmar. Priorizar la integración y el respaldo de los flujos.
3. Abrir el workflow publicado `02-webhook-incidente` y revisar el nodo **Guardar incidente**. La versión probada añade una fila por solicitud válida mediante `Append Row`.
4. Retomar desde la [práctica de la clase 6](#siguiente-práctica-guiada). Trabajar con datos ficticios y conservar el flujo publicado mientras se ensaya el cambio.

**Resultado clave de la clase 5.** El navegador reutilizó el UUID después de un fallo offline. Solo el reintento llegó a almacenarse. Falta comprobar el caso en que el primer envío también llegó al servidor.

**Lectura actual.** React sigue cargando cuatro ejemplos desde `/data/incidentes.json`. Al recargar se pierden los registros locales de la sesión. Las filas ya almacenadas permanecen en Sheets.

## Avance de las cinco clases

| Día | Trabajo realizado | Evidencia |
|---|---|---|
| Lunes 21 | HTTP, JSON, webhooks, PowerShell, preparación de campos y validaciones en n8n. | Respuestas HTTP 200 y 400 para entradas válidas e inválidas. |
| Martes 22 | Integración del formulario React con n8n, TypeScript, fetch, variables de entorno y manejo de errores. | [77645b4](https://github.com/Camilo-hc/bcp-mini/commit/77645b4) |
| Miércoles 23 | OAuth 2.0, Google Sheets, persistencia, error HTTP 500, recuperación del servicio, diagnóstico de CORS e integración End-to-End. | [24b6321](https://github.com/Camilo-hc/bcp-mini/commit/24b6321) y [889ce3a](https://github.com/Camilo-hc/bcp-mini/commit/889ce3a) |
| Jueves 24 | Arquitectura PWA, Manifest, Service Worker, Workbox, estrategias de caché, compilación, instalación y pruebas offline. | Apertura en Windows, navegación offline, simulación móvil y comprobación de pérdida de datos del formulario. |
| Viernes 25 y sábado 26 | UUID v4, reintentos, `useRef` y pruebas P01–P06. | Commit `958a484`. Mismo ID tras desconexión y nuevo ID para otro incidente. |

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
  valida los campos y genera `INC-${crypto.randomUUID()}` cuando `idPendiente.current` es `null`. La prop `totalIncidentes` se eliminó de `IncidentForm` y `App`.
- `useRef` conserva el ID entre renderizaciones. El éxito lo libera antes de ejecutar `onAgregarIncidente`. El bloque `catch` lo conserva y `finally` restablece `enviando`.
- El botón y los campos quedan deshabilitados durante la petición.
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

## Clase 5 · Identidad de incidentes y reintentos

### Problema reproducido

El cálculo anterior, `totalIncidentes + 1`, dependía del número de incidentes visibles. La hoja contenía tres filas con `INC-05`. Una correspondía a Providencia y dos a envíos manuales de Nodo Concepción. El historial de n8n confirmó dos ejecuciones para Concepción. La evidencia permite distinguir una colisión entre incidentes diferentes de una repetición del registro.

### Decisiones técnicas

- Generar el UUID en React permite asignar identidad antes de contactar con n8n, incluso sin conexión. El prefijo `INC-` más el UUID completo ocupa 40 caracteres. El campo `id` sigue siendo un `string`.
- Validar antes de generar el ID evita asignarlo a un primer intento con datos inválidos.
- Conservar el ID en `useRef<string | null>(null)` permite repetir el envío desde el mismo formulario. La referencia se pierde al desmontarlo o recargar la página.
- Los campos se conservan en `useState`. Tras cualquier error, editar el formulario puede reutilizar el mismo UUID con datos diferentes. Queda por decidir cómo corregir una entrada rechazada y cómo iniciar un incidente distinto.
- El webhook acepta un ID de texto no vacío. Los registros antiguos y los ejemplos estáticos mantienen sus identificadores previos.

### Evidencia del 26 de diciembre

En Chrome se generaron 10.000 UUID y se observaron 10.000 valores distintos en un `Set`. Volver a insertar el primero mantuvo el tamaño. Con DevTools en modo Offline se creó un UUID adicional y el conjunto llegó a 10.001. La muestra no demuestra que las colisiones sean imposibles.

| Prueba | Resultado observado |
|---|---|
| P01 · Alta | Nodo Temuco recibió un UUID y quedó en la fila 8. El ID de React coincidió con el almacenado. |
| P02 · Recarga | Tras recargar, Nodo Rancagua recibió otro UUID. Se conservaron las filas 8 y 9. |
| P03 · Validaciones | Se informó la revisión de sitio vacío, tipo sin seleccionar, RTO 0 y −30, técnico con espacios y descripción vacía. Hubo registros adicionales rotulados P03. No se verificó por separado el tráfico de las seis pruebas negativas. |
| P04 · Sin conexión | La solicitud falló con `Failed to fetch`. Se conservaron los campos, el botón volvió a habilitarse y el payload contenía el UUID. |
| P05 · Reintento | Al volver a No throttling sin editar ni recargar, el segundo POST utilizó exactamente el mismo UUID. HTTP 200 y una fila con ese ID en Sheets. |
| P06 · Nuevo incidente | Nodo Iquique recibió otro UUID y HTTP 200. La fila 13 conservó el nuevo registro y la 12 permaneció intacta. |

El ID de P04 y P05 fue `INC-a0e2c4be-b306-4026-9ec2-210ef073d619`. La hoja mostraba 12 registros al finalizar P06 y el panel local mostraba ocho. Cada vista utilizaba un origen de datos diferente.

P06 verifica el resultado visible. Como el formulario se desmonta al volver al listado, la prueba por sí sola no aísla el efecto de asignar `null` a la referencia.

### Verificaciones de desarrollo

- `npm.cmd run build` completó TypeScript y Vite. Workbox informó 12 entradas de precaché y 292,03 KiB.
- `npm.cmd run lint` informó cero errores y cero advertencias.
- `npm.cmd ci` informó cuatro vulnerabilidades moderadas y una advertencia de obsolescencia de `glob`. Pendiente revisar `npm.cmd audit` y evaluar compatibilidad antes de actualizar.
- El commit funcional `958a484` contiene cambios en `App.tsx` e `IncidentForm.tsx`. El flujo de n8n continúa sin deduplicación.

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
| UUID v4 generado en React | Probado con y sin conexión |
| Reintento manual con el mismo UUID | Probado sin desmontar el formulario |
| Gestión de cambios tras un error | Pendiente |
| Idempotencia en n8n | Pendiente |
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

### Clase 6 · Evitar filas duplicadas en n8n

**Pregunta inicial.** Si Sheets guarda la fila y el navegador pierde la respuesta, ¿cómo puede el usuario reintentar sin crear otro registro?

1. Explicar la diferencia entre el fallo offline de P04 y una respuesta perdida después de guardar. Revisar la secuencia de escritura y confirmación.
2. Preparar una copia de prueba del workflow y una pestaña aislada con los ocho encabezados. Verificar el destino antes de enviar datos.
3. Crear un incidente ficticio con un UUID nuevo. Guardar el JSON una sola vez y enviarlo dos veces de manera secuencial desde PowerShell. Anotar códigos HTTP, ejecuciones y filas con ese ID antes de modificar el flujo.
4. Mantener las validaciones antes de consultar Sheets. Comprobar por separado una búsqueda sin coincidencias y un error de lectura. Solo una búsqueda exitosa sin coincidencias permite insertar.
5. Comparar los datos normalizados de la solicitud con los de la fila existente. Excluir `recibidoEn`, que n8n genera en cada ejecución. Acordar el contrato de respuesta antes de modificar React.
6. Repetir las pruebas y revisar las ejecuciones antes de publicar. Exportar y revisar una copia limpia del workflow. Actualizar ambos documentos.

### Criterios propuestos para la clase 6

| Caso | Resultado esperado |
|---|---|
| ID nuevo y datos válidos | Insertar una fila y responder 200 con el ID recibido. |
| Mismo ID y mismos datos | Responder 200 con la confirmación original y conservar una sola fila y su fecha inicial. |
| Mismo ID y datos diferentes | Preservar la fila original. Evaluar HTTP 409 para informar del conflicto. |
| Varias coincidencias preexistentes | Señalar la inconsistencia y evitar otra inserción. No elegir ni borrar filas automáticamente. |
| Datos inválidos o severidad desconocida | Mantener los errores HTTP 400 actuales sin escribir. |
| Fallo de consulta o almacenamiento | Responder con un error controlado. Mantener el tratamiento HTTP 500 y evitar inserciones a ciegas. |

**Límite de la primera solución.** Dos ejecuciones simultáneas pueden consultar antes de que cualquiera escriba. Las pruebas secuenciales no garantizan unicidad bajo concurrencia. Estudiar una operación atómica o una restricción de unicidad al incorporar el backend.

### Lectura remota posterior

Separar la búsqueda por ID del flujo que alimentará el listado de React. Definir cómo representar los campos ausentes, convertir severidades y combinar registros remotos y locales sin duplicarlos. Probar una recarga y verificar que un incidente guardado siga visible.

## Plan de trabajo pendiente

El proyecto está adelantado respecto al plan de estudio
original en automatización e integración con Google Sheets.

Las siguientes prioridades son orientativas y podrán ajustarse
según el tiempo disponible y la vigencia de n8n Cloud.

### Prioridad 1 · Integridad de datos

- Idempotencia de los reintentos en el servidor.
- Detección de conflictos y registros duplicados existentes.
- Tratamiento de datos editados tras un error de envío.
- Revisión de las garantías bajo concurrencia.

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

Elegir la ruta del equipo activo.

```powershell
# Laptop
Set-Location "$HOME\Local\Proyectos\bcp-mini"
```

```powershell
# Segundo PC
Set-Location "$HOME\Documents\Proyectos\bcp-mini"
```

Desde la raíz, revisar el estado y el historial. Al cambiar de equipo, comprobar que los cambios se publicaron y ejecutar `git pull --ff-only` con el árbol limpio. Si las ramas divergieron, revisar los commits antes de continuar.

```powershell
git status
git log --oneline -5
```

En el segundo PC, si `code .` falla al resolver rutas de otro perfil, utilizar el ejecutable de la instalación del usuario.

```powershell
& "$env:LOCALAPPDATA\Programs\Microsoft VS Code\Code.exe" .
```

### Desarrollo y verificación

Desde la raíz, entrar en `app`. Ejecutar `npm.cmd ci` al instalar el proyecto o actualizar las dependencias desde el lockfile.

```powershell
Set-Location .\app
npm.cmd run dev
```

Para las verificaciones, usar otra terminal situada en `app`.

```powershell
npm.cmd run lint
npm.cmd run build
npm.cmd run preview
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
