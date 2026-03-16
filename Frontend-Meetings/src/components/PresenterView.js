// Importación de hooks y componentes necesarios desde VideoSDK y otros archivos del proyecto
import { useMeeting, useParticipant } from "@videosdk.live/react-sdk";
import { useEffect, useMemo, useRef } from "react";
import ReactPlayer from "react-player"; // Reproductor de video
import MicOffSmallIcon from "../icons/MicOffSmallIcon"; // Icono de micrófono apagado
import ScreenShareIcon from "../icons/ScreenShareIcon"; // Icono de compartir pantalla
import SpeakerIcon from "../icons/SpeakerIcon"; // Icono de altavoz (hablante activo)
import { nameTructed } from "../utils/helper"; // Función utilitaria para truncar nombres
import { CornerDisplayName } from "./ParticipantView"; // Componente para mostrar nombre en pantalla

// Componente que muestra al presentador activo
export function PresenterView({ height }) {
  const mMeeting = useMeeting(); // Hook que accede a información de la reunión
  const presenterId = mMeeting?.presenterId; // Obtiene el ID del presentador actual

  const videoPlayer = useRef(); // Referencia para el reproductor de video

  // Hook que obtiene la información del participante presentador
  const {
    micOn, // Si el micrófono está encendido
    webcamOn, // Si la cámara está encendida
    isLocal, // Si es el usuario local
    screenShareStream, // Stream de video compartido
    screenShareAudioStream, // Stream de audio compartido
    screenShareOn, // Si está compartiendo pantalla
    displayName, // Nombre mostrado del presentador
    isActiveSpeaker, // Si es el hablante activo
  } = useParticipant(presenterId);

  // Crea el MediaStream para mostrar el video compartido
  const mediaStream = useMemo(() => {
    if (screenShareOn) {
      const mediaStream = new MediaStream();
      mediaStream.addTrack(screenShareStream.track); // Agrega el track de video
      return mediaStream;
    }
  }, [screenShareStream, screenShareOn]);

  const audioPlayer = useRef(); // Referencia para el reproductor de audio

  // Efecto para reproducir el audio del presentador remoto (si hay audio compartido)
  useEffect(() => {
    if (
      !isLocal &&
      audioPlayer.current &&
      screenShareOn &&
      screenShareAudioStream
    ) {
      const mediaStream = new MediaStream();
      mediaStream.addTrack(screenShareAudioStream.track); // Agrega el track de audio

      audioPlayer.current.srcObject = mediaStream;
      audioPlayer.current.play().catch((err) => {
        if (
          err.message ===
          "play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD"
        ) {
          console.error("audio" + err.message); // Error de reproducción automática
        }
      });
    } else {
      audioPlayer.current.srcObject = null; // Si no hay audio, se limpia el stream
    }
  }, [screenShareAudioStream, screenShareOn, isLocal]);

  return (
    <div
      className={` bg-gray-750 rounded m-2 relative overflow-hidden w-full h-[${
        height - "xl:p-6 lg:p-[52px] md:p-[26px] p-1"
      }] `}
    >
      {/* Reproductor de audio oculto para el audio compartido */}
      <audio autoPlay playsInline controls={false} ref={audioPlayer} />

      <div className={"video-contain absolute h-full w-full"}>
        {/* Reproductor de video para el stream compartido */}
        <ReactPlayer
          ref={videoPlayer}
          playsinline // Muy importante para la compatibilidad móvil
          playIcon={<></>}
          pip={false}
          light={false}
          controls={false}
          muted={true}
          playing={true}
          url={mediaStream} // URL del MediaStream
          height={"100%"}
          width={"100%"}
          style={{
            filter: isLocal ? "blur(1rem)" : undefined, // Aplica desenfoque si es el usuario local
          }}
          onError={(err) => {
            console.log(err, "Error en video del presentador");
          }}
        />

        {/* Indicador de nombre y estado del presentador */}
        <div
          className="bottom-2 left-2 bg-gray-750 p-2 absolute rounded-md flex items-center justify-center"
          style={{
            transition: "all 200ms",
            transitionTimingFunction: "linear",
          }}
        >
          {/* Muestra icono si el micrófono está apagado o si es hablante activo */}
          {!micOn ? (
            <MicOffSmallIcon fillcolor="white" />
          ) : micOn && isActiveSpeaker ? (
            <SpeakerIcon />
          ) : (
            <></>
          )}

          {/* Muestra el nombre del presentador */}
          <p className="text-sm text-white">
            {isLocal
              ? `Estás presentando`
              : `${nameTructed(displayName, 15)} está presentando`}
          </p>
        </div>

        {/* Vista exclusiva para el presentador local */}
        {isLocal ? (
          <>
            {/* Ventana superpuesta para indicar que se está presentando */}
            <div className="p-10 rounded-2xl flex flex-col items-center justify-center absolute top-1/2 left-1/2 bg-gray-750 transform -translate-x-1/2 -translate-y-1/2">
              <ScreenShareIcon
                style={{ height: 48, width: 48, color: "white" }}
              />
              <div className="mt-4">
                <p className="text-white text-xl font-semibold">
                  Estás presentando a todos
                </p>
              </div>
              <div className="mt-8">
                {/* Botón para detener la presentación */}
                <button
                  className="bg-purple-550 text-white px-4 py-2 rounded text-sm text-center font-medium"
                  onClick={(e) => {
                    e.stopPropagation();
                    mMeeting.toggleScreenShare(); // Detiene la compartición de pantalla
                  }}
                >
                  DETENER PRESENTACIÓN
                </button>
              </div>
            </div>

            {/* Muestra el nombre y estado del presentador en la esquina */}
            <CornerDisplayName
              {...{
                isLocal,
                displayName,
                micOn,
                webcamOn,
                isPresenting: true,
                participantId: presenterId,
                isActiveSpeaker,
              }}
            />
          </>
        ) : (
          <></>
        )}
      </div>
    </div>
  );
}
