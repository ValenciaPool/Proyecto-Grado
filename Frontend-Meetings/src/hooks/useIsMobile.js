// Importa el hook useMediaQuery desde la librería react-responsive
import { useMediaQuery } from "react-responsive";

// Hook personalizado para detectar si el dispositivo es móvil
const useIsMobile = (maxWidth) => {
  // Utiliza useMediaQuery para comprobar si el ancho de pantalla es menor o igual al especificado
  // Si no se pasa un valor, usa 767px como ancho máximo por defecto
  const isMobile = useMediaQuery({ maxWidth: maxWidth || 767 });

  // Retorna true si es un dispositivo móvil, false si no lo es
  return isMobile;
};

// Exporta el hook personalizado
export default useIsMobile;
