import { useState, type FormEvent } from "react";
import type { Incidente, Rol, Severidad } from "../types/bcp";

const SEVERIDADES: Severidad[] = ["Baja", "Media", "Alta", "Crítica"];
const ROLES: Rol[] = ["EHSQ", "Gerencia", "Supervisor FSO", "NOC/SOC", "Tecnico"];

interface IncidentFormProps {
  totalIncidentes: number;
  onAgregarIncidente: (nuevo: Incidente) => void;
}

export function IncidentForm({
  totalIncidentes,
  onAgregarIncidente,
}: IncidentFormProps) {
  const [sitio, setSitio] = useState("");
  const [tipo, setTipo] = useState("");
  const [severidad, setSeveridad] = useState<Severidad>("Media");
  const [rtoMin, setRtoMin] = useState("");
  const [reportadoPor, setReportadoPor] = useState<Rol>("NOC/SOC");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const sitioLimpio = sitio.trim();
    const tipoLimpio = tipo.trim();
    const rtoNumerico = Number(rtoMin);

    if (!sitioLimpio) {
      setError("Debes ingresar el sitio afectado.");
      return;
    }

    if (!tipoLimpio) {
      setError("Debes seleccionar o indicar el tipo de incidente.");
      return;
    }

    if (!Number.isFinite(rtoNumerico) || rtoNumerico <= 0) {
      setError("El RTO objetivo debe ser un número mayor a 0 minutos.");
      return;
    }

    const numero = String(totalIncidentes + 1).padStart(2, "0");
    const nuevoIncidente: Incidente = {
      id: `INC-${numero}`,
      sitio: sitioLimpio,
      tipo: tipoLimpio,
      severidad,
      estado: "Abierto",
      rtoMin: rtoNumerico,
      minutosTranscurridos: 0,
      reportadoPor,
    };

    onAgregarIncidente(nuevoIncidente);

    // Restablece los campos controlados tras enviar correctamente
    setSitio("");
    setTipo("");
    setSeveridad("Media");
    setRtoMin("");
    setReportadoPor("NOC/SOC");
    setError(null);
  }

  return (
    <section className="panel-formulario" aria-label="Nuevo incidente">
      <h2>Reportar Nuevo Incidente</h2>

      <form className="incident-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="form-campo">
          <label htmlFor="sitio">Sitio afectado</label>
          <input
            id="sitio"
            type="text"
            value={sitio}
            onChange={(e) => {
              setSitio(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Ej. Nodo Antofagasta"
            required
          />
        </div>

        <div className="form-campo">
          <label htmlFor="tipo">Tipo de incidente</label>
          <select
            id="tipo"
            value={tipo}
            onChange={(e) => {
              setTipo(e.target.value);
              if (error) setError(null);
            }}
            required
          >
            <option value="">Selecciona una opción...</option>
            <option value="Corte de energía">Corte de energía</option>
            <option value="Falla de enlace">Falla de enlace</option>
            <option value="Alerta SENAPRED">Alerta SENAPRED</option>
            <option value="Incidente de seguridad">Incidente de seguridad</option>
          </select>
        </div>

        <div className="form-fila">
          <div className="form-campo">
            <label htmlFor="severidad">Severidad</label>
            <select
              id="severidad"
              value={severidad}
              onChange={(e) => setSeveridad(e.target.value as Severidad)}
            >
              {SEVERIDADES.map((nivel) => (
                <option key={nivel} value={nivel}>
                  {nivel}
                </option>
              ))}
            </select>
          </div>

          <div className="form-campo">
            <label htmlFor="rtoMin">RTO objetivo (min)</label>
            <input
              id="rtoMin"
              type="number"
              min={1}
              value={rtoMin}
              onChange={(e) => {
                setRtoMin(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Ej. 120"
              required
            />
          </div>
        </div>

        <div className="form-campo">
          <label htmlFor="reportadoPor">Reportado por (Rol)</label>
          <select
            id="reportadoPor"
            value={reportadoPor}
            onChange={(e) => setReportadoPor(e.target.value as Rol)}
          >
            {ROLES.map((rol) => (
              <option key={rol} value={rol}>
                {rol}
              </option>
            ))}
          </select>
        </div>

        <button type="submit" className="btn-primario">
          Registrar Incidente
        </button>
      </form>
    </section>
  );
}
