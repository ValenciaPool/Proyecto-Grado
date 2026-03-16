import { useMeeting, useParticipant } from "@videosdk.live/react-sdk";
import React, { useMemo } from "react";
import MicOffIcon from "../../icons/ParticipantTabPanel/MicOffIcon";
import MicOnIcon from "../../icons/ParticipantTabPanel/MicOnIcon";
import RaiseHand from "../../icons/ParticipantTabPanel/RaiseHand";
import VideoCamOffIcon from "../../icons/ParticipantTabPanel/VideoCamOffIcon";
import VideoCamOnIcon from "../../icons/ParticipantTabPanel/VideoCamOnIcon";
import { useMeetingAppContext } from "../../MeetingAppContextDef";
import { nameTructed } from "../../utils/helper";

// Componente para mostrar un elemento de la lista de participantes
function ParticipantListItem({ participantId, raisedHand }) {
  // Obtiene información del participante usando el hook useParticipant
  const { micOn, webcamOn, displayName, isLocal } =
    useParticipant(participantId);

  return (
    // Contenedor de un participante con diseño de fondo gris y bordes redondeados
    <div className="mt-2 m-2 p-2 bg-gray-700 rounded-lg mb-0">
      <div className="flex flex-1 items-center justify-center relative">
        {/* Avatar con la inicial del nombre del participante */}
        <div
          style={{
            color: "#212032",
            backgroundColor: "#757575",
          }}
          className="h-10 w-10 text-lg mt-0 rounded overflow-hidden flex relative items-center justify-center"
        >
          {displayName?.charAt(0).toUpperCase()}
        </div>
        {/* Nombre del participante, muestra "Tú" si es el usuario local */}
        <div className="ml-2 mr-1 flex flex-1">
          <p className="text-base text-white overflow-hidden whitespace-pre-wrap overflow-ellipsis">
            {isLocal ? "Tú" : nameTructed(displayName, 15)}
          </p>
        </div>
        {/* Icono de mano levantada si el participante tiene la mano levantada */}
        {raisedHand && (
          <div className="flex items-center justify-center m-1 p-1">
            <RaiseHand fillcolor={"#fff"} />
          </div>
        )}
        {/* Icono del estado del micrófono (encendido o apagado) */}
        <div className="m-1 p-1">{micOn ? <MicOnIcon /> : <MicOffIcon />}</div>
        {/* Icono del estado de la cámara (encendida o apagada) */}
        <div className="m-1 p-1">
          {webcamOn ? <VideoCamOnIcon /> : <VideoCamOffIcon />}
        </div>
      </div>
    </div>
  );
}

// Componente principal del panel de participantes
export function ParticipantPanel({ panelHeight }) {
  // Obtiene la lista de participantes con manos levantadas desde el contexto
  const { raisedHandsParticipants } = useMeetingAppContext();
  // Obtiene información de la reunión usando el hook useMeeting
  const mMeeting = useMeeting();
  const participants = mMeeting.participants;

  // Ordena los participantes, priorizando aquellos con manos levantadas
  const sortedRaisedHandsParticipants = useMemo(() => {
    const participantIds = [...participants.keys()];

    // Filtra los participantes que no tienen la mano levantada
    const notRaised = participantIds.filter(
      (pID) =>
        raisedHandsParticipants.findIndex(
          ({ participantId: rPID }) => rPID === pID
        ) === -1
    );

    // Ordena los participantes con manos levantadas por tiempo de levantamiento
    const raisedSorted = raisedHandsParticipants.sort((a, b) => {
      if (a.raisedHandOn > b.raisedHandOn) {
        return -1;
      }
      if (a.raisedHandOn < b.raisedHandOn) {
        return 1;
      }
      return 0;
    });

    // Combina los participantes con manos levantadas y los que no
    const combined = [
      ...raisedSorted.map(({ participantId: p }) => ({
        raisedHand: true,
        participantId: p,
      })),
      ...notRaised.map((p) => ({ raisedHand: false, participantId: p })),
    ];

    return combined;
  }, [raisedHandsParticipants, participants]);

  // Función para filtrar los participantes (en este caso, simplemente retorna la lista ordenada)
  const filterParticipants = (sortedRaisedHandsParticipants) =>
    sortedRaisedHandsParticipants;

  // Memoriza la lista de participantes filtrada para optimizar el rendimiento
  const part = useMemo(
    () => filterParticipants(sortedRaisedHandsParticipants, participants),
    [sortedRaisedHandsParticipants, participants]
  );

  return (
    // Contenedor principal del panel con desplazamiento vertical
    <div
      className={`flex w-full flex-col bg-gray-750 overflow-y-auto `}
      style={{ height: panelHeight }}
    >
      <div
        className="flex flex-col flex-1"
        style={{ height: panelHeight - 100 }}
      >
        {/* Mapea y renderiza cada participante en la lista */}
        {[...participants.keys()].map((participantId, index) => {
          const { raisedHand, participantId: peerId } = part[index];
          return (
            <ParticipantListItem
              participantId={peerId}
              raisedHand={raisedHand}
            />
          );
        })}
      </div>
    </div>
  );
}