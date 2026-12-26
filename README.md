# APP BCP CHILE · bcp-mini

Prototipo educativo para la gestión de incidentes de continuidad operacional, desarrollado como preparación para una práctica profesional en Motorola Solutions Chile.

El proyecto permite reportar incidentes, consultar su estado, visualizar el cumplimiento del objetivo de tiempo de recuperación (RTO) y automatizar su almacenamiento mediante n8n y Google Sheets.

La aplicación utiliza React y TypeScript, incorpora capacidades PWA y permite generar identificadores UUID independientemente de la disponibilidad de conexión.

El proyecto tiene fines exclusivamente educativos y utiliza datos ficticios.

## Objetivos de aprendizaje

- Desarrollar aplicaciones web utilizando React y TypeScript.
- Comprender el funcionamiento de HTTP, JSON y webhooks.
- Automatizar procesos mediante n8n.
- Integrar servicios de Google Workspace.
- Implementar validaciones y manejo de errores.
- Desarrollar aplicaciones web progresivas (PWA).
- Comprender la generación de identificadores únicos y la idempotencia.
- Preparar mecanismos de persistencia y sincronización offline.
- Incorporar progresivamente un backend y control de acceso por roles.
- Explorar la generación automatizada de informes mediante inteligencia artificial.

## Tecnologías utilizadas

| Tecnología | Propósito |
|---|---|
| React | Interfaz de usuario y gestión de componentes |
| TypeScript | Tipado estático y modelos de datos |
| Vite | Servidor de desarrollo y compilación |
| React Router | Navegación entre vistas |
| vite-plugin-pwa | Configuración de la PWA |
| Workbox | Service Worker y estrategias de caché |
| Fetch API | Comunicación HTTP |
| Web Crypto API | Generación de UUID v4 |
| n8n Cloud | Automatización y procesamiento de incidentes |
| Google Sheets | Almacenamiento de incidentes |
| OAuth 2.0 | Autorización de la integración con Google |
| PowerShell | Pruebas HTTP y ejecución de comandos |
| Git y GitHub | Control de versiones y respaldo |
| Chrome DevTools | Diagnóstico de red y pruebas offline |
| Oxlint | Análisis estático del código |

## Arquitectura actual

```mermaid
flowchart TD
    A["Usuario"] --> B["Aplicación React + TypeScript"]
    B --> C["Validaciones locales"]
    C --> D["Generación o reutilización de UUID"]
    D --> E["Servicio HTTP mediante fetch"]
    E --> F["Webhook de n8n"]
    F --> G["Normalización de datos"]
    G --> H{"Datos válidos"}
    H -->|No| I["HTTP 400"]
    H -->|Sí| J{"Severidad válida"}
    J -->|No| K["HTTP 400"]
    J -->|Sí| L["Google Sheets"]
    L -->|Éxito| M["HTTP 200"]
    L -->|Error| N["HTTP 500"]
    M --> O["Actualizar estado local de React"]
```

El formulario envía los datos a n8n mediante una solicitud HTTP POST.

El workflow normaliza y valida la información, agrega una fila en Google Sheets y devuelve una respuesta JSON.

React incorpora el incidente al listado después de recibir una confirmación exitosa.

Actualmente, el listado inicial se obtiene desde el archivo estático `/data/incidentes.json`.

Al recargar la página, los incidentes agregados durante la sesión desaparecen del estado local de React. Los registros almacenados correctamente permanecen en Google Sheets.

La aplicación todavía no recupera el historial remoto de incidentes.

## Funcionalidades implementadas

### Gestión de incidentes

- Listado de incidentes operativos.
- Visualización del detalle de un incidente.
- Formulario de registro.
- Clasificación por severidad.
- Registro del técnico responsable.
- Registro del rol de quien reporta.
- Objetivo de tiempo de recuperación (RTO).
- Visualización de incidentes dentro y fuera del plazo.
- Indicadores de incidentes totales, activos y críticos.
- Mensajes de confirmación y error.
- Generación de identificadores UUID v4.

