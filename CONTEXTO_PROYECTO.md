# Contexto de desarrollo · bcp-mini

**Corte del 23 de diciembre de 2026** · [Implementación de referencia en GitHub](https://github.com/Camilo-hc/bcp-mini/commit/889ce3a)

Proyecto de preparación para la práctica en Motorola Solutions, centrado en continuidad operacional BCP/DRP. ISO 22301 es una referencia de estudio. El prototipo usa datos ficticios.

## Punto de partida para la próxima sesión

El recorrido **React → n8n → Google Sheets** se probó desde el navegador con un incidente de Providencia. La escritura quedó confirmada. La lista inicial sigue leyendo un archivo estático. Para reproducir el entorno, sigue el [README](README.md).

**Próximo paso propuesto:** comprobar qué ocurre con el ID al recargar la aplicación. Un registro nuevo puede desaparecer del panel aunque siga en Sheets. Si la lista vuelve a tener cuatro ejemplos, el siguiente ID calculado volverá a ser `INC-05`.

## Avance de las tres clases

| Día | Trabajo realizado | Evidencia |
|---|---|---|
| Lunes 21 | Recepción por webhook, preparación de campos, reglas de validación y pruebas con PowerShell. | Respuestas 200 y 400 para entradas válidas e inválidas. |
| Martes 22 | Integración del formulario React, transformación de severidades y manejo de respuestas. | [77645b4](https://github.com/Camilo-hc/bcp-mini/commit/77645b4) |
| Miércoles 23 | Respaldo inicial, Google Sheets con OAuth, rama de error 500, recuperación y prueba desde el navegador. | [24b6321](https://github.com/Camilo-hc/bcp-mini/commit/24b6321) y [889ce3a](https://github.com/Camilo-hc/bcp-mini/commit/889ce3a) |

## Cómo circulan los datos

```mermaid
flowchart TD
    A[Formulario React] --> B[Webhook POST]
    B --> C[Edit Fields]
    C --> D{Campos y RTO válidos}
    D -->|No| E[Error validacion 400]
    D -->|Sí| F{Switch}
    F -->|Desconocida| G[Error severidad 400]
    F -->|Severidad permitida| H[Guardar incidente]
    H -->|Success| I[Respuesta exitosa 200]
    H -->|Error| J[Error almacenamiento 500]
```

El [workflow](n8n/workflows/recepcion-incidentes.json) tiene nueve nodos. Las cuatro salidas válidas del Switch convergen en un solo nodo de Sheets.

- [IncidentForm.tsx](app/src/components/IncidentForm.tsx) calcula el ID con el total visible más uno. El estado `enviando` limita envíos simultáneos en esa instancia del formulario. La aplicación incorpora el incidente localmente después de la confirmación.
- [n8n.ts](app/src/services/n8n.ts) obtiene la URL de `VITE_N8N_WEBHOOK_URL`, transforma `Crítica` en `critica` y envía siete campos. Comprueba el estado HTTP y el valor de `ok`.
- `Edit Fields` normaliza la severidad y crea `recibidoEn` mediante `$now.toISO()`. El nodo `If` comprueba seis textos obligatorios y un RTO mayor que cero. Una severidad vacía falla en el If. Una cadena como `urgente` llega al Switch.
- `Guardar incidente` usa `append` y `autoMapInputData`. En caso de error, la respuesta recupera el ID mediante `$('Edit Fields').first().json.id`. Esto presupone un incidente por solicitud.
- [App.tsx](app/src/App.tsx) combina `nuevos` e `iniciales`. Reintentar la carga sustituye los iniciales. Recargar toda la página reinicia ambos estados y vuelve a consultar `/data/incidentes.json`.

## Qué se conserva en Sheets

La hoja guarda `id`, `sitio`, `tipo`, `severidad`, `descripcion`, `tecnico`, `rtoMin` y `recibidoEn`. El rol de quien reporta y el técnico responsable son datos distintos. El primero no viaja en el POST.

Para reconstruir un [Incidente](app/src/types/bcp.ts) desde Sheets habrá que resolver cómo obtener `reportadoPor`, `estado` y `minutosTranscurridos`, y convertir las severidades al formato de la interfaz. Asignar un rol al formulario tampoco acredita la identidad de una persona.

## Pruebas manuales del 23 de diciembre

| Entrada | Resultado observado | Comprobación |
|---|---|---|
| INC-002, alta, 60 min | 200 | Fila visible en Sheets. |
| INC-003, critica, 60 min | 200 | Segunda fila visible. |
| INC-004, urgente | 400 · SEVERIDAD_INVALIDA | Sin fila nueva. |
| INC-005, RTO de −30 min | 400 · DATOS_INVALIDOS | Sin fila nueva. |
| INC-006, técnico con espacios | 400 · DATOS_INVALIDOS | Sin fila nueva. |
| INC-007, pestaña inexistente | 500 · ERROR_ALMACENAMIENTO | Respuesta controlada con el ID original. |
| INC-008, media, 120 min | 500 y luego 200 | Se restableció el mapeo automático. Falta comprobar el conteo exacto de filas de este ID. |
| React, Providencia, baja, 180 min | Envío confirmado | Se observó la ejecución en n8n y la fila en Sheets tras corregir la URL. |

Estas pruebas corresponden al flujo de trabajo de la sesión. Queda pendiente probar una instalación nueva desde la copia sin credenciales del repositorio.

## Diagnóstico para futuras pruebas

| Señal | Qué revisar primero |
|---|---|
| 404 en PowerShell con `webhook-test` | Activar **Execute workflow** antes de cada solicitud de prueba. |
| `Failed to fetch` en React | Revisar URL y solicitud OPTIONS en DevTools. En esta sesión se usaba la URL temporal. Cambiar a la URL publicada en `app/.env.local` y reiniciar Vite resolvió el bloqueo. |
| `columns.schema` con `defineBelow` | Revisar la pestaña y restablecer **Map Automatically**. Comprobar los ocho encabezados, especialmente `descripcion`. |
| 500 después de enviar datos válidos | Consultar la salida **Error** de **Guardar incidente**. Verificar el ID en la hoja antes de reenviar. |

Para repetir el fallo controlado, usa un borrador de prueba con una pestaña inexistente. Evita publicar ese cambio. Al restaurar la pestaña, comprueba el modo de mapeo y ejecuta una prueba válida. Mantén fuera del repositorio las credenciales, los identificadores privados de Google, los datos fijados y los archivos de entorno locales.

## Siguiente práctica guiada

1. **Teoría.** Distinguir el identificador de un incidente del número de filas visibles. Explicar por qué dos envíos de la misma solicitud pueden producir dos filas con Append Row.
2. **Observación.** En una copia de prueba, registrar un incidente y anotar su ID. Recargar, comparar la lista con Sheets y revisar el cálculo de `totalIncidentes + 1` antes de enviar otra vez.
3. **Decisión.** Definir dónde se genera el ID y cómo se conserva durante un reintento. Acordar cómo detectar que una solicitud ya se procesó.
4. **Criterio de aceptación.** Dos incidentes distintos conservan IDs distintos incluso después de recargar. Reintentar el mismo envío deja una sola fila.

Después se puede abordar la lectura desde Sheets, la persistencia de los campos faltantes y el control de acceso. La instalación de la PWA, el envío sin conexión y las pruebas automatizadas siguen pendientes de verificación o implementación.

## Control del respaldo

La revisión de `889ce3a` detectó referencias de Google en el JSON publicado. La copia corregida elimina las referencias a la credencial, al documento y a la instancia, conserva el esquema y deja el flujo desactivado. Un commit posterior puede corregir la rama actual, pero las revisiones antiguas conservan sus datos. Antes de volver a exportar, comprueba los permisos del documento en Google Drive.

Desde la raíz del repositorio, revisa el JSON que se incluirá en el commit después de ejecutar `git add`. El conteo debe dar 9 y la búsqueda debe devolver False. Revisa también el diff, especialmente los datos fijados y las expresiones.

```powershell
$ruta = 'n8n/workflows/recepcion-incidentes.json'
$contenido = git show ":$ruta" | Out-String
($contenido | ConvertFrom-Json).nodes.Count
$contenido | Select-String -Quiet 'googleSheetsOAuth2Api|docs\.google\.com|instanceId|webhookId|cachedResultUrl'
git diff --cached --stat
```
