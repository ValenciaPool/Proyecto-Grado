// Importación de componentes necesarios desde librerías y archivos locales
import { Popover, Transition } from '@headlessui/react' // Componente para desplegable (popover) y transición de animaciones
import { ChevronDownIcon, CheckIcon } from "@heroicons/react/24/outline"; // Iconos para flecha hacia abajo y check
import { Fragment, useState } from 'react' // Importación de Fragment y useState desde React
import React from "react"; // Importación principal de React
import DropCAM from '../icons/DropDown/DropCAM'; // Icono personalizado de cámara
import { useMeetingAppContext } from '../MeetingAppContextDef'; // Hook personalizado para contexto de la app de reuniones

// Componente DropDownCam: muestra un menú desplegable con las cámaras disponibles
export default function DropDownCam({
  webcams, // Lista de cámaras disponibles
  changeWebcam // Función para cambiar la cámara seleccionada
}) {

  // Desestructuración de valores del contexto de la aplicación
  const {
    setSelectedWebcam, // Función para actualizar la cámara seleccionada en el estado global
    selectedWebcam,    // Cámara actualmente seleccionada
    isCameraPermissionAllowed // Indica si el permiso de cámara ha sido concedido
  } = useMeetingAppContext()

  const [isHovered, setIsHovered] = useState(false); // Estado local para detectar si el botón está siendo "hovered"

  return (
    <>
      {/* Componente Popover para mostrar el menú desplegable de cámaras */}
      <Popover className="relative ml-3">
        {({ open }) => ( // "open" indica si el Popover está abierto o cerrado
          <>
            {/* Botón del Popover */}
            <Popover.Button
              onMouseEnter={() => { setIsHovered(true) }} // Activa el estado hover al pasar el mouse
              onMouseLeave={() => { setIsHovered(false) }} // Desactiva el estado hover al quitar el mouse
              disabled={!isCameraPermissionAllowed} // Desactiva el botón si no hay permisos de cámara
              className={`focus:outline-none hover:ring-1 hover:ring-gray-250 hover:bg-black 
              ${open
                  ? "text-white ring-1 ring-gray-250 bg-black" // Estilos si está abierto
                  : "text-customGray-250 hover:text-white" // Estilos si está cerrado
                }
              group inline-flex items-center rounded-md px-1 py-1 w-44 text-base font-normal
              ${!isCameraPermissionAllowed ? "opacity-50" : ""}`} // Reduce opacidad si no hay permisos
            >
              {/* Icono de cámara que cambia de color según el estado hover o abierto */}
              <DropCAM fillColor={isHovered || open ? "#FFF" : "#B4B4B4"} />

              {/* Nombre de la cámara seleccionada o mensaje si no hay permisos */}
              <span className=" overflow-hidden whitespace-nowrap overflow-ellipsis w-28 ml-7">
                {isCameraPermissionAllowed ? selectedWebcam?.label : "Permission Needed"}
              </span>

              {/* Icono de flecha hacia abajo que cambia de tono según si el popover está abierto */}
              <ChevronDownIcon
                className={`${open ? 'text-orange-300' : 'text-orange-300/70'}
                ml-8 h-5 w-5 transition duration-150 ease-in-out group-hover:text-orange-300/80 mt-1`}
                aria-hidden="true"
              />
            </Popover.Button>

            {/* Componente de transición para animación de apertura y cierre del panel */}
            <Transition
              as={Fragment}
              enter="transition ease-out duration-200"
              enterFrom="opacity-0 translate-y-1"
              enterTo="opacity-100 translate-y-0"
              leave="transition ease-in duration-150"
              leaveFrom="opacity-100 translate-y-0"
              leaveTo="opacity-0 translate-y-1"
            >
              {/* Panel del Popover donde se muestran las cámaras disponibles */}
              <Popover.Panel className="absolute bottom-full z-10 mt-3 w-72 px-4 sm:px-0 pb-2">
                <div className="rounded-lg shadow-lg">
                  <div className="bg-gray-350 rounded-lg">
                    <div>
                      <div className="flex flex-col">
                        {/* Iteración sobre la lista de cámaras disponibles */}
                        {webcams.map(
                          (item, index) => {
                            return (
                              item?.kind === "videoinput" && ( // Solo muestra los dispositivos de tipo "videoinput"
                                <div
                                  key={`webcams_${index}`} // Clave única para React
                                  className={` my-1 pl-4 pr-2 text-white text-left flex`}
                                >
                                  {/* Icono de check si esta es la cámara seleccionada */}
                                  <span className="w-6 mr-2 flex items-center justify-center">
                                    {selectedWebcam?.label === item?.label && (
                                      <CheckIcon className='h-5 w-5' />
                                    )}
                                  </span>

                                  {/* Botón para seleccionar esta cámara */}
                                  <button
                                    className={`flex flex-1 w-full text-left`}
                                    value={item?.deviceId}
                                    onClick={() => {
                                      // Actualiza el contexto con la nueva cámara seleccionada
                                      setSelectedWebcam(
                                        (s) => ({
                                          ...s,
                                          id: item?.deviceId,
                                          label: item?.label
                                        })
                                      );
                                      // Ejecuta la función para cambiar la cámara
                                      changeWebcam(item?.deviceId);
                                    }}
                                  >
                                    {/* Muestra la etiqueta de la cámara o un nombre genérico */}
                                    {item?.label ? (
                                      <span>{item?.label}</span>
                                    ) : (
                                      <span >{`Webcam ${index + 1}`}</span>
                                    )}
                                  </button>
                                </div>
                              )
                            );
                          }
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Popover.Panel>
            </Transition>
          </>
        )}
      </Popover>
    </>
  )
}
