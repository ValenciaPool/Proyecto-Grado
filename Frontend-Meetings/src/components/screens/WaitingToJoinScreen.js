/**
 * Componente WaitingToJoinScreen
 * 
 * Pantalla de espera que se muestra mientras el usuario se une a una reunión.
 * Presenta una animación y mensajes dinámicos para mejorar la experiencia del usuario durante el proceso de conexión.
 * 
 * Funcionamiento general:
 * - Muestra una animación Lottie en el centro de la pantalla.
 * - Alterna mensajes de estado cada 3 segundos para informar al usuario sobre el progreso.
 * - Ajusta el tamaño de la animación según si el dispositivo es móvil, tablet o escritorio.
 * 
 * Métodos y hooks principales:
 * - useState (message): Controla el mensaje actual que se muestra al usuario.
 * - useRef (intervalRef): Guarda la referencia al intervalo que alterna los mensajes.
 * - useEffect: Inicia y limpia el intervalo de cambio de mensajes.
 * - useIsTab, useIsMobile: Hooks personalizados para detectar el tipo de dispositivo y ajustar el tamaño de la animación.
 * 
 * No recibe props ni expone métodos externos; su único propósito es mostrar la pantalla de espera.
 */

import React, { useEffect, useRef, useState } from "react";
import animationData from "../../../src/static/animations/join_meeting.json";
import Lottie from "lottie-react";
import useIsTab from "../../hooks/useIsTab";
import useIsMobile from "../../hooks/useIsMobile";

// Componente funcional para la pantalla de espera mientras se une a la reunión
const WaitingToJoinScreen = () => {
  // Lista de mensajes que se muestran durante la espera
  const waitingMessages = [
    { index: 0, text: "Creando una sala para ti..." },
    { index: 1, text: "Ya casi estamos..." },
  ];
  // Estado para manejar el mensaje actual mostrado
  const [message, setMessage] = useState(waitingMessages[0]);

  // Referencia para el intervalo que cambia los mensajes
  const intervalRef = useRef(null);

  /**
   * useEffect
   * Inicia un intervalo que alterna los mensajes cada 3 segundos.
   * Si el mensaje actual es el último, lo mantiene.
   * Limpia el intervalo al desmontar el componente.
   */
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setMessage((s) =>
        s.index === waitingMessages.length - 1
          ? s
          : waitingMessages[s.index + 1]
      );
    }, 3000);

    return () => {
      clearInterval(intervalRef.current);
    };
  }, []);

  // Detecta si el dispositivo es una tablet o móvil para ajustar el tamaño de la animación
  const isTab = useIsTab();
  const isMobile = useIsMobile();

  // Configuración predeterminada para la animación Lottie
  const animationDefaultOptions = {
    loop: true,
    autoplay: true,
    animationData: animationData,
    rendererSettings: {
      preserveAspectRatio: "xMidYMid slice",
    },
  };

  // Renderiza la pantalla de espera
  return (
    <div
      className="bg-gray-800"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
      }}
    >
      {/* Logo de la empresa - pantalla Waiting */}
      <div className="flex justify-center mb-6">
        <img src="/logo.png" alt="Logo System IPS" className="h-36 w-auto max-w-[360px] object-contain" />
      </div>
      {/* Contenedor de la animación y el mensaje */}
      <div className="flex flex-col">
        {/* Animación Lottie */}
        <div
          style={{
            height: isTab ? 200 : isMobile ? 200 : 250,
            width: isTab ? 200 : isMobile ? 200 : 250,
          }}
        >
          <Lottie
            loop={animationDefaultOptions.loop}
            autoplay={animationDefaultOptions.autoplay}
            animationData={animationDefaultOptions.animationData}
            rendererSettings={{
              preserveAspectRatio:
                animationDefaultOptions.rendererSettings.preserveAspectRatio,
            }}
            style={{ height: "100%", width: "100%" }}
          />
        </div>
        {/* Mensaje dinámico */}
        <h1 className="text-white text-center font-bold mt-1 text-xl">
          {message.text}
        </h1>
      </div>
    </div>
  );
};

/**
 * Métodos principales:
 * - useEffect: Controla el ciclo de vida del intervalo para alternar mensajes.
 * - setMessage: Cambia el mensaje mostrado al usuario.
 * - useIsTab, useIsMobile: Determinan el tamaño de la animación según el dispositivo.
 */

export default WaitingToJoinScreen;