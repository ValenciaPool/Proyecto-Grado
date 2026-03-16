/**
 * Componente LeaveScreen
 * 
 * Pantalla que se muestra cuando el usuario abandona una reunión.
 * Permite informar al usuario que ha salido y le da la opción de volver a unirse.
 * 
 * Props:
 * - setIsMeetingLeft: function. Función para actualizar el estado de salida de la reunión.
 * 
 * Funcionamiento:
 * - Muestra un mensaje centralizado indicando que el usuario ha abandonado la reunión.
 * - Incluye un botón "Volver a unirse a la reunión" que, al hacer clic, ejecuta setIsMeetingLeft(false)
 *   para permitir al usuario regresar a la sala.
 * 
 * No utiliza métodos adicionales ni hooks complejos, solo renderiza la interfaz y gestiona el evento onClick del botón.
 */

export function LeaveScreen({ setIsMeetingLeft }) {
  // Recibe la función setIsMeetingLeft como prop para actualizar el estado de salida de la reunión
  return (
    // Contenedor principal con fondo gris oscuro, ocupando toda la altura de la pantalla, centrando el contenido vertical y horizontalmente
    <div className="bg-gray-800 h-screen flex flex-col flex-1 items-center justify-center">
      {/* Logo de la empresa - pantalla Leave */}
      <div className="flex justify-center mb-6">
        <img src="/logo.png" alt="Logo System IPS" className="h-20 w-auto max-w-[320px] object-contain" />
      </div>
      {/* Título que indica que el usuario ha abandonado la reunión */}
      <h1 className="text-white text-4xl">¡Has abandonado la reunión!</h1>
      {/* Contenedor para el botón, con margen superior */}
      <div className="mt-12">
        {/* Botón para volver a unirse a la reunión */}
        <button
          className="w-full bg-purple-350 text-white px-16 py-3 rounded-lg text-sm"
          // Al hacer clic, restablece el estado de salida de la reunión a false
          onClick={() => {
            setIsMeetingLeft(false);
          }}
        >
          Volver a unirse a la reunión
        </button>
      </div>
    </div>
  );
}