// Importación de íconos personalizados para mostrar el estado de red
import UploadIcon from "../icons/NetworkStats/UploadIcon"
import DownloadIcon from "../icons/NetworkStats/DownloadIcon"
import RefreshIcon from "../icons/NetworkStats/RefreshIcon"
import RefreshCheck from "../icons/NetworkStats/RefreshCheck"
import WifiOff from "../icons/NetworkStats/WifiOff"

// Función para obtener estadísticas de red desde el SDK de VideoSDK
import { getNetworkStats } from "@videosdk.live/react-sdk";

// Hooks de React para manejar estado y efectos secundarios
import { useEffect, useState } from "react";

// Componente principal que muestra estadísticas de red (subida/bajada) y errores
const NetworkStats = ({ }) => {

  // Estado para manejar el tipo de error actual
  const [error, setError] = useState("no-error-loading");

  // Estado para guardar la velocidad de subida
  const [uploadSpeed, setUploadSpeed] = useState(null);

  // Estado para guardar la velocidad de descarga
  const [downloadSpeed, setDownloadSpeed] = useState(null);

  // Hook que se ejecuta al montar el componente para obtener estadísticas de red
  useEffect(() => {
    getNetworkStatistics();
  }, []);

  // Función asincrónica que obtiene estadísticas de red
  const getNetworkStatistics = async () => {
    setError("no-error-loading"); // Reinicia el estado de error
    try {
      const options = { timeoutDuration: 45000 }; // Establece un tiempo máximo de espera de 45 segundos
      const networkStats = await getNetworkStats(options); // Solicita las estadísticas de red
      if (networkStats) {
        setError("no-error"); // No hay errores si se obtuvieron datos
      }
      // Actualiza estados con velocidades de descarga y subida
      setDownloadSpeed(networkStats["downloadSpeed"]);
      setUploadSpeed(networkStats["uploadSpeed"]);
    } catch (ex) {
      // Manejo de errores específicos
      if (ex === "Not able to get NetworkStats due to no Network") {
        setError("no-wifi"); // Sin conexión a internet
      }
      if (ex === "Not able to get NetworkStats due to timeout") {
        setError("timeout"); // Tiempo de espera agotado
      }
      // Muestra el error en consola para depuración
      console.log("Error in networkStats: ", ex);
    }
  }

  // Función que se ejecuta al hacer clic en el botón de refrescar estadísticas
  const handleOnClick = () => {
    getNetworkStatistics();
  }

  return (
    <>
      {/* Contenedor principal con diseño de fila y estilos visuales */}
      <div className="flex flex-row auto-cols-max border border-[#3F4346] divide-x divide-[#3F4346] rounded-md bg-black opacity-80 h-9 ">
        
        {/* Estado: cargando estadísticas */}
        {error === "no-error-loading" &&
          <div className="group inline-flex items-center gap-3 text-xs text-customGray-250 ml-3 ">
            Checking network speeds {/* Texto informativo */}
            <RefreshCheck /> {/* Ícono de chequeo/carga */}
          </div>
        }

        {/* Estado: estadísticas cargadas correctamente */}
        {error === "no-error" &&
          <>
            {/* Muestra velocidad de descarga */}
            <div className="group inline-flex items-center gap-2 text-xs text-customGray-250 basis-1/2 w-32">
              <DownloadIcon /> {/* Ícono de descarga */}
              {downloadSpeed} MBPS
            </div>

            {/* Muestra velocidad de subida */}
            <div className="group inline-flex items-center gap-2 text-xs text-customGray-250 basis-1/2 w-32">
              <UploadIcon /> {/* Ícono de subida */}
              {uploadSpeed} MBPS
            </div>

            {/* Botón para refrescar las estadísticas */}
            <div className="basis-1/6 flex items-center justify-center" onClick={handleOnClick}>
              <RefreshIcon /> {/* Ícono de recarga */}
            </div>
          </>
        }

        {/* Estado: sin conexión a Internet */}
        {error === "no-wifi" &&
          <>
            <div className="group inline-flex items-center gap-3 text-xs text-red-250 p-2 ">
              <WifiOff /> {/* Ícono de wifi desconectado */}
              You're offline! Check your connection {/* Mensaje de advertencia */}
            </div>
            {/* Botón de recarga */}
            <div className="flex items-center justify-center p-2" onClick={handleOnClick}>
              <RefreshIcon />
            </div>
          </>
        }

        {/* Estado: error por tiempo agotado */}
        {error === "timeout" &&
          <>
            <div className="group inline-flex items-center gap-3 text-xs text-red-250 p-2 ">
              Something went wrong! Couldn't load data {/* Mensaje de error */}
            </div>
            {/* Botón de recarga */}
            <div className="flex items-center justify-center p-2" onClick={handleOnClick}>
              <RefreshIcon />
            </div>
          </>
        }

      </div>
    </>
  )
}

// Exporta el componente para ser usado en otros lugares de la aplicación
export default NetworkStats;
