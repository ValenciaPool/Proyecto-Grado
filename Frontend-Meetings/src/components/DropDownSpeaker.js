import { Popover, Transition } from '@headlessui/react';
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { Fragment } from 'react';
import React, { useState } from "react";
import DropSpeaker from '../icons/DropDown/DropSpeaker';
import TestSpeaker from '../icons/DropDown/TestSpeaker';
import test_sound from '../sounds/test_sound.mp3';
import { useMeetingAppContext } from '../MeetingAppContextDef';

// Componente DropDownSpeaker para seleccionar altavoces
export default function DropDownSpeaker({ speakers }) {
  // Obtiene estados y funciones del contexto de la reunión
  const {
    setSelectedSpeaker, // Función para actualizar el altavoz seleccionado
    selectedSpeaker, // Altavoz seleccionado actualmente
    isMicrophonePermissionAllowed // Estado de permiso del micrófono
  } = useMeetingAppContext();
  const [audioProgress, setAudioProgress] = useState(0); // Progreso de reproducción del sonido de prueba
  const [isPlaying, setIsPlaying] = useState(false); // Estado para indicar si el sonido de prueba está reproduciéndose
  const [isHovered, setIsHovered] = useState(false); // Estado para manejar el hover del botón

  // Función para probar los altavoces
  const testSpeakers = () => {
    const selectedSpeakerDeviceId = selectedSpeaker.id;
    if (selectedSpeakerDeviceId) {
      const audio = new Audio(test_sound); // Crea un nuevo objeto de audio con el sonido de prueba
      try {
        audio.setSinkId(selectedSpeakerDeviceId)
          .then(() => {
            audio.play(); // Reproduce el sonido
            setIsPlaying(true); // Actualiza el estado a reproduciendo
            audio.addEventListener('timeupdate', () => {
              const progress = (audio.currentTime / audio.duration) * 100;
              setAudioProgress(progress); // Actualiza el progreso de reproducción
            });
            audio.addEventListener('ended', () => {
              setAudioProgress(0); // Reinicia el progreso al finalizar
              setIsPlaying(false); // Actualiza el estado a no reproduciendo
            });
          });
      } catch (error) {
        console.log(error); // Maneja errores
      }
      audio.play().catch(error => {
        console.error('Fallo al configurar sinkId:', error); // Maneja errores de reproducción
      });
    } else {
      console.error('No se encontró el deviceId del altavoz seleccionado.'); // Error si no hay altavoz seleccionado
    }
  };

  return (
    <>
      {/* Componente Popover para el menú desplegable */}
      <Popover className="relative ml-3">
        {({ open }) => (
          <>
            {/* Botón principal del desplegable */}
            <Popover.Button
              onMouseEnter={() => { setIsHovered(true); }} // Activa hover
              onMouseLeave={() => { setIsHovered(false); }} // Desactiva hover
              disabled={!isMicrophonePermissionAllowed} // Deshabilitado si no hay permisos
              className={`focus:outline-none hover:ring-1 hover:ring-gray-250 hover:bg-black 
              ${open
                  ? "text-white ring-1 ring-gray-250 bg-black"
                  : "text-customGray-250 hover:text-white"
                }
              group inline-flex items-center rounded-md px-1 py-1 w-44 text-base font-normal
              ${!isMicrophonePermissionAllowed ? "opacity-50" : ""}`}
            >
              {/* Icono del altavoz */}
              <DropSpeaker fillColor={isHovered || open ? "#FFF" : "#B4B4B4"} />
              {/* Etiqueta del altavoz seleccionado o mensaje de permiso */}
              <span className="overflow-hidden whitespace-nowrap overflow-ellipsis w-28 ml-6">
                {isMicrophonePermissionAllowed ? selectedSpeaker?.label : "Se necesita permiso"}
              </span>
              {/* Icono de flecha hacia abajo */}
              <ChevronDownIcon
                className={`${open ? 'text-orange-300' : 'text-orange-300/70'}
                ml-8 h-5 w-5 transition duration-150 ease-in-out group-hover:text-orange-300/80 mt-1`}
                aria-hidden="true"
              />
            </Popover.Button>
            {/* Panel del desplegable con transición */}
            <Transition
              as={Fragment}
              enter="transition ease-out duration-200"
              enterFrom="opacity-0 translate-y-1"
              enterTo="opacity-100 translate-y-0"
              leave="transition ease-in duration-150"
              leaveFrom="opacity-100 translate-y-0"
              leaveTo="opacity-0 translate-y-1"
            >
              <Popover.Panel className="absolute bottom-full z-10 mt-3 w-72 px-4 sm:px-0 pb-2">
                <div className="rounded-lg shadow-lg">
                  <div className="bg-gray-350 rounded-lg">
                    <div>
                      <div className="flex flex-col">
                        {/* Lista de altavoces disponibles */}
                        {speakers.map(
                          (item, index) => {
                            return (
                              item?.kind === "audiooutput" && (
                                <div
                                  key={`speaker_${index}`}
                                  className={`my-1 pl-4 pr-2 text-white text-left flex`}
                                >
                                  {/* Icono de selección para el altavoz activo */}
                                  <span className="w-6 mr-2 flex items-center justify-center">
                                    {selectedSpeaker?.label === item?.label && (
                                      <CheckIcon className='h-5 w-5' />
                                    )}
                                  </span>
                                  {/* Botón para seleccionar un altavoz */}
                                  <button
                                    className={`flex flex-1 w-full text-left`}
                                    value={item?.deviceId}
                                    onClick={() => {
                                      setSelectedSpeaker(
                                        (s) => ({
                                          ...s,
                                          id: item?.deviceId,
                                          label: item?.label
                                        })
                                      ); // Actualiza el altavoz seleccionado
                                    }}
                                  >
                                    {item?.label ? (
                                      <span>{item?.label}</span>
                                    ) : (
                                      <span>{`Altavoz ${index + 1}`}</span>
                                    )}
                                  </button>
                                </div>
                              )
                            );
                          }
                        )}
                        {/* Separador y sección para probar altavoces */}
                        {speakers.length && (
                          <>
                            <hr className='border border-gray-50 mt-2 mb-1' />
                            <div className={`my-1 pl-4 pr-2 text-white text-left`}>
                              <button
                                className={`flex flex-1 w-full text-left mb-1 pl-1 focus:outline-none`}
                                onClick={testSpeakers}
                              >
                                {/* Icono de prueba de altavoces */}
                                <span className="mr-3">
                                  <TestSpeaker />
                                </span>
                                {/* Barra de progreso o texto según el estado de reproducción */}
                                {isPlaying ? (
                                  <div className="w-52 mt-2 bg-gray-450 rounded-full h-2 dark:bg-gray-700">
                                    <div
                                      className="bg-white opacity-50 h-2 rounded-full"
                                      style={{ width: `${audioProgress}%` }}
                                    ></div>
                                  </div>
                                ) : (
                                  <span>Probar altavoces</span>
                                )}
                              </button>
                            </div>
                          </>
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
  );
}