// Importación de React y el hook useMemo para optimizar el cálculo de valores
import React, { useMemo } from "react";
// Importación del hook useMeeting de VideoSDK para obtener datos de la reunión
import { useMeeting } from "@videosdk.live/react-sdk";
// Importación del componente MemoizedParticipantGrid para renderizar la cuadrícula de participantes
import { MemoizedParticipantGrid } from "../../components/ParticipantGrid";

// Componente que muestra la lista de participantes en la reunión
function ParticipantsViewer({ isPresenting }) {
  // Obtiene datos de la reunión desde el hook useMeeting
  const {
    participants, // Lista de todos los participantes
    pinnedParticipants, // Participantes anclados
    activeSpeakerId, // ID del participante que está hablando activamente
    localParticipant, // Información del participante local
    localScreenShareOn, // Estado de compartir pantalla del participante local
    presenterId, // ID del presentador actual
  } = useMeeting();

  // Calcula los IDs de los participantes a mostrar, optimizado con useMemo
  const participantIds = useMemo(() => {
    // Filtra los participantes anclados, excluyendo al participante local
    const pinnedParticipantId = [...pinnedParticipants.keys()].filter(
      (participantId) => {
        return participantId !== localParticipant.id;
      }
    );
    // Filtra los participantes regulares, excluyendo los anclados y el participante local
    const regularParticipantIds = [...participants.keys()].filter(
      (participantId) => {
        return (
          ![...pinnedParticipants.keys()].includes(participantId) &&
          localParticipant.id !== participantId
        );
      }
    );

    // Crea una lista de IDs priorizando: participante local, anclados, regulares
    // Limita la cantidad de participantes según si hay una presentación activa (6) o no (16)
    const ids = [
      localParticipant.id,
      ...pinnedParticipantId,
      ...regularParticipantIds,
    ].slice(0, isPresenting ? 6 : 16);

    // Si hay un participante hablando activamente, asegura que esté en la lista
    if (activeSpeakerId) {
      if (!ids.includes(activeSpeakerId)) {
        ids[ids.length - 1] = activeSpeakerId; // Reemplaza el último ID con el del hablante activo
      }
    }
    return ids;
  }, [
    participants, // Dependencia: lista de participantes
    activeSpeakerId, // Dependencia: ID del hablante activo
    pinnedParticipants, // Dependencia: participantes anclados
    presenterId, // Dependencia: ID del presentador
    localScreenShareOn, // Dependencia: estado de compartir pantalla
  ]);

  // Renderiza la cuadrícula de participantes con los IDs calculados
  return (
    <MemoizedParticipantGrid
      participantIds={participantIds}
      isPresenting={isPresenting}
    />
  );
}

// Memoriza el componente ParticipantsViewer para evitar re-renderizados innecesarios
// Solo se re-renderiza si cambia la prop isPresenting
const MemorizedParticipantView = React.memo(
  ParticipantsViewer,
  (prevProps, nextProps) => {
    return prevProps.isPresenting === nextProps.isPresenting;
  }
);

// Exporta el componente memorizado como predeterminado
export default MemorizedParticipantView;