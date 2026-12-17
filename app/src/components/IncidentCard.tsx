import type { Incidente } from "../types/bcp";

interface IncidentCardProps {
  incidente: Incidente;
}

export function IncidentCard({ incidente }: IncidentCardProps) {
  const rtoIncumplido = incidente.minutosTranscurridos > incidente.rtoMin;

  // Genera una clase CSS sin tildes ni mayúsculas (ej. "severidad-critica")
  const claseSeveridad = `severidad-${incidente.severidad
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")}`;

  return (
    <article className={`incident-card ${claseSeveridad}`}>
      <div className="card-header">
        <span className="card-id">{incidente.id}</span>
        <span className="badge-severidad">{incidente.severidad}</span>
      </div>

      <h3 className="card-titulo">{incidente.sitio}</h3>
      <p className="card-tipo">{incidente.tipo}</p>

      <div className="card-rto">
        <span>RTO objetivo: {incidente.rtoMin} min</span>
        <span className={rtoIncumplido ? "rto-alerta" : "rto-ok"}>
          {incidente.minutosTranscurridos} min {rtoIncumplido ? "(RTO excedido)" : "(En plazo)"}
        </span>
      </div>

      <div className="card-footer">
        <span>Estado: <strong>{incidente.estado}</strong></span>
        <span>Reportó: {incidente.reportadoPor}</span>
      </div>
    </article>
  );
}