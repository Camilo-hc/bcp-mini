# APP BCP CHILE · bcp-mini

Prototipo educativo para reportar incidentes de continuidad operacional y consultar su objetivo de tiempo de recuperación (RTO). El formulario de React envía los datos a n8n, que los valida y agrega una fila a Google Sheets. La interfaz incorpora el incidente al listado cuando recibe la confirmación.

**Al recargar la página**, el listado vuelve a los ejemplos de `/data/incidentes.json`. La fila guardada permanece en Sheets. La aplicación todavía no consulta el historial remoto.

## Ejecutar la aplicación

Necesitas Git, Node.js compatible con Vite 8 y npm. Desde la raíz del repositorio, en PowerShell, ejecuta lo siguiente para explorar la lista y el detalle.

```powershell
Set-Location .\app
npm install
npm run dev
```

Abre la dirección que imprima Vite. La ruta `/` muestra el panel, `/incidentes/:id` abre el detalle y `/nuevo` permite reportar un incidente. Para completar un envío, configura el webhook con los pasos siguientes.

## Conectar el formulario con Google Sheets

### 1. Preparar la hoja

Crea un documento de Google Sheets con una pestaña llamada `Incidentes`. Copia esta línea en A1. Los ocho encabezados están separados por tabulaciones.

```text
id	sitio	tipo	severidad	descripcion	tecnico	rtoMin	recibidoEn
```

Conserva la escritura exacta de los campos. Por ejemplo, el mapeo automático busca `descripcion` sin tilde. n8n genera `recibidoEn` con fecha, hora y desplazamiento horario.

### 2. Configurar n8n

1. Importa [recepcion-incidentes.json](n8n/workflows/recepcion-incidentes.json) en tu instancia de n8n. Si ya tienes el flujo operativo, usa ese flujo y evita publicar otra copia con la misma ruta.
2. En **Guardar incidente**, conecta una credencial de Google Sheets con permiso de escritura. Selecciona tu documento y la pestaña `Incidentes`. Usa una copia desactivada y sin referencias a la cuenta ni al documento de otra instancia.
3. Confirma **Append Row** y **Map Automatically**. En **Settings**, comprueba que **On Error** esté en **Continue (using error output)**.
4. Publica el flujo y copia la **Production URL** del nodo **Webhook**. La ruta de prueba `/webhook-test/incidente` depende de una escucha manual.

### 3. Configurar Vite

En `app/.env.local`, sustituye el ejemplo por la URL que acabas de copiar.

```dotenv
VITE_N8N_WEBHOOK_URL=https://tu-instancia.example/webhook/incidente
```

Reinicia el servidor con `npm run dev` desde `app/`. Git ignora este archivo, pero el navegador recibe los valores `VITE_*`. Mantén las credenciales de Google en n8n. Usa datos ficticios y un entorno de práctica. El prototipo carece de autenticación de usuarios y control de acceso por roles.

### 4. Verificar un registro

En `/nuevo`, completa el formulario con un sitio ficticio, un técnico, una descripción y un RTO positivo. Envía una sola vez. Comprueba la confirmación en React, la ejecución en n8n y una única fila en Sheets con el mismo ID. Si el resultado es incierto, revisa la hoja antes de repetir el envío.

## Contrato del webhook

`POST /webhook/incidente` recibe JSON con siete campos. El servicio [n8n.ts](app/src/services/n8n.ts) transforma las etiquetas de severidad de React en `baja`, `media`, `alta` o `critica`.

```json
{
  "id": "DEMO-001",
  "sitio": "Sitio de prueba",
  "tipo": "Falla de enlace",
  "severidad": "media",
  "descripcion": "Enlace principal sin conexión",
  "tecnico": "Técnico de prueba",
  "rtoMin": 120
}
```