### Validaciones

- Sitio obligatorio.
- Tipo de incidente obligatorio.
- RTO numérico, finito y mayor que cero.
- Técnico responsable obligatorio.
- Descripción obligatoria.
- Normalización de espacios mediante `trim()`.
- Validación de severidades en n8n.
- Validación de datos obligatorios en el workflow.

### Integraciones

- Solicitudes HTTP mediante Fetch API.
- Webhook de producción en n8n.
- Transformación de datos entre React y n8n.
- Autorización OAuth 2.0 con Google.
- Almacenamiento de incidentes en Google Sheets.
- Manejo de respuestas HTTP 200, 400 y 500.
- Gestión de errores de conectividad.
- Conservación temporal del UUID durante reintentos.

### Aplicación web progresiva (PWA)

- Web App Manifest.
- Service Worker generado mediante Workbox.
- Precaching de recursos estáticos.
- Runtime Caching de datos de ejemplo.
- Instalación en Windows.
- Navegación offline previamente probada.
- Generación de UUID sin conexión.

## Ejecutar la aplicación

### Requisitos

- Git.
- Node.js compatible con Vite 8.
- npm.
- Navegador moderno.
- VS Code o editor equivalente.
- Cuenta de n8n para las integraciones.
- Cuenta de Google con acceso a Google Sheets.

### 1. Clonar el repositorio

```powershell
git clone https://github.com/Camilo-hc/bcp-mini.git
Set-Location .\bcp-mini
```

### 2. Instalar las dependencias

Desde la raíz del repositorio:

```powershell
Set-Location .\app
npm ci
```

En Windows PowerShell, si la política de ejecución impide utilizar `npm.ps1`, puede utilizarse:

```powershell
npm.cmd ci
```

El comando `npm ci` instala las dependencias utilizando las versiones registradas en `package-lock.json`.

### 3. Configurar las variables de entorno

Crear un archivo `.env` o `.env.local` dentro de `app/`.

```dotenv
VITE_N8N_WEBHOOK_URL=https://tu-instancia.example/webhook/incidente
```

Sustituir la URL del ejemplo por la dirección de producción del webhook de n8n.

Los archivos de configuración local deben permanecer excluidos del control de versiones.

Las variables que comienzan con `VITE_` quedan disponibles para el código del navegador. Las credenciales privadas y los tokens de autenticación deben mantenerse fuera del frontend.

Las credenciales OAuth de Google se administran desde n8n.

### 4. Iniciar el servidor de desarrollo

```powershell
npm run dev
```

Alternativa para Windows PowerShell:

```powershell
npm.cmd run dev
```

Abrir la dirección indicada por Vite, normalmente:

http://localhost:5173/

Es necesario reiniciar el servidor de desarrollo después de modificar las variables de entorno.

### 5. Rutas disponibles

| Ruta | Funcionalidad |
|---|---|
| `/` | Panel principal y listado de incidentes |
| `/nuevo` | Formulario de registro |
| `/incidentes/:id` | Detalle del incidente |

## Conectar el formulario con Google Sheets

### 1. Preparar la hoja

Crear un documento de Google Sheets con una pestaña llamada `Incidentes`.

Copiar la siguiente línea en la celda A1.

Los encabezados están separados por tabulaciones.

```text
id	sitio	tipo	severidad	descripcion	tecnico	rtoMin	recibidoEn
```

La hoja utiliza ocho columnas.

| Campo | Descripción |
|---|---|
| `id` | Identificador del incidente |
| `sitio` | Sitio afectado |
| `tipo` | Tipo de incidente |
| `severidad` | Severidad normalizada |
| `descripcion` | Descripción del incidente |
| `tecnico` | Técnico responsable |
| `rtoMin` | Objetivo de recuperación en minutos |
| `recibidoEn` | Fecha y hora de recepción generada por n8n |

