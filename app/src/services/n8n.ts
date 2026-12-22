import type {
  Incidente,
  IncidenteWebhook,
  Severidad,
} from "../types/bcp";

// Dirección del webhook
const WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL;

// Transformación de severidades
const mapaSeveridad: Record<
  Severidad,
  IncidenteWebhook["severidad"]
> = {
  Baja: "baja",
  Media: "media",
  Alta: "alta",
  Crítica: "critica",
};

// Respuesta exitosa esperada de n8n
export interface RespuestaN8n {
  ok: true;
  id: string;
  sitio: string;
  severidad: string;
  mensaje: string;
  recibidoEn: string;
}

// Transformar el incidente al formato del webhook
export function prepararIncidente(
  incidente: Incidente
): IncidenteWebhook {

  const tecnico = incidente.tecnico?.trim();
  const descripcion = incidente.descripcion?.trim();

  if (!tecnico || !descripcion) {
    throw new Error("Falta el técnico o la descripción.");
  }

  return {
    id: incidente.id,
    sitio: incidente.sitio.trim(),
    tipo: incidente.tipo.trim(),
    severidad: mapaSeveridad[incidente.severidad],
    descripcion,
    tecnico,
    rtoMin: incidente.rtoMin,
  };
}

// Enviar incidente a n8n
export async function enviarIncidenteN8n(
  incidente: Incidente
): Promise<RespuestaN8n> {

  if (!WEBHOOK_URL) {
    throw new Error("La URL del webhook no está configurada.");
  }

  // Preparar los datos
  const datos = prepararIncidente(incidente);

  // Realizar la petición HTTP
  const respuesta = await fetch(WEBHOOK_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
  });

  // Interpretar la respuesta
  const resultado = await respuesta.json();

  // Manejar respuestas de error
  if (!respuesta.ok || resultado?.ok !== true) {
    throw new Error(
      resultado?.mensaje ||
      resultado?.message ||
      `Error HTTP ${respuesta.status}`
    );
  }

  return resultado;
}