| HTTP | Resultado | Qué hacer |
|---|---|---|
| 200 | `ok: true` con ID, sitio, severidad, mensaje y fecha de recepción | Comprobar la fila durante la prueba. |
| 400 | `DATOS_INVALIDOS` | Revisar campos vacíos y RTO mayor que cero. |
| 400 | `SEVERIDAD_INVALIDA` | Corregir la severidad. |
| 500 | `ERROR_ALMACENAMIENTO` | Revisar la salida de error de Sheets y comprobar si se escribió la fila antes de reintentar. |

## Código y ejercicios

| Ubicación | Contenido |
|---|---|
| [App.tsx](app/src/App.tsx) | Carga inicial, incidentes de la sesión, navegación y panel. |
| [IncidentForm.tsx](app/src/components/IncidentForm.tsx) | Validación local, creación del incidente y envío. |
| [bcp.ts](app/src/types/bcp.ts) | Modelo de dominio y datos que recibe el webhook. |
| [vite.config.ts](app/vite.config.ts) | Configuración de Vite, PWA y caché. |
| [Ejercicios](ejercicios/) | Git, maqueta HTML/CSS, JavaScript, TypeScript y flujo manual de RTO. |
| [Contexto técnico](CONTEXTO_PROYECTO.md) | Pruebas realizadas, diagnóstico de fallos y próximos cambios propuestos. |

Desde `app/`, ejecuta `npm run lint` para analizar el código, `npm run build` para verificar tipos y compilar, y `npm run preview` para revisar la compilación.

Para los ejercicios, parte desde la raíz. El ejercicio de clima consulta un servicio externo y el de TypeScript requiere una versión de Node que pueda ejecutar el archivo `.ts`.

```powershell
node .\ejercicios\js\incidentes.js
node .\ejercicios\js\clima-sitios.js
Set-Location .\ejercicios\ts
npm install
npm run check
npm start
```

La maqueta se abre en `ejercicios/html-css/index.html`. El flujo `ejercicios/n8n/01-check-rto.json` compara minutos transcurridos con el objetivo de recuperación.

## PWA y funcionamiento sin conexión

La aplicación utiliza `vite-plugin-pwa` y Workbox para generar
el Service Worker y administrar el almacenamiento de recursos
en caché.

### Ejecutar la versión compilada

Desde el directorio `app/`:

```powershell
npm run build
npm run preview
```

Abrir la dirección local indicada por Vite, normalmente
http://localhost:4173/.

### Pruebas realizadas

Pruebas del 24 de diciembre de 2026 en Windows y Google Chrome,
utilizando Chrome DevTools para simular la desconexión y una
pantalla móvil de 400 × 595 píxeles.

| Funcionalidad | Resultado |
|---|---|
| Apertura como PWA instalada en Windows | Correcto |
| Registro y activación del Service Worker | Correcto |
| Almacenamiento de recursos en caché | Correcto |
| Recarga del panel sin conexión | Correcto |
| Consulta de incidentes de ejemplo sin conexión | Correcto |
| Navegación y recarga del detalle sin conexión | Correcto |
| Acceso al formulario sin conexión | Correcto |
| Envío de incidentes sin conexión | No disponible |
| Persistencia del formulario tras recargar | No implementada |
| Sincronización automática | No implementada |

### Limitaciones actuales

La aplicación permite consultar los datos estáticos previamente
almacenados en caché. El envío de incidentes requiere conexión
con el webhook de n8n.

Los datos del formulario se mantienen en el estado de React y
se pierden al recargar la página.

Quedan pendientes la persistencia local de borradores,
la gestión de incidentes pendientes, la sincronización
controlada y la prevención de duplicados.

La instalación en dispositivos móviles físicos aún no ha sido
verificada.

## Alcance

El panel compara valores de tiempo almacenados. Quedan pendientes la lectura remota, los identificadores únicos entre sesiones y la gestión de reintentos. La configuración PWA por sí sola no garantiza el envío sin conexión. Drive, avisos por Google Chat, informes RCA con Gemini y analítica con Looker Studio son líneas de trabajo futuras.
