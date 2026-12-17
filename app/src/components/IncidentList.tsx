import type { Incidente } from "../types/bcp";
import { IncidentCard } from "./IncidentCard";

interface IncidentListProps {
  incidentes: Incidente[];
}

export function IncidentList({ incidentes }: IncidentListProps) {
  if (incidentes.length === 0) {
    return <p className="lista-vacia">No hay incidentes registrados.</p>;
  }

  return (
    <section className="incident-grid" aria-label="Lista de incidentes">
      {incidentes.map((inc) => (
        <IncidentCard key={inc.id} incidente={inc} />
      ))}
    </section>
  );
}