Conservar la escritura exacta de los encabezados para permitir el mapeo automático de Google Sheets.

### 2. Configurar n8n

1. Importar el workflow [recepcion-incidentes.json](n8n/workflows/recepcion-incidentes.json).
2. Configurar una credencial de Google Sheets mediante OAuth 2.0.
3. Seleccionar el documento y la pestaña `Incidentes`.
4. Configurar la operación `Append Row`.
5. Seleccionar `Map Automatically`.
6. Configurar `On Error` como `Continue (using error output)`.
7. Verificar las conexiones de las respuestas exitosas y de error.
8. Publicar el workflow.
9. Copiar la Production URL del nodo Webhook.
10. Configurar la variable `VITE_N8N_WEBHOOK_URL` en React.

Si el workflow ya se encuentra operativo, utilizar la instancia existente y evitar publicar una copia con la misma ruta.

El workflow respaldado en el repositorio requiere configurar las credenciales y referencias de almacenamiento correspondientes a cada entorno.

### 3. Webhook de prueba y producción

| Tipo | Ruta de ejemplo | Comportamiento |
|---|---|---|
| Test URL | `/webhook-test/incidente` | Requiere activar la escucha de prueba |
| Production URL | `/webhook/incidente` | Disponible mientras el workflow esté publicado y la instancia operativa |

La aplicación utiliza la URL de producción para las pruebas de integración.

### 4. Verificar un registro

1. Abrir `/nuevo`.
2. Completar el formulario con datos ficticios.
3. Registrar el incidente.
4. Comprobar la solicitud HTTP en Chrome DevTools.
5. Revisar la ejecución correspondiente en n8n.
6. Comprobar la fila almacenada en Google Sheets.
7. Verificar que el identificador coincida durante todo el recorrido.

Si el resultado de una solicitud es incierto, revisar Google Sheets antes de repetir el envío, ya que la prevención de duplicados en n8n sigue pendiente.

## Contrato del webhook

### Solicitud HTTP

```http
POST /webhook/incidente
Content-Type: application/json
```

El servicio [n8n.ts](app/src/services/n8n.ts) prepara y transforma los datos del formulario antes de realizar la solicitud.

El webhook recibe siete campos.

```json
{
  "id": "INC-550e8400-e29b-41d4-a716-446655440000",
  "sitio": "Nodo Temuco",
  "tipo": "Falla de enlace",
  "severidad": "alta",
  "descripcion": "Pérdida de conectividad del enlace principal",
  "tecnico": "Técnico de prueba",
  "rtoMin": 90
}
```

El identificador generado por React utiliza el prefijo `INC-` seguido de un UUID v4.

Actualmente, el workflow valida que el identificador sea un texto no vacío. La validación estricta del formato UUID permanece pendiente.

### Transformación de severidades

| React | n8n |
|---|---|
| Baja | `baja` |
| Media | `media` |
| Alta | `alta` |
| Crítica | `critica` |

Los campos `estado`, `minutosTranscurridos` y `reportadoPor` forman parte del modelo local de React y actualmente no se envían al webhook.

### Respuesta exitosa

Ejemplo de respuesta HTTP 200:

```json
{
  "ok": true,
  "id": "INC-550e8400-e29b-41d4-a716-446655440000",
  "sitio": "Nodo Temuco",
  "severidad": "alta",
  "mensaje": "Incidente recibido por n8n",
  "recibidoEn": "2026-12-26T12:00:00.000-03:00"
}
```

### Códigos de respuesta

| HTTP | Resultado | Acción recomendada |
|---|---|---|
| 200 | Incidente almacenado correctamente | Comprobar la confirmación y el registro |
| 400 | `DATOS_INVALIDOS` | Revisar campos obligatorios y RTO |
| 400 | `SEVERIDAD_INVALIDA` | Corregir la severidad |
| 500 | `ERROR_ALMACENAMIENTO` | Revisar la integración con Google Sheets |
| Sin respuesta HTTP | Error de conectividad o bloqueo del navegador | Diagnosticar la conexión y comprobar el estado del registro |

