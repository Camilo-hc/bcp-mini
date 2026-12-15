const sitios = [
  { nombre: "Nodo Antofagasta", lat: -23.65, lon: -70.40 },
  { nombre: "Data Center Santiago", lat: -33.45, lon: -70.66 },
  { nombre: "Base Puerto Montt", lat: -41.47, lon: -72.94 },
  { nombre: "Enlace Coyhaique", lat: -45.57, lon: -72.07 }
];

async function consultarSitio(sitio) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${sitio.lat}&longitude=${sitio.lon}&current_weather=true`;

  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    const { temperature, windspeed } = datos.current_weather;

    return {
      sitio: sitio.nombre,
      temperatura: temperature,
      vientoKmh: windspeed,
      enAlerta: windspeed > 20 || temperature < 5
    };
  } catch (error) {
    console.error(`Fallo al consultar ${sitio.nombre}:`, error.message);
    return null; // Evita que Promise.all aborte las demás consultas
  }
}

async function monitorearClimaSitios() {
  // 1. Dispara todas las promesas de forma concurrente y espera a que terminen
  const resultados = await Promise.all(sitios.map(consultarSitio));

  // 2. Descarta los sitios que fallaron (null)
  const reportes = resultados.filter((r) => r !== null);

  console.log("--- Telemetría climática actual ---");
  console.table(reportes);

  const sitiosEnAlerta = reportes.filter((r) => r.enAlerta);
  console.log("\n--- Sitios filtrados en alerta preventiva ---");
  console.log(sitiosEnAlerta);
}

monitorearClimaSitios();