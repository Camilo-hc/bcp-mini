// 1. Tipos unión (valores exactos permitidos en APP BCP CHILE)
export type Rol =
  | "EHSQ"
  | "Gerencia"
  | "Supervisor FSO"
  | "NOC/SOC"
  | "Tecnico";

export type Severidad = "Baja" | "Media" | "Alta" | "Crítica";

export type EstadoIncidente = "Abierto" | "En progreso" | "Cerrado";

// 2. Interfaces (contratos de estructura para objetos)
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
}

// Datos de prueba tipados
const sitiosOperativos: Sitio[] = [
  { id: "SIT-01", nombre: "Nodo Antofagasta", region: "Antofagasta", critico: true },
  { id: "SIT-02", nombre: "Faena Calama", region: "Antofagasta", critico: true },
  { id: "SIT-03", nombre: "Data Center Santiago", region: "Metropolitana", critico: true },
  { id: "SIT-04", nombre: "Base Puerto Montt", region: "Los Lagos", critico: false }
];

const incidentes: Incidente[] = [
  { id: "INC-01", sitio: "Nodo Antofagasta", tipo: "Corte de energía", severidad: "Crítica", estado: "Abierto", rtoMin: 120, minutosTranscurridos: 45, reportadoPor: "NOC/SOC" },
  { id: "INC-02", sitio: "Faena Calama", tipo: "Falla de enlace", severidad: "Alta", estado: "En progreso", rtoMin: 180, minutosTranscurridos: 190, reportadoPor: "Supervisor FSO" },
  { id: "INC-03", sitio: "Nodo Antofagasta", tipo: "Alerta SENAPRED", severidad: "Media", estado: "Cerrado", rtoMin: 240, minutosTranscurridos: 90, reportadoPor: "EHSQ" },
  { id: "INC-04", sitio: "Data Center Santiago", tipo: "Corte de energía", severidad: "Baja", estado: "Cerrado", rtoMin: 300, minutosTranscurridos: 40, reportadoPor: "Tecnico" },
  { id: "INC-05", sitio: "Faena Calama", tipo: "Incidente de seguridad", severidad: "Crítica", estado: "En progreso", rtoMin: 90, minutosTranscurridos: 85, reportadoPor: "EHSQ" },
  { id: "INC-06", sitio: "Base Puerto Montt", tipo: "Alerta SENAPRED", severidad: "Alta", estado: "Abierto", rtoMin: 120, minutosTranscurridos: 130, reportadoPor: "Tecnico" }
];

// 3. Funciones migradas desde incidentes.js con tipos estrictos
function filtrarPorSeveridad(
  lista: Incidente[],
  severidadBuscada: Severidad
): Incidente[] {
  return lista.filter((inc) => inc.severidad === severidadBuscada);
}

function agruparPorSitio(lista: Incidente[]): Record<string, Incidente[]> {
  return lista.reduce<Record<string, Incidente[]>>((acumulador, inc) => {
    const grupo = acumulador[inc.sitio] ?? [];
    grupo.push(inc);
    acumulador[inc.sitio] = grupo;
    return acumulador;
  }, {});
}

function contarPorEstado(
  lista: Incidente[]
): Partial<Record<EstadoIncidente, number>> {
  return lista.reduce<Partial<Record<EstadoIncidente, number>>>(
    (acumulador, inc) => {
      acumulador[inc.estado] = (acumulador[inc.estado] ?? 0) + 1;
      return acumulador;
    },
    {}
  );
}

// Ejecución de prueba
console.log("Sitios registrados:", sitiosOperativos.length);
console.log("\n--- Incidentes Críticos ---");
console.log(filtrarPorSeveridad(incidentes, "Crítica"));

console.log("\n--- Agrupados por sitio ---");
console.log(agruparPorSitio(incidentes));

console.log("\n--- Conteo por estado ---");
console.log(contarPorEstado(incidentes));