El frontend comprueba el estado HTTP y el atributo `ok` de la respuesta JSON antes de incorporar el incidente al listado local.

## Identificadores únicos e idempotencia

### Problema original

La implementación inicial generaba identificadores utilizando la cantidad de incidentes visibles en React.

```typescript
const numero = String(totalIncidentes + 1).padStart(2, "0");
```

Este mecanismo permitía reutilizar identificadores después de recargar la aplicación, debido a que el listado volvía a cargar los cuatro incidentes estáticos.

Durante las pruebas se reprodujo una colisión del identificador `INC-05` entre incidentes diferentes.

También se identificó el riesgo de generar duplicados al repetir una solicitud previamente almacenada.

### Generación de UUID v4

La implementación actual genera identificadores mediante la Web Crypto API.

```typescript
crypto.randomUUID()
```

El formato utilizado por la aplicación es:

```text
INC-550e8400-e29b-41d4-a716-446655440000
```

Cada identificador contiene 40 caracteres, incluyendo el prefijo `INC-`.

La generación se realiza en el navegador y permite crear identificadores independientemente del listado visible, del servidor y de la conexión a Internet.

La probabilidad de una colisión accidental es extremadamente baja.

### Conservación del identificador mediante useRef

El formulario utiliza una referencia para conservar temporalmente el identificador de un incidente pendiente.

```typescript
const idPendiente = useRef<string | null>(null);
```

Después de superar las validaciones locales, se genera un identificador únicamente cuando la referencia se encuentra vacía.

```typescript
if (idPendiente.current === null) {
  idPendiente.current = `INC-${crypto.randomUUID()}`;
}
```

El identificador se utiliza durante la construcción del incidente.

```typescript
id: idPendiente.current
```

Cuando el servidor confirma exitosamente el registro, se limpia la referencia.

```typescript
idPendiente.current = null;
```

Si ocurre un error durante el envío, se conserva el identificador para permitir un reintento mientras el componente permanezca montado.

### Ciclo de vida del identificador

| Evento | Valor de la referencia |
|---|---|
| Apertura del formulario | `null` |
| Primer envío válido | UUID-A |
| Error de conexión | UUID-A |
| Reintento del mismo incidente | UUID-A |
| Confirmación exitosa | `null` |
| Registro de otro incidente | UUID-B |
| Recarga o desmontaje del formulario | Se pierde la referencia anterior |

### Flujo de reintentos

```mermaid
flowchart TD
    A["Completar formulario"] --> B{"Datos válidos"}
    B -->|No| C["Mostrar error de validación"]
    B -->|Sí| D{"Existe UUID pendiente"}
    D -->|No| E["Generar UUID"]
    D -->|Sí| F["Reutilizar UUID"]
    E --> G["Enviar incidente"]
    F --> G
    G --> H{"Confirmación exitosa"}
    H -->|Sí| I["Limpiar UUID y formulario"]
    H -->|Error| J["Conservar UUID y datos"]
    J -->|Reintentar| G
```

### Control de envíos simultáneos

El formulario utiliza el estado `enviando` para limitar nuevos envíos mientras existe una solicitud en curso.

```typescript
const [enviando, setEnviando] = useState(false);
```

Durante el procesamiento de la solicitud:

- Se deshabilitan los campos del formulario.
- Se deshabilita el botón de registro.
- El botón muestra el texto `Enviando...`.
- El bloque `finally` restablece el estado de envío.

### Estado actual de la idempotencia

La aplicación conserva la identidad del incidente durante los reintentos realizados desde el mismo formulario.

