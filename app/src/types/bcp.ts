export type Rol = "EHSQ" | "Gerencia" | "Supervisor FSO" | "NOC/SOC" | "Tecnico";
export type Severidad = "Baja" | "Media" | "Alta" | "Crítica";
export type EstadoIncidente = "Abierto" | "En progreso" | "Cerrado";

export interface Sitio {
  id: string;
  nombre: string;
  region: string;
  critico: boolean;
}

export interface Incidente {
  id: string;
  sitio: string;
  tipo: string;
  severidad: Severidad;
  estado: EstadoIncidente;
  rtoMin: number;
  minutosTranscurridos: number;
  reportadoPor: Rol;
  descripcion?: string;
  tecnico?: string;
  notasCierre?: string;
}

export interface IncidenteWebhook {
  id: string;
  sitio: string;
  tipo: string;
  severidad: "critica" | "alta" | "media" | "baja";
  descripcion: string;
  tecnico: string;
  rtoMin: number;
}

// Genérico <T>: plantilla adaptable para cualquier respuesta de API o n8n
export interface RespuestaApi<T> {
  exito: boolean;
  datos: T;
  error: string | null;
}

// Manejo seguro cuando un incidente aún no está seleccionado (Incidente | null)
export function obtenerResumenIncidente(incidente: Incidente | null): string {
  if (!incidente) {
    return "Ningún incidente seleccionado.";
  }

  const cierre = incidente.notasCierre?.trim() ?? "Sin notas de cierre registradas";
  return `[${incidente.id}] ${incidente.sitio} — ${cierre}`;
}

/** Genera la clase CSS de severidad sin tildes ni mayúsculas (ej. "severidad-critica"). */
export function obtenerClaseSeveridad(severidad: Severidad): string {
  return `severidad-${severidad
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")}`;
}