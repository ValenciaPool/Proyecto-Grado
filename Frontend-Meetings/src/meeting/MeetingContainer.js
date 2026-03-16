// Importación de hooks de React para manejar estado, efectos, referencias y memorización
import React, { useState, useEffect, useRef, createRef, memo } from "react";
// Importación de hooks y utilidades de VideoSDK para manejar reuniones, participantes y publicación/suscripción
import { Constants, useMeeting, useParticipant, usePubSub } from "@videosdk.live/react-sdk";
// Importación de componentes de la interfaz de usuario
import { BottomBar } from "./components/BottomBar";
import { SidebarConatiner } from "../components/sidebar/SidebarContainer";
import MemorizedParticipantView from "./components/ParticipantView";
import { PresenterView } from "../components/PresenterView";
// Importación de funciones de utilidad para formatear nombres y mensajes
import { nameTructed, trimSnackBarText } from "../utils/helper";
// Importación de componentes para pantallas de espera y diálogos de confirmación
import WaitingToJoinScreen from "../components/screens/WaitingToJoinScreen";
import ConfirmBox from "../components/ConfirmBox";
// Importación de hooks personalizados para detectar dispositivos móviles y tablets
import useIsMobile from "../hooks/useIsMobile";
import useIsTab from "../hooks/useIsTab";
// Importación de hook para consultas de medios responsivas
import { useMediaQuery } from "react-responsive";
// Importación de la librería de notificaciones toast
import { toast } from "react-toastify";
// Importación del contexto de la aplicación de reuniones
import { useMeetingAppContext } from "../MeetingAppContextDef";

