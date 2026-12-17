import { IncidentList } from "./components/IncidentList";
import { INCIDENTES_INICIALES } from "./data/incidentesMock";
import "./App.css";

function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1>APP BCP CHILE</h1>
          <p>Monitoreo de Continuidad Operativa y Cumplimiento RTO</p>
        </div>
        <span className="badge-noc">NOC/SOC Activo</span>
      </header>

      <main>
        <div className="seccion-titulo">
          <h2>Incidentes Operativos ({INCIDENTES_INICIALES.length})</h2>
        </div>
        <IncidentList incidentes={INCIDENTES_INICIALES} />
      </main>
    </div>
  );
}

export default App;