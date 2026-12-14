const incidentes = [
  { id: "INC-01", sitio: "Nodo Antofagasta", tipo: "Corte de energía", severidad: "Crítica", estado: "Abierto", rtoMin: 120, minutosTranscurridos: 45 },
  { id: "INC-02", sitio: "Faena Calama", tipo: "Falla de enlace", severidad: "Alta", estado: "En progreso", rtoMin: 180, minutosTranscurridos: 190 },
  { id: "INC-03", sitio: "Nodo Antofagasta", tipo: "Alerta SENAPRED", severidad: "Media", estado: "Cerrado", rtoMin: 240, minutosTranscurridos: 90 },
  { id: "INC-04", sitio: "Repetidora Copiapó", tipo: "Falla de enlace", severidad: "Crítica", estado: "Abierto", rtoMin: 60, minutosTranscurridos: 20 },
  { id: "INC-05", sitio: "Data Center Santiago", tipo: "Corte de energía", severidad: "Baja", estado: "Cerrado", rtoMin: 300, minutosTranscurridos: 40 },
  { id: "INC-06", sitio: "Faena Calama", tipo: "Incidente de seguridad", severidad: "Crítica", estado: "En progreso", rtoMin: 90, minutosTranscurridos: 85 },
  { id: "INC-07", sitio: "Base Puerto Montt", tipo: "Alerta SENAPRED", severidad: "Alta", estado: "Abierto", rtoMin: 120, minutosTranscurridos: 130 },
  { id: "INC-08", sitio: "Base Puerto Montt", tipo: "Corte de energía", severidad: "Media", estado: "Cerrado", rtoMin: 240, minutosTranscurridos: 110 },
  { id: "INC-09", sitio: "Enlace Coyhaique", tipo: "Falla de enlace", severidad: "Alta", estado: "En progreso", rtoMin: 180, minutosTranscurridos: 60 },
  { id: "INC-10", sitio: "Data Center Santiago", tipo: "Falla de enlace", severidad: "Media", estado: "Abierto", rtoMin: 120, minutosTranscurridos: 30 }
];

// Ejemplo con map + desestructuración: detectar incidentes que ya superaron su RTO
const alertasRto = incidentes.map(({ id, sitio, rtoMin, minutosTranscurridos }) => ({
  id,
  sitio,
  rtoIncumplido: minutosTranscurridos > rtoMin
}));

console.log("Estado RTO:", alertasRto);

// 1. Filtrar por severidad
function filtrarPorSeveridad(lista, severidadBuscada) {
  return lista.filter((inc) => inc.severidad === severidadBuscada);
}

// 2. Agrupar por sitio
function agruparPorSitio(lista) {
  return lista.reduce((acumulador, inc) => {
    const sitio = inc.sitio;

    if (!acumulador[sitio]) {
      acumulador[sitio] = [];
    }

    acumulador[sitio].push(inc);
    return acumulador;
  }, {});
}

// 3. Contar por estado
function contarPorEstado(lista) {
  return lista.reduce((acumulador, inc) => {
    const estado = inc.estado;
    acumulador[estado] = (acumulador[estado] || 0) + 1;
    return acumulador;
  }, {});
}

// Pruebas en consola
console.log("--- 1. Incidentes Críticos ---");
console.log(filtrarPorSeveridad(incidentes, "Crítica"));

console.log("\n--- 2. Incidentes agrupados por sitio ---");
console.log(agruparPorSitio(incidentes));

console.log("\n--- 3. Conteo por estado ---");
console.log(contarPorEstado(incidentes));