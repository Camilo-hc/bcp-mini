import { useState } from "react";
import { IncidentForm } from "./components/IncidentForm";
import { IncidentList } from "./components/IncidentList";
import { INCIDENTES_INICIALES } from "./data/incidentesMock";
import type { Incidente } from "./types/bcp";
import "./App.css";

function App() {
  const [incidentes, setIncidentes] = useState<Incidente[]>(INCIDENTES_INICIALES);

  function handleAgregarIncidente(nuevo: Incidente) {
    setIncidentes((prev) => [nuevo, ...prev]);
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1>APP BCP CHILE</h1>
          <p>Monitoreo de Continuidad Operativa y Cumplimiento RTO</p>
        </div>
        <span className="badge-noc">NOC/SOC Activo</span>
      </header>

      <main className="app-layout">
        <IncidentForm
          totalIncidentes={incidentes.length}
          onAgregarIncidente={handleAgregarIncidente}
        />

        <section aria-label="Lista de incidentes operativos">
          <div className="seccion-titulo">
            <h2>Incidentes Operativos ({incidentes.length})</h2>
          </div>
          <IncidentList incidentes={incidentes} />
        </section>
      </main>
    </div>
  );
}

export default App;
