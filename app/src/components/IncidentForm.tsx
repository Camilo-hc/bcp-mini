import { useState, type FormEvent } from "react";
import type { Incidente, Rol, Severidad } from "../types/bcp";
import { enviarIncidenteN8n } from "../services/n8n";

const SEVERIDADES: Severidad[] = [
  "Baja",
  "Media",
  "Alta",
  "Crítica",
];

const ROLES: Rol[] = [
  "EHSQ",
  "Gerencia",
  "Supervisor FSO",
  "NOC/SOC",
  "Tecnico",
];

interface IncidentFormProps {
  totalIncidentes: number;
  onAgregarIncidente: (nuevo: Incidente) => void;
}

export function IncidentForm({
  totalIncidentes,
  onAgregarIncidente,
}: IncidentFormProps) {

  // Estados del formulario
  const [sitio, setSitio] = useState("");
  const [tipo, setTipo] = useState("");
  const [severidad, setSeveridad] = useState<Severidad>("Media");
  const [rtoMin, setRtoMin] = useState("");
  const [reportadoPor, setReportadoPor] = useState<Rol>("NOC/SOC");
  const [tecnico, setTecnico] = useState("");
  const [descripcion, setDescripcion] = useState("");

  // Estado de errores
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Procesar el envío del formulario
  async function handleSubmit(evento: FormEvent<HTMLFormElement>) {
  evento.preventDefault();

  // Evitar envíos mientras existe una petición en curso
  if (enviando) return;

  setError(null);

  // Normalización
  const sitioLimpio = sitio.trim();
  const tipoLimpio = tipo.trim();
  const tecnicoLimpio = tecnico.trim();
  const descripcionLimpia = descripcion.trim();
  const rtoNumerico = Number(rtoMin);

  // Validaciones
  if (!sitioLimpio) {
    setError("Debes ingresar el sitio afectado.");
    return;
  }

  if (!tipoLimpio) {
    setError("Debes seleccionar el tipo de incidente.");
    return;
  }

  if (!Number.isFinite(rtoNumerico) || rtoNumerico <= 0) {
    setError("El RTO objetivo debe ser mayor a 0 minutos.");
    return;
  }

  if (!tecnicoLimpio) {
    setError("Debes ingresar el nombre del técnico.");
    return;
  }

  if (!descripcionLimpia) {
    setError("Debes ingresar una descripción del incidente.");
    return;
  }

  // Generar identificador
  const numero = String(totalIncidentes + 1).padStart(2, "0");

  // Construir el incidente
  const nuevoIncidente: Incidente = {
    id: `INC-${numero}`,
    sitio: sitioLimpio,
    tipo: tipoLimpio,
    severidad,
    estado: "Abierto",
    rtoMin: rtoNumerico,
    minutosTranscurridos: 0,
    reportadoPor,
    tecnico: tecnicoLimpio,
    descripcion: descripcionLimpia,
  };

  try {
    // Activar estado de carga
    setEnviando(true);

    // Enviar incidente a n8n
    const respuesta = await enviarIncidenteN8n(nuevoIncidente);

    // Comprobar respuesta en la consola
    console.log("Respuesta de n8n:", respuesta);

    // Registrar localmente tras recibir confirmación
    onAgregarIncidente(nuevoIncidente);

    // Limpiar formulario
    setSitio("");
    setTipo("");
    setSeveridad("Media");
    setRtoMin("");
    setReportadoPor("NOC/SOC");
    setTecnico("");
    setDescripcion("");
    setError(null);

  } catch (error) {
    console.error("Error al enviar el incidente:", error);

    setError(
      error instanceof Error
        ? error.message
        : "Ocurrió un error inesperado al enviar el incidente."
    );

  } finally {
    // Desactivar estado de carga
    setEnviando(false);
  }
}

  return (
    <section
      className="panel-formulario"
      aria-label="Nuevo incidente"
    >
      <h2>Reportar Nuevo Incidente</h2>

      <form
        className="incident-form"
        onSubmit={handleSubmit}
        noValidate
      >
        {/* Mensaje de error */}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        {/* Sitio afectado */}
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

        {/* Tipo de incidente */}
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

            <option value="Corte de energía">
              Corte de energía
            </option>

            <option value="Falla de enlace">
              Falla de enlace
            </option>

            <option value="Alerta SENAPRED">
              Alerta SENAPRED
            </option>

            <option value="Incidente de seguridad">
              Incidente de seguridad
            </option>
          </select>
        </div>

        {/* Severidad y RTO */}
        <div className="form-fila">
          <div className="form-campo">
            <label htmlFor="severidad">Severidad</label>

            <select
              id="severidad"
              value={severidad}
              onChange={(e) =>
                setSeveridad(e.target.value as Severidad)
              }
            >
              {SEVERIDADES.map((nivel) => (
                <option key={nivel} value={nivel}>
                  {nivel}
                </option>
              ))}
            </select>
          </div>

          <div className="form-campo">
            <label htmlFor="rtoMin">
              RTO objetivo (min)
            </label>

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

        {/* Rol de quien reporta */}
        <div className="form-campo">
          <label htmlFor="reportadoPor">
            Reportado por (Rol)
          </label>

          <select
            id="reportadoPor"
            value={reportadoPor}
            onChange={(e) =>
              setReportadoPor(e.target.value as Rol)
            }
          >
            {ROLES.map((rol) => (
              <option key={rol} value={rol}>
                {rol}
              </option>
            ))}
          </select>
        </div>

        {/* NUEVO CAMPO: Técnico responsable */}
        <div className="form-campo">
          <label htmlFor="tecnico">
            Técnico responsable
          </label>

          <input
            id="tecnico"
            type="text"
            value={tecnico}
            onChange={(e) => {
              setTecnico(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Ej. Juan Pérez"
            required
          />
        </div>

        {/* NUEVO CAMPO: Descripción */}
        <div className="form-campo">
          <label htmlFor="descripcion">
            Descripción del incidente
          </label>

          <textarea
            id="descripcion"
            value={descripcion}
            onChange={(e) => {
              setDescripcion(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Describe lo ocurrido en el sitio..."
            rows={4}
            required
          />
        </div>

        {/* Botón de registro */}
        <button type="submit" className="btn-primario">
          Registrar Incidente
        </button>
      </form>
    </section>
  );
}