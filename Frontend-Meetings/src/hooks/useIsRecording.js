// Importa el hook useMemo desde React
import { useMemo } from "react";

// Importa constantes y el hook useMeeting desde el SDK de VideoSDK Live
import { Constants, useMeeting } from "@videosdk.live/react-sdk";

// Hook personalizado para determinar si se está grabando la reunión
const useIsRecording = () => {
  // Extrae el estado de grabación desde el hook useMeeting
  const { recordingState } = useMeeting();

  // Calcula y memoriza si el estado indica que la grabación ha comenzado o está deteniéndose
  const isRecording = useMemo(
    () =>
      recordingState === Constants.recordingEvents.RECORDING_STARTED || // Grabación iniciada
      recordingState === Constants.recordingEvents.RECORDING_STOPPING, // Grabación deteniéndose
    [recordingState] // Se vuelve a calcular solo si recordingState cambia
  );

  // Retorna true si se está grabando, de lo contrario false
  return isRecording;
};

// Exporta el hook personalizado
export default useIsRecording;
