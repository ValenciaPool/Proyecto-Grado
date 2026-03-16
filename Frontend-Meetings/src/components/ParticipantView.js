// Importa componentes de Headless UI para crear un popover y transiciones
import { Popover, Transition } from "@headlessui/react";
// Importa el ícono de cerrar desde Heroicons
import { XMarkIcon } from "@heroicons/react/24/outline";
// Hook para obtener información del participante desde el SDK de VideoSDK
import { useParticipant } from "@videosdk.live/react-sdk";
// Importa Fragment, useEffect, useMemo, useRef y useState desde React
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
// Componente para reproducir video
import ReactPlayer from "react-player";
// Hook para detectar tamaños de pantalla
import { useMediaQuery } from "react-responsive";
// Hook personalizado para detectar si el dispositivo es móvil
import useIsMobile from "../hooks/useIsMobile";
// Hook personalizado para detectar si el dispositivo es una tablet
import useIsTab from "../hooks/useIsTab";
// Hook personalizado para obtener el tamaño de la ventana
import useWindowSize from "../hooks/useWindowSize";
// Ícono para micrófono apagado
import MicOffSmallIcon from "../icons/MicOffSmallIcon";
// Ícono para mostrar estado de la red
import NetworkIcon from "../icons/NetworkIcon";
// Ícono para indicar que el participante está hablando
import SpeakerIcon from "../icons/SpeakerIcon";
// Funciones de utilidad para calcular la calidad de la conexión y truncar nombres
import { getQualityScore, nameTructed } from "../utils/common";
// Importa ReactDOM para manejar portales
import * as ReactDOM from "react-dom";
// Hook personalizado para acceder al contexto de la reunión
import { useMeetingAppContext } from "../MeetingAppContextDef";