La idempotencia requiere que repetir una solicitud produzca el mismo efecto previsto sobre el almacenamiento que procesarla una sola vez.

| Capacidad | Estado |
|---|---|
| Generación de UUID v4 | Implementada |
| Independencia del contador local | Implementada |
| Generación de UUID offline | Implementada |
| Conservación del UUID durante reintentos | Implementada en memoria |
| Prevención de envíos mientras existe una solicitud activa | Implementada en la interfaz |
| Detección de UUID existentes en Google Sheets | Pendiente |
| Prevención de filas duplicadas en n8n | Pendiente |
| Persistencia del UUID después de recargar | Pendiente |
| Gestión de solicitudes concurrentes | Pendiente |
| Gestión de cambios en los datos después de un error | Pendiente |

La operación `Append Row` de Google Sheets puede almacenar varias filas con el mismo identificador.

La próxima etapa contempla consultar los registros existentes antes de procesar solicitudes repetidas y gestionar posibles conflictos de identidad.

Una consulta seguida de una inserción todavía puede presentar condiciones de carrera ante solicitudes simultáneas. Las garantías de unicidad bajo concurrencia requerirán mecanismos adicionales de almacenamiento y control.

## Pruebas funcionales

### Integración React, n8n y Google Sheets

Pruebas realizadas durante las sesiones del 21 al 23 de diciembre de 2026.

| Prueba | Resultado |
|---|---|
| Recepción de solicitudes HTTP POST | Correcto |
| Procesamiento de JSON | Correcto |
| Severidades permitidas | HTTP 200 |
| Severidad inválida | HTTP 400 |
| Sitio vacío | HTTP 400 |
| Técnico vacío o compuesto por espacios | HTTP 400 |
| RTO negativo | HTTP 400 |
| Integración OAuth 2.0 | Correcto |
| Almacenamiento en Google Sheets | Correcto |
| Inyección controlada de fallos de almacenamiento | HTTP 500 observado |
| Recuperación del servicio de almacenamiento | Correcto |
| Diagnóstico de errores CORS | Realizado |
| Integración completa desde React hasta Sheets | Correcto |

### Experimentos con UUID

Pruebas realizadas el 26 de diciembre de 2026 mediante la consola de Chrome DevTools.

| Experimento | Resultado |
|---|---|
| Generación individual de UUID | Cinco identificadores diferentes |
| Generación masiva | 10.000 UUID |
| Identificadores únicos observados | 10.000 |
| Colisiones observadas | 0 |
| Inserción de un UUID repetido en Set | El tamaño permaneció en 10.000 |
| Generación de UUID sin conexión | Correcto |
| Incorporación del UUID offline al conjunto | 10.001 elementos |

Código utilizado para comprobar la muestra:

```javascript
const ids = new Set();

for (let i = 0; i < 10000; i++) {
  ids.add(crypto.randomUUID());
}

console.log(ids.size);
console.log(10000 - ids.size);
```

La ausencia de colisiones en esta muestra constituye una comprobación experimental y no una demostración matemática de unicidad absoluta.

### Pruebas de registro y reintentos

Pruebas manuales realizadas el 26 de diciembre de 2026 utilizando React, Chrome DevTools, n8n Cloud y Google Sheets.

| Código | Prueba | Resultado |
|---|---|---|
| P01 | Registro exitoso con UUID | Correcto |
| P02 | Generación de un UUID diferente después de recargar | Correcto |
| P03 | Regresión de validaciones locales | Comprobada manualmente |
| P04 | Envío sin conexión y conservación de datos | Correcto |
| P05 | Reintento conservando el identificador original | Correcto |
| P06 | Nuevo UUID después de un registro exitoso | Correcto |

### P03. Validaciones locales

Se comprobaron los siguientes escenarios:

