# Contexto del Proyecto: APP BCP CHILE (Mini-Proyecto)

## Descripción
Aplicación web/móvil (PWA) que digitaliza los flujos de crisis de continuidad operativa (BCP/DRP, bajo norma ISO 22301) para servicios de comunicaciones de misión crítica en Chile. Integra alertas climáticas tempranas (SENAPRED y Dirección Meteorológica de Chile), monitorea el cumplimiento de RTO/RPO por territorio y genera informes post-incidente y de Análisis de Causa Raíz (RCA) mediante IA.

## Roles operativos (RBAC)
- EHSQ, Gerencia, Supervisores FSO, NOC/SOC y Técnicos en terreno.

## Stack tecnológico
- Frontend: HTML5, CSS3, JavaScript/TypeScript, React (PWA).
- Automatización e Integraciones: n8n, Google Sheets, Google Drive, Google Chat.
- Backend e IA: Node.js, Gemini API.
- Analítica: Looker Studio.

## Reglas de trabajo
- Proponer cambios pequeños y explicar el código de forma clara.
- Nunca incluir claves de API, contraseñas ni datos reales de incidentes en el código o en Git (usar variables de entorno en .env).
