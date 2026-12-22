import { Link, useParams } from "react-router-dom";
import { obtenerClaseSeveridad, type Incidente } from "../types/bcp";

interface IncidentDetailProps {
  incidentes: Incidente[];
  cargando: boolean;
  error: string | null;
  onReintentar: () => void;
}

// Los incidentes de ejemplo pueden carecer de estos campos.
function textoDetalle(valor: string | undefined, alternativa: string) {
  return valor?.trim() || alternativa;
}

export function IncidentDetail({
  incidentes,
  cargando,
  error,
  onReintentar,
}: IncidentDetailProps) {
  const { id } = useParams<{ id: string }>();

  if (cargando) {
    return (
      <section className="estado-box estado-cargando" role="status">
        <p>Cargando información del incidente...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="estado-box estado-error" role="alert">
        <p>{error}</p>
        <div className="estado-acciones">
          <button type="button" className="btn-primario" onClick={onReintentar}>
            Reintentar
          </button>
          <Link to="/" className="btn-secundario">
            Volver a la lista
          </Link>
        </div>
      </section>
    );
  }

  const incidente = incidentes.find((item) => item.id === id);

  if (!incidente) {
    return (
      <section className="estado-box estado-vacio">
        <h2>Incidente no encontrado</h2>
        <p>
          No existe ningún registro con el identificador{" "}
          <strong>{id ?? "desconocido"}</strong>.
        </p>
        <Link to="/" className="btn-primario">
          Volver a la lista
        </Link>
      </section>
    );
  }

  const rtoIncumplido = incidente.minutosTranscurridos > incidente.rtoMin;
  const claseSeveridad = obtenerClaseSeveridad(incidente.severidad);

  return (
    <section
      className={`detalle-panel ${claseSeveridad}`}
      aria-label={`Detalle del incidente ${incidente.id}`}
    >
      <div className="detalle-header">
        <div>
          <span className="card-id">{incidente.id}</span>
          <h2>{incidente.sitio}</h2>
          <p className="card-tipo">{incidente.tipo}</p>
        </div>
        <span className="badge-severidad">{incidente.severidad}</span>
      </div>

      <dl className="detalle-grid">
        <div className="detalle-dato">
          <dt>Estado operativo</dt>
          <dd>{incidente.estado}</dd>
        </div>
        <div className="detalle-dato">
          <dt>Reportado por (Rol)</dt>
          <dd>{incidente.reportadoPor}</dd>
        </div>
        <div className="detalle-dato">
          <dt>RTO objetivo</dt>
          <dd>{incidente.rtoMin} min</dd>
        </div>
        <div className="detalle-dato">
          <dt>Minutos transcurridos</dt>
          <dd className={rtoIncumplido ? "rto-alerta" : "rto-ok"}>
            {incidente.minutosTranscurridos} min{" "}
            {rtoIncumplido ? "(RTO excedido)" : "(En plazo)"}
          </dd>
        </div>
        <div className="detalle-dato bcp-detalle-ancho">
          <dt>Técnico responsable</dt>
          <dd>{textoDetalle(incidente.tecnico, "Sin técnico informado")}</dd>
        </div>
        <div className="detalle-dato bcp-detalle-ancho">
          <dt>Descripción del incidente</dt>
          <dd>{textoDetalle(incidente.descripcion, "Sin descripción registrada")}</dd>
        </div>
      </dl>

      {incidente.notasCierre && (
        <div className="detalle-notas">
          <h3>Notas de cierre</h3>
          <p>{incidente.notasCierre}</p>
        </div>
      )}

      <div className="detalle-acciones">
        <Link to="/" className="btn-secundario">
          ← Volver a la lista
        </Link>
      </div>
    </section>
  );
}