| Código | Entrada inválida | Comportamiento esperado |
|---|---|---|
| P03.1 | Sitio vacío | Rechazar el envío |
| P03.2 | Tipo sin seleccionar | Rechazar el envío |
| P03.3 | RTO igual a cero | Rechazar el envío |
| P03.4 | RTO negativo | Rechazar el envío |
| P03.5 | Técnico compuesto únicamente por espacios | Rechazar el envío |
| P03.6 | Descripción vacía | Rechazar el envío |

Las validaciones locales se ejecutan antes de generar un nuevo identificador y realizar la solicitud HTTP.

### P04 y P05. Pérdida de conexión y recuperación

Se utilizó Chrome DevTools para simular una desconexión durante el envío de un incidente.

El primer intento presentó un error `Failed to fetch`.

El formulario conservó los datos ingresados y el UUID pendiente.

Después de recuperar la conexión, se repitió el envío sin modificar los campos ni recargar la aplicación.

| Característica | Primer intento | Segundo intento |
|---|---|---|
| Conectividad | Offline | Online |
| Identificador | UUID-A | UUID-A |
| Resultado | Error de red | HTTP 200 |
| Registro almacenado | No observado | Una fila |

Se comprobó que el identificador del intento fallido coincidía con el identificador almacenado posteriormente en Google Sheets.

Este experimento valida la conservación de identidad en el frontend ante una pérdida de conectividad.

Queda pendiente probar el comportamiento cuando el servidor almacena una solicitud y la respuesta no llega al cliente.

## PWA y funcionamiento sin conexión

La aplicación utiliza `vite-plugin-pwa` y Workbox para generar el Service Worker y administrar el almacenamiento de recursos en caché.

### Configuración actual

| Característica | Configuración |
|---|---|
| Nombre | APP BCP CHILE |
| Nombre corto | BCP Chile |
| Idioma | Español de Chile |
| Modo de visualización | `standalone` |
| Ruta inicial | `/` |
| Alcance | `/` |
| Actualización | `autoUpdate` |
| Generación del Service Worker | `generateSW` |
| Estrategia para incidentes estáticos | `NetworkFirst` |
| Duración máxima de la caché de incidentes | 24 horas |
| Persistencia de incidentes pendientes | No implementada |

### Ejecutar la versión compilada

Desde el directorio `app/`:

```powershell
npm run build
npm run preview
```

Alternativa para Windows PowerShell:

```powershell
npm.cmd run build
npm.cmd run preview
```

Abrir la dirección local indicada por Vite, normalmente:

http://localhost:4173/

### Pruebas realizadas

Pruebas del 24 de diciembre de 2026 en Windows y Google Chrome, utilizando Chrome DevTools para simular la desconexión y una pantalla móvil de 400 × 595 píxeles.

| Funcionalidad | Resultado |
|---|---|
| Apertura como PWA instalada en Windows | Correcto |
| Registro y activación del Service Worker | Correcto |
| Almacenamiento de recursos en caché | Correcto |
| Recarga del panel sin conexión | Correcto |
| Consulta de incidentes de ejemplo sin conexión | Correcto |
| Navegación y recarga del detalle sin conexión | Correcto |
| Acceso al formulario sin conexión | Correcto |
| Envío efectivo de incidentes sin conexión | No disponible |
| Persistencia del formulario tras recargar | No implementada |
| Sincronización automática | No implementada |

### Limitaciones actuales

La aplicación permite consultar recursos estáticos previamente almacenados en caché.

El envío de incidentes requiere conexión con el webhook de n8n.

Los datos del formulario se mantienen en el estado de React y el identificador pendiente se conserva mediante `useRef`. Ambos se pierden al recargar la página o desmontar el formulario.

Quedan pendientes:

- Persistencia local de borradores.
- Almacenamiento de incidentes pendientes mediante IndexedDB.
- Recuperación de formularios después de recargar.
- Sincronización controlada.
- Gestión de errores de sincronización.
- Prevención de duplicados durante los reintentos.
- Verificación de instalación en dispositivos móviles físicos.