// Componente CornerDisplayName que muestra el nombre del participante y estadísticas
export const CornerDisplayName = ({
  participantId, // ID del participante
  isPresenting, // Indica si el participante está compartiendo pantalla
  displayName, // Nombre del participante
  isLocal, // Indica si es el usuario local
  micOn, // Indica si el micrófono está encendido
  mouseOver, // Indica si el mouse está sobre el componente
  isActiveSpeaker, // Indica si el participante está hablando activamente
}) => {
  // Detecta si el dispositivo es móvil
  const isMobile = useIsMobile();
  // Detecta si el dispositivo es una tablet
  const isTab = useIsTab();
  // Detecta si la pantalla es de tamaño LG (1024-1439px)
  const isLGDesktop = useMediaQuery({ minWidth: 1024, maxWidth: 1439 });
  // Detecta si la pantalla es de tamaño XL (1440px o más)
  const isXLDesktop = useMediaQuery({ minWidth: 1440 });

  // Obtiene la altura de la ventana
  const { height: windowHeight } = useWindowSize();

  // Estado para almacenar la referencia de la altura del contenedor de estadísticas
  const [statsBoxHeightRef, setStatsBoxHeightRef] = useState(null);
  // Estado para almacenar la referencia del ancho del contenedor de estadísticas
  const [statsBoxWidthRef, setStatsBoxWidthRef] = useState(null);

  // Estado para almacenar las coordenadas del botón
  const [coords, setCoords] = useState({}); // Almacena las coordenadas actuales del botón

  // Calcula la altura del contenedor de estadísticas
  const statsBoxHeight = useMemo(
    () => statsBoxHeightRef?.offsetHeight,
    [statsBoxHeightRef]
  );

  // Calcula el ancho del contenedor de estadísticas
  const statsBoxWidth = useMemo(
    () => statsBoxWidthRef?.offsetWidth,
    [statsBoxWidthRef]
  );

  // Determina el tamaño del ícono de red según el tamaño de la pantalla
  const analyzerSize = isXLDesktop
    ? 32
    : isLGDesktop
    ? 28
    : isTab
    ? 24
    : isMobile
    ? 20
    : 18;

  // Determina si se debe mostrar el componente basado en el estado del mouse
  const show = useMemo(() => mouseOver, [mouseOver]);

  // Obtiene los flujos de video, audio y pantalla compartida, además de funciones para estadísticas
  const {
    webcamStream,
    micStream,
    screenShareStream,
    getVideoStats,
    getAudioStats,
    getShareStats,
    getShareAudioStats
  } = useParticipant(participantId);

  // Referencia para el intervalo de actualización de estadísticas
  const statsIntervalIdRef = useRef();
  // Estado para almacenar la puntuación de calidad
  const [score, setScore] = useState({});
  // Estado para almacenar estadísticas de audio
  const [audioStats, setAudioStats] = useState({});
  // Estado para almacenar estadísticas de video
  const [videoStats, setVideoStats] = useState({});

  // Función para actualizar las estadísticas de calidad
  const updateStats = async () => {
    let stats = [];
    let audioStats = [];
    let videoStats = [];
    if (isPresenting) {
      stats = await getShareStats(); // Obtiene estadísticas de pantalla compartida
    } else if (webcamStream) {
      stats = await getVideoStats(); // Obtiene estadísticas de video
    } else if (micStream) {
      stats = await getAudioStats(); // Obtiene estadísticas de audio
    }

    if (webcamStream || micStream || isPresenting) {
      videoStats = isPresenting ? await getShareStats() : await getVideoStats();
      audioStats = isPresenting ? await getShareAudioStats() : await getAudioStats();
    }

    // Calcula la puntuación de calidad
    let score = stats
      ? stats.length > 0
        ? getQualityScore(stats[0])
        : 100
      : 100;

    setScore(score);
    setAudioStats(audioStats);
    setVideoStats(videoStats);
  };

  // Arreglo con las métricas de calidad para audio y video
  const qualityStateArray = [
    { label: "", audio: "Audio", video: "Video" },
    {
      label: "Latencia",
      audio:
        audioStats && audioStats[0]?.rtt ? `${audioStats[0]?.rtt} ms` : "-",
      video:
        videoStats && videoStats[0]?.rtt ? `${videoStats[0]?.rtt} ms` : "-",
    },
    {
      label: "Jitter",
      audio:
        audioStats && audioStats[0]?.jitter
          ? `${parseFloat(audioStats[0]?.jitter).toFixed(2)} ms`
          : "-",
      video:
        videoStats && videoStats[0]?.jitter
          ? `${parseFloat(videoStats[0]?.jitter).toFixed(2)} ms`
          : "-",
    },
    {
      label: "Pérdida de paquetes",
      audio: audioStats
        ? audioStats[0]?.packetsLost
          ? `${parseFloat(
              (audioStats[0]?.packetsLost * 100) / audioStats[0]?.totalPackets
            ).toFixed(2)}%`
          : "-"
        : "-",
      video: videoStats
        ? videoStats[0]?.packetsLost
          ? `${parseFloat(
              (videoStats[0]?.packetsLost * 100) / videoStats[0]?.totalPackets
            ).toFixed(2)}%`
          : "-"
        : "-",
    },
    {
      label: "Tasa de bits",
      audio:
        audioStats && audioStats[0]?.bitrate
          ? `${parseFloat(audioStats[0]?.bitrate).toFixed(2)} kb/s`
          : "-",
      video:
        videoStats && videoStats[0]?.bitrate
          ? `${parseFloat(videoStats[0]?.bitrate).toFixed(2)} kb/s`
          : "-",
    },
    {
      label: "Tasa de fotogramas",
      audio: "-",
      video:
        videoStats &&
        (videoStats[0]?.size?.framerate === null ||
          videoStats[0]?.size?.framerate === undefined)
          ? "-"
          : `${videoStats ? videoStats[0]?.size?.framerate : "-"}`,
    },
    {
      label: "Resolución",
      audio: "-",
      video: videoStats
        ? videoStats && videoStats[0]?.size?.width === null
          ? "-"
          : `${videoStats[0]?.size?.width}x${videoStats[0]?.size?.height}`
        : "-",
    },
    {
      label: "Códec",
      audio: audioStats && audioStats[0]?.codec ? audioStats[0]?.codec : "-",
      video: videoStats && videoStats[0]?.codec ? videoStats[0]?.codec : "-",
    },
    {
      label: "Capas actuales",
      audio: "-",
      video:
        videoStats && !isLocal
          ? videoStats && videoStats[0]?.currentSpatialLayer === null
            ? "-"
            : `S:${videoStats[0]?.currentSpatialLayer || 0} T:${
                videoStats[0]?.currentTemporalLayer || 0
              }`
          : "-",
    },
    {
      label: "Capas preferidas",
      audio: "-",
      video:
        videoStats && !isLocal
          ? videoStats && videoStats[0]?.preferredSpatialLayer === null
            ? "-"
            : `S:${videoStats[0]?.preferredSpatialLayer || 0} T:${
                videoStats[0]?.preferredTemporalLayer || 0
              }`
          : "-",
    },
  ];

  // Efecto para actualizar las estadísticas cada 500ms
  useEffect(() => {
    if (webcamStream || micStream || screenShareStream) {
      updateStats();

      if (statsIntervalIdRef.current) {
        clearInterval(statsIntervalIdRef.current);
      }

      statsIntervalIdRef.current = setInterval(updateStats, 500);
    } else {
      if (statsIntervalIdRef.current) {
        clearInterval(statsIntervalIdRef.current);
        statsIntervalIdRef.current = null;
      }
    }

    // Limpieza del intervalo al desmontar el componente
    return () => {
      if (statsIntervalIdRef.current) clearInterval(statsIntervalIdRef.current);
    };
  }, [webcamStream, micStream, screenShareStream]);

  return (
    <>
      {/* Contenedor para mostrar el nombre del participante y estado del micrófono */}
      <div
        className="absolute bottom-2 left-2 rounded-md flex items-center justify-center p-2"
        style={{
          backgroundColor: "#00000066",
          transition: "all 200ms",
          transitionTimingFunction: "linear",
          transform: `scale(${show ? 1 : 0})`,
        }}
      >
        {!micOn && !isPresenting ? (
          <MicOffSmallIcon fillcolor="white" />
        ) : micOn && isActiveSpeaker ? (
          <SpeakerIcon />
        ) : null}
        <p className="text-sm text-white ml-0.5">
          {isPresenting
            ? isLocal
              ? `Estás presentando`
              : `${nameTructed(displayName, 15)} está presentando`
            : isLocal
            ? "Tú"
            : nameTructed(displayName, 26)}
        </p>
      </div>

      {/* Contenedor para estadísticas de conexión */}
      {(webcamStream || micStream || screenShareStream) && (
        <div>
          <div
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="absolute top-2 right-2 rounded-md p-2 cursor-pointer"
          >
            <Popover className="relative">
              {({ close }) => (
                <>
                  {/* Botón para mostrar el popover de estadísticas */}
                  <Popover.Button
                    className={`absolute right-0 top-0 rounded-md flex items-center justify-center p-1.5 cursor-pointer`}
                    style={{
                      backgroundColor:
                        score > 7
                          ? "#3BA55D"
                          : score > 4
                          ? "#faa713"
                          : "#FF5D5D",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      const rect = e.target.getBoundingClientRect();
                      setCoords({
                        left: Math.round(rect.x + rect.width / 2),
                        top: Math.round(rect.y + window.scrollY),
                      });
                    }}
                  >
                    <div>
                      <NetworkIcon
                        color1={"#ffffff"}
                        color2={"#ffffff"}
                        color3={"#ffffff"}
                        color4={"#ffffff"}
                        style={{
                          height: analyzerSize * 0.6,
                          width: analyzerSize * 0.6,
                        }}
                      />
                    </div>
                  </Popover.Button>
                  <Transition
                    as={Fragment}
                    enter="transition ease-out duration-200"
                    enterFrom="opacity-0 translate-y-1"
                    enterTo="opacity-100 translate-y-0"
                    leave="transition ease-in duration-150"
                    leaveFrom="opacity-100 translate-y-0"
                    leaveTo="opacity-0 translate-y-1"
                  >
                    <Popover.Panel style={{ zIndex: 999 }} className="absolute">
                      {ReactDOM.createPortal(
                        <div
                          ref={setStatsBoxWidthRef}
                          style={{
                            top:
                              coords?.top + statsBoxHeight > windowHeight
                                ? windowHeight - statsBoxHeight - 20
                                : coords?.top,
                            left:
                              coords?.left - statsBoxWidth < 0
                                ? 12
                                : coords?.left - statsBoxWidth,
                          }}
                          className={`absolute`}
                        >
                          <div
                            ref={setStatsBoxHeightRef}
                            className="bg-gray-800 rounded-lg shadow-lg ring-1 ring-black ring-opacity-5"
                          >
                            <div
                              className={`p-[9px] flex items-center justify-between rounded-t-lg`}
                              style={{
                                backgroundColor:
                                  score > 7
                                    ? "#3BA55D"
                                    : score > 4
                                    ? "#faa713"
                                    : "#FF5D5D",
                              }}
                            >
                              <p className="text-sm text-white font-semibold">{`Puntuación de calidad: ${
                                score > 7
                                  ? "Buena"
                                  : score > 4
                                  ? "Media"
                                  : "Pobre"
                              }`}</p>

                              <button
                                className="cursor-pointer text-white hover:bg-[#ffffff33] rounded-full px-1 text-center"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  close();
                                }}
                              >
                                <XMarkIcon
                                  className="text-white"
                                  style={{ height: 16, width: 16 }}
                                />
                              </button>
                            </div>
                            <div className="flex">
                              <div className="flex flex-col">
                                {qualityStateArray.map((item, index) => {
                                  return (
                                    <div
                                      className="flex"
                                      style={{
                                        borderBottom:
                                          index === qualityStateArray.length - 1
                                            ? ""
                                            : `1px solid #ffffff33`,
                                      }}
                                    >
                                      <div className="flex flex-1 items-center w-[120px]">
                                        {index !== 0 && (
                                          <p className="text-xs text-white my-[6px] ml-2">
                                            {item.label}
                                          </p>
                                        )}
                                      </div>
                                      <div
                                        className="flex flex-1 items-center justify-center"
                                        style={{
                                          borderLeft: `1px solid #ffffff33`,
                                        }}
                                      >
                                        <p className="text-xs text-white my-[6px] w-[80px] text-center">
                                          {item.audio}
                                        </p>
                                      </div>
                                      <div
                                        className="flex flex-1 items-center justify-center"
                                        style={{
                                          borderLeft: `1px solid #ffffff33`,
                                        }}
                                      >
                                        <p className="text-xs text-white my-[6px] w-[80px] text-center">
                                          {item.video}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>,
                        document.body
                      )}
                    </Popover.Panel>
                  </Transition>
                </>
              )}
            </Popover>
          </div>
        </div>
      )}
    </>
  );
};

// Componente ParticipantView para mostrar la vista de un participante
export function ParticipantView({ participantId }) {
  // Obtiene información del participante desde el hook useParticipant
  const {
    displayName,
    webcamStream,
    micStream,
    webcamOn,
    micOn,
    isLocal,
    mode,
    isActiveSpeaker,
  } = useParticipant(participantId);

  // Obtiene el altavoz seleccionado desde el contexto de la reunión
  const { selectedSpeaker } = useMeetingAppContext();
  // Referencia para el elemento de audio
  const micRef = useRef(null);
  // Estado para detectar si el mouse está sobre el componente
  const [mouseOver, setMouseOver] = useState(false);

  // Efecto para configurar el dispositivo de audio seleccionado
  useEffect(() => {
    const isFirefox =
          navigator.userAgent.toLowerCase().indexOf("firefox") > -1;
    if (micRef.current) {
        try{
          if (!isFirefox){
            micRef.current.setSinkId(selectedSpeaker.id);
          }
        }catch(err){
          console.log("Error al configurar el dispositivo de altavoz", err);
        }
      } 
  }, [selectedSpeaker]);

  // Efecto para manejar el flujo de audio del micrófono
  useEffect(() => {
    if (micRef.current) {
      if (micOn && micStream) {
        const mediaStream = new MediaStream();
        mediaStream.addTrack(micStream.track);
        micRef.current.srcObject = mediaStream;
        micRef.current
          .play()
          .catch((error) =>
            console.error("Error al reproducir micRef.current", error)
          );
        }else {
          micRef.current.srcObject = null;
        }
      }
  }, [micStream, micOn, micRef]);

  // Calcula el flujo de video de la webcam
  const webcamMediaStream = useMemo(() => {
    if (webcamOn && webcamStream) {
      const mediaStream = new MediaStream();
      mediaStream.addTrack(webcamStream.track);
      return mediaStream;
    }
  }, [webcamStream, webcamOn]);

  // Renderiza la vista del participante si el modo es SEND_AND_RECV
  return mode === "SEND_AND_RECV" ? (
    <div
      onMouseEnter={() => {
        setMouseOver(true);
      }}
      onMouseLeave={() => {
        setMouseOver(false);
      }}
      className={`h-full w-full bg-gray-750 relative overflow-hidden rounded-lg video-cover`}
    >
      <audio ref={micRef} autoPlay muted={isLocal} />
      {webcamOn ? (
        <ReactPlayer
          playsinline // Propiedad muy importante para reproducir en línea
          playIcon={<></>}
          pip={false}
          light={false}
          controls={false}
          muted={true}
          playing={true}
          url={webcamMediaStream}
          height={"100%"}
          width={"100%"}
          onError={(err) => {
            console.log(err, "Error en el video del participante");
          }}
        />
      ) : (
        <div className="h-full w-full flex items-center justify-center">
          <div
            className={`z-10 flex items-center justify-center rounded-full bg-gray-800 2xl:h-[92px] h-[52px] 2xl:w-[92px] w-[52px]`}
          >
            <p className="text-2xl text-white">
              {String(displayName).charAt(0).toUpperCase()}
            </p>
          </div>
        </div>
      )}
      <CornerDisplayName
        {...{
          isLocal,
          displayName,
          micOn,
          webcamOn,
          isPresenting: false,
          participantId,
          mouseOver,
          isActiveSpeaker,
        }}
      />
    </div>
  ) : null;
}