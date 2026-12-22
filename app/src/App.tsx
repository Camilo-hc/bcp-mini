import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import { IncidentDetail } from "./components/IncidentDetail";
import { IncidentForm } from "./components/IncidentForm";
import { IncidentList } from "./components/IncidentList";
import type { Incidente } from "./types/bcp";
import "./App.css";

const URL_INCIDENTES = "/data/incidentes.json";
const URL_ERROR_PRUEBA = "/data/incidentes-no-existe.json";

interface ResultadoCarga {
  datos: Incidente[] | null;
  error: string | null;
  abortado: boolean;
}

async function obtenerIncidentesDesdeApi(
  url: string,
  signal?: AbortSignal,
): Promise<ResultadoCarga> {
  try {
    const respuesta = await fetch(url, { signal });
    if (!respuesta.ok) {
      throw new Error(
        `No se pudieron cargar los incidentes (HTTP ${respuesta.status}).`,
      );
    }

    const datos = (await respuesta.json()) as Incidente[];
    return { datos, error: null, abortado: false };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return { datos: null, error: null, abortado: true };
    }

    const mensaje =
      err instanceof Error
        ? err.message
        : "Error inesperado al cargar los incidentes.";
    return { datos: null, error: mensaje, abortado: false };
  }
}

function App() {
  // Reintentar solo vuelve a cargar los datos iniciales.
  const [iniciales, setIniciales] = useState<Incidente[]>([]);
  const [nuevos, setNuevos] = useState<Incidente[]>([]);
  const [confirmacion, setConfirmacion] = useState<Incidente | null>(null);
  const incidentes = [...nuevos, ...iniciales];
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  async function cargarDesdeUrl(url: string) {
    setCargando(true);
    setError(null);

    const resultado = await obtenerIncidentesDesdeApi(url);
    if (resultado.datos) {
      setIniciales(resultado.datos);
    } else {
      setError(resultado.error);
    }
    setCargando(false);
  }

  useEffect(() => {
    const controller = new AbortController();

    async function cargarInicial() {
      setCargando(true);
      setError(null);

      const resultado = await obtenerIncidentesDesdeApi(
        URL_INCIDENTES,
        controller.signal,
      );
      if (resultado.abortado) {
        return;
      }

      if (resultado.datos) {
        setIniciales(resultado.datos);
      } else {
        setError(resultado.error);
      }
      setCargando(false);
    }

    void cargarInicial();

    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (!confirmacion) return;
    const temporizador = window.setTimeout(() => setConfirmacion(null), 5000);
    return () => window.clearTimeout(temporizador);
  }, [confirmacion]);

  function handleAgregarIncidente(nuevo: Incidente) {
    setNuevos((prev) => [nuevo, ...prev]);
    setConfirmacion(nuevo);
    navigate("/");
  }

  const abiertos = incidentes.filter((inc) => inc.estado !== "Cerrado").length;
  const criticos = incidentes.filter((inc) => inc.severidad === "Crítica").length;

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-brand">
          <div>
            <h1>APP BCP CHILE</h1>
            <p>Monitoreo de Continuidad Operativa y Cumplimiento RTO</p>
          </div>
          <span className="badge-noc">NOC/SOC Activo</span>
        </div>

        <nav className="app-nav" aria-label="Navegación principal">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? "nav-link nav-link-activo" : "nav-link"
            }
          >
            Lista de Incidentes
          </NavLink>
          <NavLink
            to="/nuevo"
            className={({ isActive }) =>
              isActive ? "nav-link nav-link-activo" : "nav-link"
            }
          >
            + Nuevo Incidente
          </NavLink>
        </nav>
      </header>

      <main>
        <div role="status" aria-live="polite" aria-atomic="true">
          {confirmacion && (
            <div className="bcp-confirmacion">
              <div>
                <strong>n8n recibió el incidente {confirmacion.id}.</strong>
                <div>{confirmacion.sitio} · Severidad {confirmacion.severidad}</div>
              </div>
              <button
                type="button"
                aria-label="Cerrar confirmación"
                onClick={() => setConfirmacion(null)}
              >
                ×
              </button>
            </div>
          )}
        </div>
        <Routes>
          <Route
            path="/"
            element={
              <section aria-label="Panel de incidentes operativos">
                <div className="lista-cabecera">
                  <div className="resumen-bar">
                    <div className="resumen-item">
                      <span className="resumen-etiqueta">Total</span>
                      <strong>{incidentes.length}</strong>
                    </div>
                    <div className="resumen-item">
                      <span className="resumen-etiqueta">Activos</span>
                      <strong>{abiertos}</strong>
                    </div>
                    <div className="resumen-item">
                      <span className="resumen-etiqueta">Críticos</span>
                      <strong>{criticos}</strong>
                    </div>
                  </div>

                  <div className="acciones-lista">
                    <Link to="/nuevo" className="btn-primario">
                      + Nuevo Incidente
                    </Link>
                    <button
                      type="button"
                      className="btn-secundario"
                      disabled={cargando}
                      onClick={() => void cargarDesdeUrl(URL_ERROR_PRUEBA)}
                    >
                      Probar error
                    </button>
                  </div>
                </div>

                {cargando ? (
                  <div className="estado-box estado-cargando" role="status">
                    <p>Cargando incidentes operativos...</p>
                  </div>
                ) : error ? (
                  <div className="estado-box estado-error" role="alert">
                    <p>{error}</p>
                    <button
                      type="button"
                      className="btn-primario"
                      onClick={() => void cargarDesdeUrl(URL_INCIDENTES)}
                    >
                      Reintentar
                    </button>
                  </div>
                ) : (
                  <IncidentList incidentes={incidentes} />
                )}
              </section>
            }
          />

          <Route
            path="/nuevo"
            element={
              <div className="nuevo-contenedor">
                {cargando ? (
                  <p role="status">Cargando incidentes...</p>
                ) : error ? (
                  <div className="estado-box estado-error" role="alert">
                    <p>{error}</p>
                    <button
                      type="button"
                      className="btn-primario"
                      onClick={() => void cargarDesdeUrl(URL_INCIDENTES)}
                    >
                      Reintentar
                    </button>
                  </div>
                ) : (
                  <IncidentForm
                    totalIncidentes={incidentes.length}
                    onAgregarIncidente={handleAgregarIncidente}
                  />
                )}
              </div>
            }
          />

          <Route
            path="/incidentes/:id"
            element={
              <IncidentDetail
                incidentes={incidentes}
                cargando={cargando}
                error={error}
                onReintentar={() => void cargarDesdeUrl(URL_INCIDENTES)}
              />
            }
          />

          <Route
            path="*"
            element={
              <section className="estado-box estado-vacio">
                <h2>Ruta no encontrada</h2>
                <p>La página solicitada no existe en APP BCP CHILE.</p>
                <Link to="/" className="btn-primario">
                  Volver a la lista
                </Link>
              </section>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