// Componente principal que contiene la interfaz de la reunión
export function MeetingContainer({
  onMeetingLeave, // Función para manejar la salida de la reunión
  setIsMeetingLeft, // Función para establecer el estado de salida de la reunión
}) {
  // Obtiene funciones para establecer los dispositivos seleccionados desde el contexto
  const {
    setSelectedMic,
    setSelectedWebcam,
    setSelectedSpeaker,
  } = useMeetingAppContext();

  // Estado para almacenar los IDs de los participantes
  const [participantsData, setParticipantsData] = useState([]);

  // Componente memorizado para manejar el flujo de audio de un participante
  const ParticipantMicStream = memo(({ participantId }) => {
    // Obtiene el flujo de micrófono del participante usando el hook useParticipant
    const { micStream } = useParticipant(participantId);
  
    // Efecto para reproducir el audio del participante cuando el flujo está disponible
    useEffect(() => {
      if (micStream) {
        const mediaStream = new MediaStream();
        mediaStream.addTrack(micStream.track);
  
        const audioElement = new Audio();
        audioElement.srcObject = mediaStream;
        audioElement.play();
      }
    }, [micStream, participantId]); 
  
    return null; // No renderiza nada en la interfaz
  }, [participantsData]);

  // Obtiene la función para manejar participantes que levantan la mano desde el contexto
  const { useRaisedHandParticipants } = useMeetingAppContext();
  // Altura fija de la barra inferior
  const bottomBarHeight = 60;

  // Estados para manejar las dimensiones del contenedor y el estado de la reunión
  const [containerHeight, setContainerHeight] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const [localParticipantAllowedJoin, setLocalParticipantAllowedJoin] = useState(null);
  const [meetingErrorVisible, setMeetingErrorVisible] = useState(false);
  const [meetingError, setMeetingError] = useState(false);

  // Referencias para la reunión y el contenedor
  const mMeetingRef = useRef();
  const containerRef = createRef();
  const containerHeightRef = useRef();
  const containerWidthRef = useRef();

  // Actualiza las referencias de altura y ancho del contenedor
  useEffect(() => {
    containerHeightRef.current = containerHeight;
    containerWidthRef.current = containerWidth;
  }, [containerHeight, containerWidth]);

  // Detecta si el dispositivo es móvil, tablet o escritorio
  const isMobile = useIsMobile();
  const isTab = useIsTab();
  const isLGDesktop = useMediaQuery({ minWidth: 1024, maxWidth: 1439 });
  const isXLDesktop = useMediaQuery({ minWidth: 1440 });

  // Determina el ancho del contenedor de la barra lateral según el tipo de dispositivo
  const sideBarContainerWidth = isXLDesktop
    ? 400
    : isLGDesktop
      ? 360
      : isTab
        ? 320
        : isMobile
          ? 280
          : 240;

  // Efecto para actualizar las dimensiones del contenedor al montar y al redimensionar la ventana
  useEffect(() => {
    containerRef.current?.offsetHeight &&
      setContainerHeight(containerRef.current.offsetHeight);
    containerRef.current?.offsetWidth &&
      setContainerWidth(containerRef.current.offsetWidth);

    window.addEventListener("resize", ({ target }) => {
      containerRef.current?.offsetHeight &&
        setContainerHeight(containerRef.current.offsetHeight);
      containerRef.current?.offsetWidth &&
        setContainerWidth(containerRef.current.offsetWidth);
    });
  }, [containerRef]);

  // Obtiene la función para manejar participantes que levantan la mano
  const { participantRaisedHand } = useRaisedHandParticipants();

  // Maneja la salida de la reunión
  const _handleMeetingLeft = () => {
    setIsMeetingLeft(true);
  };

  // Maneja los cambios en el estado de grabación y muestra notificaciones
  const _handleOnRecordingStateChanged = ({ status }) => {
    if (
      status === Constants.recordingEvents.RECORDING_STARTED ||
      status === Constants.recordingEvents.RECORDING_STOPPED
    ) {
      toast(
        `${status === Constants.recordingEvents.RECORDING_STARTED
          ? "La grabación de la reunión ha comenzado"
          : "La grabación de la reunión ha terminado."
        }`,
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
  };

  // Configura la calidad de video de un participante al unirse
  function onParticipantJoined(participant) {
    participant && participant.setQuality("high");
  }

  // Maneja la respuesta de entrada a la reunión para el participante local
  function onEntryResponded(participantId, name) {
    if (mMeetingRef.current?.localParticipant?.id === participantId) {
      if (name === "allowed") {
        setLocalParticipantAllowedJoin(true);
      } else {
        setLocalParticipantAllowedJoin(false);
        setTimeout(() => {
          _handleMeetingLeft();
        }, 3000);
      }
    }
  }

  // Ejecuta acciones al unirse a la reunión
  function onMeetingJoined() {
    console.log("onMeetingJoined");
  }

  // Ejecuta acciones al salir de la reunión, reinicia dispositivos y llama a la función de salida
  function onMeetingLeft() {
    setSelectedMic({ id: null, label: null });
    setSelectedWebcam({ id: null, label: null });
    setSelectedSpeaker({ id: null, label: null });
    onMeetingLeave();
  }

  // Maneja errores de la reunión y muestra notificaciones con sonidos
  const _handleOnError = (data) => {
    const { code, message } = data;
    console.log("meetingErr", code, message);

    const joiningErrCodes = [
      4001, 4002, 4003, 4004, 4005, 4006, 4007, 4008, 4009, 4010,
    ];

    const isJoiningError = joiningErrCodes.findIndex((c) => c === code) !== -1;
    const isCriticalError = `${code}`.startsWith("500");

    new Audio(
      isCriticalError
        ? `https://static.videosdk.live/prebuilt/notification_critical_err.mp3`
        : `https://static.videosdk.live/prebuilt/notification_err.mp3`
    ).play();

    setMeetingErrorVisible(true);
    setMeetingError({
      code,
      message: isJoiningError ? "¡No se pudo unir a la reunión!" : message,
    });
  };

  // Configura el hook useMeeting con los manejadores de eventos
  const mMeeting = useMeeting({
    onParticipantJoined,
    onEntryResponded,
    onMeetingJoined,
    onMeetingLeft,
    onError: _handleOnError,
    onRecordingStateChanged: _handleOnRecordingStateChanged,
  });

  // Determina si hay una presentación activa
  const isPresenting = mMeeting.presenterId ? true : false;

  // Actualiza la lista de participantes con un retraso para evitar actualizaciones frecuentes
  useEffect(() => {
    const debounceTimeout = setTimeout(() => {
      const participantIds = Array.from(mMeeting.participants.keys());
      console.log("Debounced participantIds", participantIds);

      setParticipantsData(participantIds);
      console.log("Setting participants");
    }, 500); 

    return () => clearTimeout(debounceTimeout);
  }, [mMeeting.participants]);

  // Actualiza la referencia de la reunión
  useEffect(() => {
    mMeetingRef.current = mMeeting;
  }, [mMeeting]);

  // Escucha mensajes de "RAISE_HAND" y muestra notificaciones
  usePubSub("RAISE_HAND", {
    onMessageReceived: (data) => {
      const localParticipantId = mMeeting?.localParticipant?.id;

      const { senderId, senderName } = data;

      const isLocal = senderId === localParticipantId;

      new Audio(
        `https://static.videosdk.live/prebuilt/notification.mp3`
      ).play();

      toast(`${isLocal ? "Tú" : nameTructed(senderName, 15)} levantó la mano 🖐🏼`, {
        position: "bottom-left",
        autoClose: 4000,
        hideProgressBar: true,
        closeButton: false,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "light",
      });

      participantRaisedHand(senderId);
    },
  });

  // Escucha mensajes de "CHAT" y muestra notificaciones para mensajes de otros participantes
  usePubSub("CHAT", {
    onMessageReceived: (data) => {
      const localParticipantId = mMeeting?.localParticipant?.id;

      const { senderId, senderName, message } = data;

      const isLocal = senderId === localParticipantId;

      if (!isLocal) {
        new Audio(
          `https://static.videosdk.live/prebuilt/notification.mp3`
        ).play();

        toast(
          `${trimSnackBarText(
            `${nameTructed(senderName, 15)} dice: ${message}`
          )}`,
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
    },
  });

  // Renderiza la interfaz de la reunión
  return (
    <div className="fixed inset-0">
      <div ref={containerRef} className="h-full flex flex-col bg-gray-800">
        {typeof localParticipantAllowedJoin === "boolean" ? (
          localParticipantAllowedJoin ? (
            <>
              <div className={`flex flex-1 flex-row bg-gray-800`}>
                <div className={`flex flex-1`}>
                  {isPresenting ? (
                    <PresenterView height={containerHeight - bottomBarHeight} />
                  ) : null}
                  {isPresenting && isMobile ? (
                    participantsData.map((participantId) => (
                      <ParticipantMicStream key={participantId} participantId={participantId} />
                    ))
                  ) : (
                    <MemorizedParticipantView isPresenting={isPresenting} />
                  )}
                </div>

                <SidebarConatiner
                  height={containerHeight - bottomBarHeight}
                  sideBarContainerWidth={sideBarContainerWidth}
                />
              </div>

              <BottomBar
                bottomBarHeight={bottomBarHeight}
                setIsMeetingLeft={setIsMeetingLeft}
              />
            </>
          ) : (
            <></>
          )
        ) : (
          !mMeeting.isMeetingJoined && <WaitingToJoinScreen />
        )}
        <ConfirmBox
          open={meetingErrorVisible}
          successText="OKAY"
          onSuccess={() => {
            setMeetingErrorVisible(false);
          }}
          title={`Código de error: ${meetingError.code}`}
          subTitle={meetingError.message}
        />
      </div>
    </div>
  );
}