## Estructura del proyecto

| Ubicación | Contenido |
|---|---|
| [app/](app/) | Aplicación React, TypeScript y Vite |
| [App.tsx](app/src/App.tsx) | Estado principal, carga de datos, navegación y panel |
| [IncidentForm.tsx](app/src/components/IncidentForm.tsx) | Formulario, validaciones, UUID y reintentos |
| [IncidentList.tsx](app/src/components/IncidentList.tsx) | Listado de incidentes |
| [IncidentDetail.tsx](app/src/components/IncidentDetail.tsx) | Detalle de incidentes |
| [n8n.ts](app/src/services/n8n.ts) | Preparación de datos y comunicación HTTP |
| [bcp.ts](app/src/types/bcp.ts) | Interfaces y tipos del dominio |
| [incidentes.json](app/public/data/incidentes.json) | Datos estáticos de ejemplo |
| [vite.config.ts](app/vite.config.ts) | Configuración de Vite, PWA y Workbox |
| [n8n/workflows/](n8n/workflows/) | Workflows exportados |
| [ejercicios/](ejercicios/) | Ejercicios de aprendizaje |
| [CONTEXTO_PROYECTO.md](CONTEXTO_PROYECTO.md) | Contexto técnico, pruebas y planificación |

## Comandos de desarrollo

Ejecutar los siguientes comandos desde `app/`.

| Comando | Propósito |
|---|---|
| `npm ci` | Instalar dependencias desde el lockfile |
| `npm install` | Instalar o actualizar dependencias según la configuración |
| `npm run dev` | Iniciar el servidor de desarrollo |
| `npm run lint` | Ejecutar Oxlint |
| `npm run build` | Verificar TypeScript y compilar la aplicación |
| `npm run preview` | Servir la compilación de producción |
| `npm audit` | Consultar vulnerabilidades conocidas de dependencias |

### Verificación de la implementación de UUID

Resultados obtenidos durante las pruebas del 26 de diciembre de 2026.

| Verificación | Resultado |
|---|---|
| Compilación TypeScript | Correcta |
| Vite | 8.4.4 |
| vite-plugin-pwa | 2.0.0 |
| Generación del Service Worker | Correcta |
| Recursos precacheados | 12 |
| Tamaño del precaching | 292,03 KiB |
| Errores de Oxlint | 0 |
| Advertencias de Oxlint | 0 |

Durante la instalación de dependencias se reportaron cuatro vulnerabilidades de severidad moderada y una advertencia de obsolescencia relacionada con `glob`.

Queda pendiente revisar el informe detallado de `npm audit` y evaluar las actualizaciones compatibles con el proyecto.

## Ejercicios anteriores

Desde la raíz del repositorio pueden ejecutarse los ejercicios de JavaScript y TypeScript.

```powershell
node .\ejercicios\js\incidentes.js
node .\ejercicios\js\clima-sitios.js

Set-Location .\ejercicios\ts
npm install
npm run check
npm start
```

El ejercicio de clima consulta un servicio externo.

El ejercicio de TypeScript requiere una versión de Node.js compatible con su configuración.

La maqueta HTML y CSS se encuentra en:

[ejercicios/html-css/index.html](ejercicios/html-css/index.html)

El workflow manual de comprobación de RTO se encuentra en:

[ejercicios/n8n/01-check-rto.json](ejercicios/n8n/01-check-rto.json)

## Control de versiones

El proyecto utiliza Git y GitHub para respaldar el código y mantener la continuidad del desarrollo entre distintos computadores.

### Antes de comenzar una sesión

Desde la raíz del repositorio:

```powershell
git status
git pull --ff-only
git log --oneline -5
```

Antes de actualizar el repositorio, comprobar que no existan modificaciones locales pendientes que puedan interferir con la actualización.

### Revisar modificaciones

```powershell
git status
git diff --stat
git diff --check
```

