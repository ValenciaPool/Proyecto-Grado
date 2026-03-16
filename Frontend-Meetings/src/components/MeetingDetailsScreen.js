import { CheckIcon, ClipboardIcon } from "@heroicons/react/24/outline";
import React, { useState } from "react";
import { toast } from "react-toastify";

// Componente funcional MeetingDetailsScreen que maneja la interfaz para crear o unirse a una reunión
export function MeetingDetailsScreen({
  onClickJoin, // Función para unirse a una reunión
  _handleOnCreateMeeting, // Función para crear una reunión
  participantName, // Nombre del participante
  setParticipantName, // Función para actualizar el nombre del participante
  onClickStartMeeting, // Función para iniciar una reunión
}) {
  // Estado para almacenar el ID de la reunión
  const [meetingId, setMeetingId] = useState("");
  // Estado para indicar si hay un error en el ID de la reunión
  const [meetingIdError, setMeetingIdError] = useState(false);
  // Estado para indicar si se ha copiado el ID de la reunión
  const [isCopied, setIsCopied] = useState(false);
  // Estado para controlar si se ha hecho clic en "Crear reunión"
  const [iscreateMeetingClicked, setIscreateMeetingClicked] = useState(false);
  // Estado para controlar si se ha hecho clic en "Unirse a reunión"
  const [isJoinMeetingClicked, setIsJoinMeetingClicked] = useState(false);

  return (
    // Contenedor principal con diseño flexible y centrado
    <div
      className={`flex flex-1 flex-col justify-center w-full md:p-[6px] sm:p-1 p-1.5`}
    >
      {/* Logo de la empresa */}
      <div className="flex justify-center mb-6">
        <img src="/favicon.png" alt="Logo System IPS" className="h-28 w-auto max-w-[320px] object-contain self-center" />
      </div>
      {/* Sección para mostrar el código de la reunión cuando se ha creado */}
      {iscreateMeetingClicked ? (
        <div className="border border-solid border-gray-400 rounded-xl px-4 py-3 flex items-center justify-center">
          {/* Muestra el código de la reunión */}
          <p className="text-white text-base">
            {`Código de la reunión: ${meetingId}`}
          </p>
          {/* Botón para copiar el código de la reunión al portapapeles */}
          <button
            className="ml-2"
            onClick={() => {
              navigator.clipboard.writeText(meetingId); // Copia el ID al portapapeles
              setIsCopied(true); // Indica que se ha copiado
              setTimeout(() => {
                setIsCopied(false); // Restablece el estado después de 3 segundos
              }, 3000);
            }}
          >
            {/* Muestra un ícono de confirmación si se copió, o un ícono de portapapeles si no */}
            {isCopied ? (
              <CheckIcon className="h-5 w-5 text-green-400" />
            ) : (
              <ClipboardIcon className="h-5 w-5 text-white" />
            )}
          </button>
        </div>
      ) : isJoinMeetingClicked ? (
        <>
          {/* Campo de entrada para el ID de la reunión */}
          <input
            defaultValue={meetingId}
            onChange={(e) => {
              setMeetingId(e.target.value); // Actualiza el ID de la reunión
            }}
            placeholder={"Ingresa el ID de la reunión"}
            className="px-4 py-3 bg-gray-650 rounded-xl text-white w-full text-center"
          />
          {/* Mensaje de error si el ID de la reunión no es válido */}
          {meetingIdError && (
            <p className="text-xs text-red-600">{`Por favor, ingresa un ID de reunión válido`}</p>
          )}
        </>
      ) : null}

      {/* Sección para ingresar el nombre del participante y botón de acción */}
      {(iscreateMeetingClicked || isJoinMeetingClicked) && (
        <>
          {/* Campo de entrada para el nombre del participante */}
          <input
            value={participantName}
            onChange={(e) => setParticipantName(e.target.value)} // Actualiza el nombre
            placeholder="Ingresa tu nombre"
            className="px-4 py-3 mt-5 bg-gray-650 rounded-xl text-white w-full text-center"
          />

          {/* Botón para iniciar o unirse a la reunión, deshabilitado si el nombre es menor a 3 caracteres */}
          <button
            disabled={participantName.length < 3}
            className={`w-full ${participantName.length < 3 ? "bg-gray-650" : "bg-purple-350"
              } text-white px-2 py-3 rounded-xl mt-5`}
            onClick={(e) => {
              if (iscreateMeetingClicked) {
                onClickStartMeeting(); // Inicia la reunión si se creó
              } else {
                // Valida el formato del ID de la reunión (xxxx-xxxx-xxxx)
                if (meetingId.match("\\w{4}\\-\\w{4}\\-\\w{4}")) {
                  onClickJoin(meetingId); // Une a la reunión si el ID es válido
                } else {
                  setMeetingIdError(true); // Muestra error si el ID no es válido
                }
              }
            }}
          >
            {/* Texto del botón según el contexto */}
            {iscreateMeetingClicked ? "Iniciar reunión" : "Unirse a la reunión"}
          </button>
        </>
      )}

      {/* Sección inicial con botones para crear o unirse a una reunión */}
      {!iscreateMeetingClicked && !isJoinMeetingClicked && (
        <div className="w-full md:mt-0 mt-4 flex flex-col">
          <div className="flex items-center justify-center flex-col w-full ">
            {/* Botón para crear una nueva reunión */}
            <button
              className="w-full bg-purple-350 text-white px-2 py-3 rounded-xl"
              onClick={async (e) => {
                const { meetingId, err } = await _handleOnCreateMeeting(); // Llama a la función para crear reunión
                
                if (meetingId) {
                  setMeetingId(meetingId); // Almacena el ID de la reunión
                  setIscreateMeetingClicked(true); // Cambia el estado para mostrar el código
                } else {
                  // Muestra un mensaje de error si falla la creación
                  toast(
                    `${err}`,
                    {
                      position: "bottom-left",
                      autoClose: 4000,
                      hideProgressBar: true,
                      closeButton: false,
                      pauseOnHover: true,
                      draggable: true,
                      progress: undefined,
                      theme: "light",
                    }
                  );
                }
              }}
            >
              Crear una reunión
            </button>
            {/* Botón para unirse a una reunión existente */}
            <button
              className="w-full bg-gray-650 text-white px-2 py-3 rounded-xl mt-5"
              onClick={(e) => {
                setIsJoinMeetingClicked(true); // Cambia el estado para mostrar el formulario de unirse
              }}
            >
              Unirse a una reunión
            </button>
            {/* Botón para regresar a la página principal */}
            <button
              className="w-full bg-gray-650 text-white px-2 py-3 rounded-xl mt-5"
              onClick={() => (window.location.href = "http://localhost:5174/")}
            >
              Regresar a Home
            </button>
          </div>
        </div>
      )}
    </div>
  );
}