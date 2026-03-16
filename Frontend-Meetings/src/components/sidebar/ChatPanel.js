import { PaperAirplaneIcon } from "@heroicons/react/24/solid";
import { useMeeting, usePubSub } from "@videosdk.live/react-sdk";
import React, { useEffect, useRef, useState } from "react";
import { formatAMPM, json_verify, nameTructed } from "../../utils/helper";

// Componente para mostrar un mensaje individual en el chat
const ChatMessage = ({ senderId, senderName, text, timestamp }) => {
  const mMeeting = useMeeting(); // Hook para obtener información de la reunión
  const localParticipantId = mMeeting?.localParticipant?.id; // ID del participante local
  const localSender = localParticipantId === senderId; // Verifica si el mensaje es del usuario local

  return (
    // Contenedor del mensaje, alineado a la derecha si es del usuario local, a la izquierda si es de otro
    <div
      className={`flex ${localSender ? "justify-end" : "justify-start"} mt-4`}
      style={{
        maxWidth: "100%",
      }}
    >
      <div
        className={`flex ${
          localSender ? "items-end" : "items-start"
        } flex-col py-1 px-2 rounded-md bg-gray-700`}
      >
        {/* Nombre del remitente, muestra "Tú" si es el usuario local, o el nombre truncado si es otro */}
        <p style={{ color: "#ffffff80" }}>
          {localSender ? "Tú" : nameTructed(senderName, 15)}
        </p>
        <div>
          {/* Texto del mensaje */}
          <p className="inline-block whitespace-pre-wrap break-words text-right text-white">
            {text}
          </p>
        </div>
        <div className="mt-1">
          {/* Hora del mensaje formateada en formato AM/PM */}
          <p className="text-xs italic" style={{ color: "#ffffff80" }}>
            {formatAMPM(new Date(timestamp))}
          </p>
        </div>
      </div>
    </div>
  );
};

// Componente para el campo de entrada de mensajes
const ChatInput = ({ inputHeight }) => {
  const [message, setMessage] = useState(""); // Estado para el texto del mensaje
  const { publish } = usePubSub("CHAT"); // Hook para publicar mensajes en el canal de chat
  const input = useRef(); // Referencia al campo de entrada

  return (
    // Contenedor del campo de entrada con altura personalizada
    <div
      className="w-full flex items-center px-2"
      style={{ height: inputHeight }}
    >
      <div className="relative w-full">
        {/* Botón para enviar el mensaje, con ícono de avión de papel */}
        <span className="absolute inset-y-0 right-0 flex mr-2 rotate-90">
          <button
            disabled={message.length < 2} // Deshabilitado si el mensaje tiene menos de 2 caracteres
            type="submit"
            className="p-1 focus:outline-none focus:shadow-outline"
            onClick={() => {
              const messageText = message.trim(); // Elimina espacios en blanco
              if (messageText.length > 0) {
                publish(messageText, { persist: true }); // Publica el mensaje
                setTimeout(() => {
                  setMessage(""); // Limpia el campo de entrada
                }, 100);
                input.current?.focus(); // Mantiene el foco en el campo de entrada
              }
            }}
          >
            <PaperAirplaneIcon
              className={`w-6 h-6 ${
                message.length < 2 ? "text-gray-500" : "text-white"
              }`} // Cambia el color según si el botón está habilitado
            />
          </button>
        </span>
        {/* Campo de entrada para escribir el mensaje */}
        <input
          type="text"
          className="py-4 text-base text-white border-gray-400 border bg-gray-750 rounded pr-10 pl-2 focus:outline-none w-full"
          placeholder="Escribe tu mensaje"
          autocomplete="off"
          ref={input}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value); // Actualiza el estado del mensaje
          }}
          onKeyPress={(e) => {
            // Envía el mensaje al presionar Enter (sin Shift)
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              const messageText = message.trim();
              if (messageText.length > 0) {
                publish(messageText, { persist: true }); // Publica el mensaje
                setTimeout(() => {
                  setMessage(""); // Limpia el campo
                }, 100);
                input.current?.focus(); // Mantiene el foco
              }
            }
          }}
        />
      </div>
    </div>
  );
};

// Componente para mostrar la lista de mensajes
const ChatMessages = ({ listHeight }) => {
  const listRef = useRef(); // Referencia al contenedor de la lista de mensajes
  const { messages } = usePubSub("CHAT"); // Hook para obtener los mensajes del canal de chat

  // Función para desplazar la lista de mensajes al final
  const scrollToBottom = (data) => {
    if (!data) {
      if (listRef.current) {
        listRef.current.scrollTop = listRef.current.scrollHeight; // Desplaza al final
      }
    } else {
      const { text } = data;
      // Verifica si el mensaje es un JSON válido y de tipo "CHAT"
      if (json_verify(text)) {
        const { type } = JSON.parse(text);
        if (type === "CHAT") {
          if (listRef.current) {
            listRef.current.scrollTop = listRef.current.scrollHeight; // Desplaza al final
          }
        }
      }
    }
  };

  // Efecto para desplazar la lista al final cuando cambian los mensajes
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return messages ? (
    // Contenedor de la lista de mensajes con desplazamiento vertical
    <div ref={listRef} style={{ overflowY: "scroll", height: listHeight }}>
      <div className="p-4">
        {/* Mapea y renderiza cada mensaje */}
        {messages.map((msg, i) => {
          const { senderId, senderName, message, timestamp } = msg;
          return (
            <ChatMessage
              key={`chat_item_${i}`} // Clave única para cada mensaje
              {...{ senderId, senderName, text: message, timestamp }}
            />
          );
        })}
      </div>
    </div>
  ) : (
    // Mensaje si no hay mensajes disponibles
    <p>No hay mensajes</p>
  );
};

// Componente principal del panel de chat
export function ChatPanel({ panelHeight }) {
  const inputHeight = 72; // Altura fija del campo de entrada
  const listHeight = panelHeight - inputHeight; // Altura de la lista de mensajes

  return (
    <div>
      {/* Renderiza la lista de mensajes */}
      <ChatMessages listHeight={listHeight} />
      {/* Renderiza el campo de entrada */}
      <ChatInput inputHeight={inputHeight} />
    </div>
  );
}