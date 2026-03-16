import { Popover, Transition } from '@headlessui/react';
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { Fragment } from 'react';
import React, { useEffect, useRef, useState } from "react";
import DropMIC from '../icons/DropDown/DropMIC';
import TestMic from "../icons/DropDown/TestMic";
import TestMicOff from '../icons/DropDown/TestMicOff';
import PauseButton from '../icons/DropDown/PauseButton';
import { useMeetingAppContext } from '../MeetingAppContextDef';

// Componente DropDown para seleccionar y probar micrófonos
export default function DropDown({
  mics, // Lista de micrófonos disponibles
  changeMic, // Función para cambiar el micrófono activo
  customAudioStream, // Flujo de audio personalizado
  audioTrack, // Pista de audio actual
  micOn, // Estado del micrófono (encendido/apagado)
  didDeviceChange, // Indicador de cambio de dispositivo
  setDidDeviceChange // Función para actualizar el estado de cambio de dispositivo
}) {
  // Obtiene estados y funciones del contexto de la reunión
  const {
    setSelectedMic, // Función para actualizar el micrófono seleccionado
    selectedMic, // Micrófono seleccionado actualmente
    selectedSpeaker, // Altavoz seleccionado
    isMicrophonePermissionAllowed // Estado de permiso del micrófono
  } = useMeetingAppContext();

  // Estados para manejar el análisis de audio y la grabación
  const [audioProgress, setAudioProgress] = useState(0); // Progreso de reproducción de audio
  const [recordingProgress, setRecordingProgress] = useState(0); // Progreso de grabación
  const [recordingStatus, setRecordingStatus] = useState("inactive"); // Estado de la grabación
  const [recordingDuration, setRecordingDuration] = useState(0); // Duración de la grabación
  const [volume, setVolume] = useState(null); // Volumen del audio
  const [audio, setAudio] = useState(null); // URL del audio grabado
  const [isHovered, setIsHovered] = useState(false); // Estado para manejar el hover del botón

  // Referencias para manejar la pista de audio y los intervalos
  const audioTrackRef = useRef();
  const intervalRef = useRef();
  const audioAnalyserIntervalRef = useRef();
  const mediaRecorder = useRef(null);

  const mimeType = "audio/webm"; // Formato de grabación de audio

  // Efecto para actualizar la pista de audio y analizar el volumen
  useEffect(() => {
    audioTrackRef.current = audioTrack;
    if (audioTrack) {
      analyseAudio(audioTrack); // Analiza el audio si hay una pista
    } else {
      stopAudioAnalyse(); // Detiene el análisis si no hay pista
    }
  }, [audioTrack]);

  // Efecto para manejar el cambio de dispositivo
  useEffect(() => {
    if (didDeviceChange) {
      setDidDeviceChange(false); // Restablece el indicador de cambio
      if (mediaRecorder.current !== null && mediaRecorder.current.state === "recording") {
        stopRecording(); // Detiene la grabación si está activa
      }
      setRecordingProgress(0); // Reinicia el progreso de grabación
      setRecordingStatus("inactive"); // Restablece el estado de grabación
    }
  }, [didDeviceChange]);

  // Función para analizar el volumen del audio
  const analyseAudio = (audioTrack) => {
    const audioStream = new MediaStream([audioTrack]);
    const audioContext = new AudioContext();
    const audioSource = audioContext.createMediaStreamSource(audioStream);
    const analyser = audioContext.createAnalyser();

    analyser.fftSize = 512; // Tamaño de la transformada rápida de Fourier
    analyser.minDecibels = -127; // Nivel mínimo de decibelios
    analyser.maxDecibels = 0; // Nivel máximo de decibelios
    analyser.smoothingTimeConstant = 0.4; // Constante de suavizado

    audioSource.connect(analyser);

    const volumes = new Uint8Array(analyser.frequencyBinCount);
    const volumeCallback = () => {
      analyser.getByteFrequencyData(volumes);
      const volumeSum = volumes.reduce((sum, vol) => sum + vol);
      const averageVolume = volumeSum / volumes.length;
      setVolume(averageVolume); // Actualiza el volumen promedio
    };
    audioAnalyserIntervalRef.current = setInterval(volumeCallback, 100); // Ejecuta el análisis cada 100ms
  };

  // Función para detener el análisis de audio
  const stopAudioAnalyse = () => {
    clearInterval(audioAnalyserIntervalRef.current); // Limpia el intervalo de análisis
  };

  // Función para reproducir el audio grabado
  const handlePlaying = () => {
    setRecordingStatus("playing");
    const audioTags = document.getElementsByTagName("audio");

    for (let i = 0; i < audioTags.length; i++) {
      audioTags.item(i).setSinkId(selectedSpeaker.id).then(() => {
        audioTags.item(i).play(); // Reproduce el audio
        audioTags.item(i).addEventListener('timeupdate', () => {
          const progress = (audioTags.item(i).currentTime / recordingDuration) * 100;
          setAudioProgress(progress); // Actualiza el progreso de reproducción
        });
        audioTags.item(i).addEventListener('ended', () => {
          setAudioProgress(0); // Reinicia el progreso al finalizar
        });
      });
    }
  };

  // Función para iniciar la grabación de audio
  const startRecording = async () => {
    setRecordingStatus("recording");

    try {
      const media = new MediaRecorder(customAudioStream, { type: mimeType });
      mediaRecorder.current = media;
      mediaRecorder.current.start();
      let localAudioChunks = [];

      mediaRecorder.current.ondataavailable = (event) => {
        if (typeof event.data === "undefined") return;
        if (event.data.size === 0) return;
        localAudioChunks.push(event.data); // Almacena fragmentos de audio
      };

      mediaRecorder.current.onstop = () => {
        const audioBlob = new Blob(localAudioChunks, { type: mimeType });
        const audioUrl = URL.createObjectURL(audioBlob);
        setAudio(audioUrl); // Guarda la URL del audio grabado
        localAudioChunks = [];
        const elapsedTime = Date.now() - startTime;
        const durationInSeconds = (elapsedTime / 1000);
        setRecordingDuration(durationInSeconds); // Calcula la duración
      };

      const startTime = Date.now();
      intervalRef.current = setInterval(() => {
        const elapsedTime = Date.now() - startTime;
        const progress = (elapsedTime / 7000) * 100;
        setRecordingProgress(progress); // Actualiza el progreso de grabación
      });

      setTimeout(() => {
        clearInterval(intervalRef.current);
        stopRecording(); // Detiene la grabación después de 7 segundos
      }, 7000);
    } catch (err) {
      console.log("Error en MediaRecorder:", err); // Maneja errores
    }
  };

  // Función para detener la grabación
  const stopRecording = () => {
    if (mediaRecorder.current.state !== "inactive") {
      setRecordingProgress(0); // Reinicia el progreso
      setRecordingStatus("stopped recording"); // Actualiza el estado
      clearInterval(intervalRef.current); // Limpia el intervalo
      mediaRecorder.current.stop(); // Detiene la grabación
    }
  };

  return (
    <>
      {/* Componente Popover para el menú desplegable */}
      <Popover className="relative">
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
              onClick={() => {
                if (mediaRecorder.current !== null && mediaRecorder.current.state === "recording") {
                  stopRecording(); // Detiene la grabación si está activa
                }
                setRecordingProgress(0); // Reinicia el progreso
                setRecordingStatus("inactive"); // Restablece el estado
              }}
            >
              {/* Icono del micrófono */}
              <DropMIC fillColor={isHovered || open ? "#FFF" : "#B4B4B4"} />
              {/* Etiqueta del micrófono seleccionado o mensaje de permiso */}
              <span className="overflow-hidden whitespace-nowrap overflow-ellipsis w-28 ml-6">
                {isMicrophonePermissionAllowed ? selectedMic?.label : "Se necesita permiso"}
              </span>
              {/* Icono de flecha hacia abajo */}
              <ChevronDownIcon
                className={`${open ? 'text-white' : 'text-customGray-250 hover:text-white'}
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
                        {/* Lista de micrófonos disponibles */}
                        {mics.map(
                          (item, index) => {
                            return (
                              item?.kind === "audioinput" && (
                                <div
                                  key={`mics_${index}`}
                                  className={`my-1 pl-4 pr-2 text-white text-left flex`}
                                >
                                  {/* Icono de selección para el micrófono activo */}
                                  <span className="w-6 mr-2 flex items-center justify-center">
                                    {selectedMic?.label === item?.label && (
                                      <CheckIcon className='h-5 w-5' />
                                    )}
                                  </span>
                                  {/* Botón para seleccionar un micrófono */}
                                  <button
                                    className={`flex flex-1 w-full text-left`}
                                    value={item?.deviceId}
                                    onClick={() => {
                                      setSelectedMic(
                                        (s) => ({
                                          ...s,
                                          label: item?.label,
                                          id: item?.deviceId,
                                        })
                                      );
                                      changeMic(item?.deviceId); // Cambia el micrófono
                                      if (mediaRecorder.current !== null && mediaRecorder.current.state === "recording") {
                                        stopRecording(); // Detiene la grabación si está activa
                                      }
                                      setRecordingProgress(0); // Reinicia el progreso
                                      setRecordingStatus("inactive"); // Restablece el estado
                                    }}
                                  >
                                    {item?.label ? (
                                      <span>{item?.label}</span>
                                    ) : (
                                      <span>{`Micrófono ${index + 1}`}</span>
                                    )}
                                  </button>
                                </div>
                              )
                            );
                          }
                        )}

                        {/* Separador */}
                        <hr className='border border-gray-50 mt-2 mb-1' />

                        {/* Sección para probar el micrófono */}
                        {micOn ? (
                          <div className="my-1 pr-2 text-white flex flex-1 w-full text-left mb-2 pl-4">
                            {/* Icono de prueba de micrófono */}
                            <span className="mr-4 mt-1">
                              <TestMic />
                            </span>
                            {/* Barra de volumen */}
                            <div className="w-36 mt-3 bg-gray-450 rounded-full h-1 dark:bg-gray-700">
                              <div
                                className="bg-white opacity-50 h-1 rounded-full"
                                style={{ width: `${volume / 256 * 100}%` }}
                              ></div>
                            </div>

                            {/* Botón para iniciar grabación */}
                            {recordingStatus === "inactive" && (
                              <button
                                className='w-16 h-7 text-xs rounded ml-5 bg-gray-450'
                                onClick={startRecording}
                              >
                                Grabar
                              </button>
                            )}

                            {/* Botón para reproducir grabación */}
                            {recordingStatus === "stopped recording" && (
                              <button
                                className='w-16 h-7 text-xs rounded ml-5 bg-gray-450'
                                onClick={handlePlaying}
                              >
                                Reproducir
                              </button>
                            )}

                            {/* Botón para detener grabación */}
                            {recordingStatus === "recording" && (
                              <button
                                className='w-16 h-7 text-xs rounded ml-5 bg-gray-450 relative z-0'
                                onClick={stopRecording}
                              >
                                <div
                                  className='h-7 rounded bg-[#6F767E] absolute top-0 left-0'
                                  style={{ width: `${recordingProgress}%` }}
                                >
                                  <PauseButton />
                                </div>
                              </button>
                            )}

                            {/* Botón para detener reproducción */}
                            {recordingStatus === "playing" && (
                              <button
                                className='w-16 h-7 text-xs rounded ml-5 bg-gray-450 relative z-0'
                                onClick={handlePlaying}
                              >
                                <div
                                  className='h-7 rounded bg-[#6F767E] absolute top-0 left-0'
                                  style={{ width: `${audioProgress}%` }}
                                >
                                  <PauseButton />
                                </div>
                              </button>
                            )}
                          </div>
                        ) : (
                          // Mensaje si el micrófono está apagado
                          <div className='text-[#747B84] flex flex-1 items-center w-full mb-2 pl-5'>
                            <TestMicOff />
                            Activa el micrófono para probarlo
                          </div>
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
      {/* Elemento de audio para reproducir la grabación */}
      <audio src={audio}></audio>
    </>
  );
}