### Comprobar archivos de configuración local

```powershell
git check-ignore -v app/.env
git check-ignore -v app/.env.local
```

### Buenas prácticas del proyecto

- Utilizar datos ficticios durante las pruebas.
- Mantener las credenciales fuera del repositorio.
- Revisar los workflows exportados antes de publicarlos.
- Eliminar referencias privadas de documentos y credenciales.
- Separar los commits funcionales de los commits de documentación.
- Ejecutar las comprobaciones de compilación y lint.
- Actualizar la documentación al finalizar las sesiones.
- Verificar la sincronización con GitHub antes de cambiar de computador.

## Progreso de aprendizaje

| Clase | Fecha | Contenido | Estado |
|---|---|---|---|
| 1 | 21 de diciembre | HTTP, JSON, PowerShell, webhooks y validaciones en n8n | Completada |
| 2 | 22 de diciembre | Integración de React, TypeScript y n8n | Completada |
| 3 | 23 de diciembre | OAuth 2.0, Google Sheets y manejo de errores | Completada |
| 4 | 24 de diciembre | Arquitectura PWA, Service Workers y funcionamiento offline | Completada |
| 5 | 25 y 26 de diciembre | UUID, useRef, fundamentos de idempotencia y reintentos | Implementación y pruebas completadas |

## Próximas etapas

### 1. Integridad de datos e idempotencia

- Consultar identificadores existentes en Google Sheets.
- Detectar solicitudes previamente procesadas.
- Evitar nuevas filas durante reintentos secuenciales.
- Gestionar conflictos entre identificadores y datos diferentes.
- Evaluar condiciones de carrera.
- Mantener las respuestas HTTP y validaciones existentes.
- Recuperar incidentes almacenados desde React.

### 2. Automatización con n8n y Google Workspace

- Integración con Google Drive.
- Generación automática de documentos.
- Integración con APIs externas.
- Notificaciones de emergencia.
- Checklists operativos.
- Respaldo de workflows y configuración reproducible.

### 3. Backend y seguridad

- Introducción a Node.js.
- Diseño de una API para la gestión de incidentes.
- Persistencia de datos.
- Autenticación.
- Autorización mediante roles (RBAC).
- Validación de permisos desde el servidor.
- Protección de credenciales.

### 4. Inteligencia artificial

- Integración con Gemini API.
- Generación de borradores de informes de cierre.
- Asistencia en análisis de causa raíz (RCA).
- Revisión humana de informes generados.

### 5. Persistencia offline y sincronización

- Introducción práctica a IndexedDB.
- Almacenamiento de incidentes pendientes.
- Recuperación de datos después de recargar.
- Sincronización al recuperar la conexión.
- Gestión de reintentos y conflictos.
- Prevención de registros duplicados.

### 6. Visualización y análisis

- Integración con Looker Studio.
- Indicadores de continuidad operacional.
- Seguimiento de incidentes por territorio.
- Análisis de tiempos de recuperación.
- Visualización del cumplimiento de RTO y futura incorporación de RPO.

## Alcance del proyecto

El prototipo permite consultar incidentes de ejemplo, visualizar el cumplimiento del RTO y registrar nuevos incidentes mediante React, n8n y Google Sheets.

La aplicación genera identificadores UUID v4 y conserva temporalmente la identidad de los incidentes durante los reintentos de envío.

La PWA permite consultar recursos previamente almacenados en caché sin conexión.

La arquitectura continúa en desarrollo y todavía requiere mecanismos de autenticación, autorización, persistencia local, recuperación remota, prevención de duplicados y sincronización.

El proyecto se utiliza como entorno de aprendizaje para preparar actividades relacionadas con continuidad operacional, automatización de procesos y desarrollo de aplicaciones web.

La implementación utiliza datos ficticios y carece de las garantías necesarias para operar en un entorno productivo de comunicaciones de misión crítica.