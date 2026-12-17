# Contexto del Proyecto: APP BCP CHILE (Mini-Proyecto)

## Descripción
Aplicación web/móvil (PWA) que digitaliza los flujos de crisis de continuidad operativa (BCP/DRP, bajo norma ISO 22301) para servicios de comunicaciones de misión crítica en Chile. Integra alertas climáticas tempranas (SENAPRED y Dirección Meteorológica de Chile), monitorea el cumplimiento de RTO/RPO por territorio y genera informes post-incidente y de Análisis de Causa Raíz (RCA) mediante IA.

## Roles operativos (RBAC)
- EHSQ, Gerencia, Supervisores FSO, NOC/SOC y Técnicos en terreno.

## Stack tecnológico
- **Frontend**: HTML5, CSS3, JavaScript/TypeScript, React + Vite (PWA).
- **Automatización e Integraciones**: n8n, Google Sheets, Google Drive, Google Chat.
- **Backend e IA**: Node.js, Gemini API.
- **Analítica**: Looker Studio.

## Estructura y rutas principales del repositorio
- `app/`: aplicación principal en React + TypeScript + Vite.
  - `app/src/components/`: componentes de interfaz (`IncidentCard.tsx`, `IncidentList.tsx`).
  - `app/src/types/`: contratos y tipos del dominio (`bcp.ts`).
  - `app/src/data/`: datos de prueba locales (`incidentesMock.ts`).
  - `app/src/App.tsx` y `app/src/App.css`: vista principal y estilos globales de la app.
- `ejercicios/`: prácticas previas aisladas de la app principal (`git/`, `html-css/`, `js/`, `ts/`).

## Comandos de verificación
- En `app/`:
  - `npm run build`: ejecuta `tsc -b` y `vite build` (debe terminar sin errores antes de cerrar cambios).
  - `npm run lint`: ejecuta `oxlint`.
  - `npm run dev`: levanta el servidor local de desarrollo.
- En `ejercicios/ts/`:
  - `node incidentes.ts`: ejecuta el ejercicio de TypeScript directamente en Node.
  - `npm run check`: valida tipos con `tsc --noEmit`.

## Convenciones de desarrollo
- **TypeScript estricto**: tipar props, estados y modelos del dominio en `app/src/types/bcp.ts`; evitar `any`.
- **Mobile-first**: diseñar primero para pantallas móviles (uso en terreno) y escalar con CSS Grid/Flexbox en breakpoints (`@media (min-width: 768px)`).
- **Organización de UI**: mantener los componentes React pequeños, funcionales y ubicados en `app/src/components/`.
- **Aislamiento**: no mezclar dependencias ni configuraciones de `ejercicios/` dentro de `app/` o de la raíz.

## Reglas de trabajo y seguridad
- Proponer cambios pequeños y explicar el código de forma clara.
- **Regla estricta de secretos y datos**: nunca incluir claves de API (Gemini, Google, n8n), tokens, contraseñas, archivos `.env`, credenciales JSON ni datos reales de incidentes en el código o en Git. Usar siempre variables de entorno en `.env` (ignorado por `.gitignore`) y datos ficticios/mock para pruebas.
