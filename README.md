# APP BCP CHILE — `bcp-mini`

Mini-proyecto de preparación para la práctica **APP BCP CHILE**: aplicación web/móvil (PWA) orientada a la gestión de incidentes de continuidad operativa (**BCP/DRP**, bajo norma **ISO 22301**) para servicios de comunicaciones de misión crítica en Chile.

---

## Estructura del repositorio

```text
bcp-mini/
├── app/                     # Aplicación principal (Vite + React + TypeScript)
├── ejercicios/
│   ├── git/                 # Práctica de ramas y resolución de conflictos
│   ├── html-css/            # Maqueta inicial responsive mobile-first
│   ├── js/                  # Ejercicios de lógica JS y consumo de APIs
│   └── ts/                  # Migración de modelos y lógica a TypeScript estricto
├── .gitignore
├── GEMINI.md                # Contexto y reglas del workspace para el asistente IA
└── README.md
```

---

## Estado del proyecto

### Completado
- **Git**: flujo con ramas (`feature/*`), merge y resolución de conflictos (`ejercicios/git/estado.txt`).
- **JavaScript**: filtrado, agrupación y conteo de incidentes/RTO (`ejercicios/js/incidentes.js`) y consulta concurrente con `fetch`, `async/await` y `Promise.all` (`ejercicios/js/clima-sitios.js`).
- **HTML/CSS**: maqueta responsive mobile-first con Flexbox y CSS Grid (`ejercicios/html-css/index.html`).
- **TypeScript**: definición de tipos unión e interfaces de dominio (`Rol`, `Severidad`, `EstadoIncidente`, `Sitio`, `Incidente`) en `ejercicios/ts/incidentes.ts`.
- **React (Etapa 1)**: proyecto base con Vite + TypeScript en `app/`, tipos en `app/src/types/bcp.ts`, datos mock en `app/src/data/incidentesMock.ts` y componentes `IncidentCard` e `IncidentList`.

### Próximos pasos
- **React (Etapas 2 y 3)**: estado interactivo, filtros por severidad/sitio/estado y formulario controlado de reporte de incidentes.
- **PWA**: soporte offline, manifiesto y service worker para operación en terreno.
- **Automatización e integraciones**: flujos con **n8n**, **Google Sheets**, **Google Drive** y notificaciones en **Google Chat**.
- **Backend y seguridad**: API en **Node.js** con control de acceso por roles (**RBAC**: EHSQ, Gerencia, Supervisores FSO, NOC/SOC y Técnicos en terreno).
- **IA y analítica**: generación de informes post-incidente y Análisis de Causa Raíz (**RCA**) con **Gemini API**, más tableros en **Looker Studio**.

---

## Cómo ejecutar cada parte

### 1. Aplicación principal (`app/`)
```powershell
cd app
npm install
npm run dev      # Servidor de desarrollo Vite
npm run build    # Verificación TypeScript (tsc -b) + build de producción
npm run lint     # Análisis estático con Oxlint
```

### 2. Ejercicios de JavaScript (`ejercicios/js/`)
```powershell
node ejercicios/js/incidentes.js
node ejercicios/js/clima-sitios.js
```

### 3. Ejercicio de TypeScript (`ejercicios/ts/`)
Con Node.js (v22.6+ / v26+):
```powershell
node ejercicios/ts/incidentes.ts
```
O para validar tipos con `tsc` dentro de `ejercicios/ts/`:
```powershell
cd ejercicios/ts
npm install
npm run check    # Ejecuta tsc --noEmit
npm start        # Ejecuta node incidentes.ts
```

### 4. Maqueta HTML/CSS (`ejercicios/html-css/`)
Abrir `ejercicios/html-css/index.html` directamente en el navegador (o con Live Server).
