// Importación de React y componentes/contextos necesarios
import React from "react";
import { useMeetingAppContext } from "../MeetingAppContextDef"; // Contexto que contiene configuraciones de la reunión
import { ParticipantView } from "./ParticipantView"; // Componente que muestra un participante individual

// Componente memorizado para evitar renderizados innecesarios
const MemoizedParticipant = React.memo(
  ParticipantView,
  // Solo vuelve a renderizar si el ID del participante cambia
  (prevProps, nextProps) => {
    return prevProps.participantId === nextProps.participantId;
  }
);

// Componente que organiza una cuadrícula con los participantes
function ParticipantGrid({ participantIds, isPresenting }) {
  const { sideBarMode } = useMeetingAppContext(); // Obtiene si el sidebar está activo desde el contexto

  // Verifica si el dispositivo es móvil
  const isMobile = window.matchMedia("only screen and (max-width: 768px)").matches;

  // Calcula cuántos participantes mostrar por fila, según si es móvil o si se está presentando
  const perRow =
    isMobile || isPresenting
      ? participantIds.length < 4
        ? 1
        : participantIds.length < 9
        ? 2
        : 3
      : participantIds.length < 5
      ? 2
      : participantIds.length < 7
      ? 3
      : participantIds.length < 9
      ? 4
      : participantIds.length < 10
      ? 3
      : participantIds.length < 11
      ? 4
      : 4;

  return (
    // Contenedor principal con clases condicionales para espaciado según cantidad de participantes y modo
    <div
      className={`flex flex-col md:flex-row flex-grow m-3 items-center justify-center ${
        participantIds.length < 2 && !sideBarMode && !isPresenting
          ? "md:px-16 md:py-2"
          : participantIds.length < 3 && !sideBarMode && !isPresenting
          ? "md:px-16 md:py-8"
          : participantIds.length < 4 && !sideBarMode && !isPresenting
          ? "md:px-16 md:py-4"
          : participantIds.length > 4 && !sideBarMode && !isPresenting
          ? "md:px-14"
          : "md:px-0"
      }`}
    >
      <div className="flex flex-col w-full h-full">
        {/** Crea tantas filas como se necesiten para mostrar todos los participantes según el cálculo anterior */}
        {Array.from(
          { length: Math.ceil(participantIds.length / perRow) },
          (_, i) => {
            return (
              <div
                key={`participant-${i}`}
                className={`flex flex-1 ${
                  isPresenting
                    ? participantIds.length === 1
                      ? "justify-start items-start"
                      : "items-center justify-center"
                    : "items-center justify-center"
                }`}
              >
                {/** Renderiza los participantes por fila */}
                {participantIds
                  .slice(i * perRow, (i + 1) * perRow) // Divide en bloques por fila
                  .map((participantId) => {
                    return (
                      <div
                        key={`participant_${participantId}`}
                        className={`flex flex-1 ${
                          isPresenting
                            ? participantIds.length === 1
                              ? "md:h-48 md:w-44 xl:w-52 xl:h-48"
                              : participantIds.length === 2
                              ? "md:w-44 xl:w-56"
                              : "md:w-44 xl:w-48"
                            : "w-full"
                        } items-center justify-center h-full ${
                          participantIds.length === 1
                            ? "md:max-w-7xl 2xl:max-w-[1480px]"
                            : "md:max-w-lg 2xl:max-w-2xl"
                        } overflow-clip overflow-hidden p-1`}
                      >
                        {/** Renderiza componente individual del participante memorizado */}
                        <MemoizedParticipant participantId={participantId} />
                      </div>
                    );
                  })}
              </div>
            );
          }
        )}
      </div>
    </div>
  );
}

// Exporta una versión memorizada del componente de cuadrícula de participantes
export const MemoizedParticipantGrid = React.memo(
  ParticipantGrid,
  // Solo se vuelve a renderizar si la lista de IDs o el estado de presentación cambian
  (prevProps, nextProps) => {
    return (
      JSON.stringify(prevProps.participantIds) ===
        JSON.stringify(nextProps.participantIds) &&
      prevProps.isPresenting === nextProps.isPresenting
    );
  }
);
