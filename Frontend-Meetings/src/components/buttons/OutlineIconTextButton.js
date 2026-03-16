/**
 * Componente OutlineIconTextButton
 * 
 * Botón con ícono y texto, con estilos personalizados, animación Lottie opcional, tooltip y soporte para un componente adicional a la derecha.
 * Permite animación de parpadeo cuando hay un proceso en curso y estilos dinámicos según el estado (hover, focus, deshabilitado).
 * 
 * Props:
 * - onClick: function. Función que se ejecuta al hacer clic en el botón.
 * - isFocused: boolean. Indica si el botón está enfocado.
 * - bgColor: string. Color de fondo del botón.
 * - Icon: componente. Ícono a mostrar (no se usa en este código, pero puede usarse).
 * - focusBGColor: string. Color de borde cuando el botón está enfocado.
 * - disabled: boolean. Deshabilita el botón.
 * - renderRightComponent: function. Renderiza un componente adicional a la derecha del botón.
 * - fillcolor: string. Color de relleno del ícono (no se usa en este código).
 * - lottieOption: object. Configuración para animaciones Lottie.
 * - tooltipTitle: string. Texto a mostrar en el tooltip.
 * - btnID: string. ID del botón.
 * - buttonText: string. Texto visible dentro del botón.
 * - large: boolean. Muestra el botón en tamaño grande.
 * - isRequestProcessing: boolean. Activa animación de parpadeo si hay un proceso en curso.
 * - textColor: string. Color del texto.
 * 
 * Ejemplo de uso:
 * <OutlineIconTextButton
 *   onClick={handleClick}
 *   isFocused={true}
 *   bgColor="bg-blue-500"
 *   Icon={MyIcon}
 *   focusBGColor="#333"
 *   disabled={false}
 *   renderRightComponent={() => <Extra />}
 *   lottieOption={lottieConfig}
 *   tooltipTitle="Acción"
 *   btnID="action-btn"
 *   buttonText="Acción"
 *   large={false}
 *   isRequestProcessing={false}
 *   textColor="#fff"
 * />
 */

// Importación de React y hooks necesarios
import React, { useState, useRef, useEffect } from "react";
// Importación del componente Lottie para animaciones
import Lottie from "lottie-react";
// Importación de Popper para manejar la posición del tooltip
import { createPopper } from "@popperjs/core";

// Componente principal
const OutlineIconTextButton = ({
  onClick, // Función que se ejecuta al hacer clic en el botón
  isFocused, // Estado que indica si el botón está enfocado
  bgColor, // Color de fondo del botón
  Icon, // Componente del ícono (no se usa en este código pero puede usarse)
  focusBGColor, // Color de borde cuando el botón está enfocado
  disabled, // Si el botón está deshabilitado
  renderRightComponent, // Componente opcional que se renderiza a la derecha del botón
  fillcolor, // Color de relleno del ícono (no se usa en este código)
  lottieOption, // Opciones de animación Lottie
  tooltipTitle, // Texto del tooltip
  btnID, // ID del botón
  buttonText, // Texto dentro del botón
  large, // Indica si el botón debe ser grande
  isRequestProcessing, // Estado que indica si se está procesando una solicitud (para parpadeo)
  textColor, // Color del texto
}) => {
  // Estados locales para controlar interacciones del mouse y animaciones
  const [mouseOver, setMouseOver] = useState(false); // Si el mouse está sobre el botón
  const [mouseDown, setMouseDown] = useState(false); // Si el mouse está presionando el botón
  const [blinkingState, setBlinkingState] = useState(1); // Estado de opacidad para parpadeo
  const [tooltipShow, setTooltipShow] = useState(false); // Si el tooltip está visible

  // Referencias para el botón, el tooltip y el temporizador
  const btnRef = useRef();
  const tooltipRef = useRef();
  const intervalRef = useRef();

  /**
   * openTooltip
   * Muestra el tooltip y lo posiciona debajo del botón usando Popper.
   */
  const openTooltip = () => {
    createPopper(btnRef.current, tooltipRef.current, {
      placement: "bottom", // Posición del tooltip debajo del botón
    });
    setTooltipShow(true);
  };

  /**
   * closeTooltip
   * Oculta el tooltip.
   */
  const closeTooltip = () => {
    setTooltipShow(false);
  };

  // Tamaño del ícono (puede aumentar si es botón grande)
  const iconSize = 22 * (large ? 1 : 1);

  /**
   * startBlinking
   * Inicia el parpadeo del botón alternando la opacidad cada 600ms.
   */
  const startBlinking = () => {
    intervalRef.current = setInterval(() => {
      setBlinkingState((s) => (s === 1 ? 0.4 : 1));
    }, 600);
  };

  /**
   * stopBlinking
   * Detiene el parpadeo y restablece la opacidad.
   */
  const stopBlinking = () => {
    clearInterval(intervalRef.current);
    setBlinkingState(1);
  };

  /**
   * useEffect para controlar el parpadeo dependiendo de si hay solicitud en proceso.
   * Si isRequestProcessing es true, inicia el parpadeo; si es false, lo detiene.
   */
  useEffect(() => {
    if (isRequestProcessing) {
      startBlinking();
    } else {
      stopBlinking();
    }
  }, [isRequestProcessing]);

  /**
   * useEffect para limpiar el temporizador cuando se desmonta el componente.
   */
  useEffect(() => {
    return () => {
      stopBlinking();
    };
  }, []);

  return (
    <>
      {/* Contenedor principal con referencia al botón y manejo del tooltip */}
      <div ref={btnRef} onMouseEnter={openTooltip} onMouseLeave={closeTooltip}>
        <button
          className={`flex items-center justify-center rounded-lg ${
            bgColor ? `${bgColor}` : isFocused ? "bg-white" : "bg-gray-750"
          } ${
            mouseOver
              ? "border-2 border-transparent border-solid"
              : focusBGColor
              ? `border-2 border-[${focusBGColor}] border-solid`
              : bgColor
              ? "border-2 border-transparent border-solid"
              : "border-2 border-solid border-[#ffffff33]"
          } md:m-2 m-1 cursor-pointer`}
          style={{
            transition: "all 200ms",
            transitionTimingFunction: "ease-in-out",
            opacity: blinkingState,
          }}
          id={btnID}
          onMouseEnter={() => {
            setMouseOver(true);
          }}
          onMouseLeave={() => {
            setMouseOver(false);
          }}
          onMouseDown={() => {
            setMouseDown(true);
          }}
          onMouseUp={() => {
            setMouseDown(false);
          }}
          disabled={disabled}
          onClick={onClick}
        >
          {/* Contenedor interior del botón */}
          <div
            className="flex items-center justify-center p-1 m-1 rounded-lg overflow-hidden"
            style={{
              opacity: disabled ? 0.7 : 1,
              transform: `scale(${mouseOver ? (mouseDown ? 0.97 : 1.05) : 1})`,
              transition: `all ${200 * 1}ms`,
              transitionTimingFunction: "linear",
            }}
          >
            {/* Mostrar texto o animación Lottie si se especifica */}
            {buttonText ? (
              lottieOption ? (
                <div className="flex items-center justify-center">
                  <div
                    className={`lg:h-[${22 * (large ? 1 : 1)}px] w-[${
                      (22 * (large ? 1 : 1) * lottieOption?.width) /
                      lottieOption?.height
                    }px]`}
                    style={{
                      height: iconSize,
                      width:
                        (iconSize * lottieOption?.width) /
                        lottieOption?.height,
                    }}
                  >
                    {/* Animación con Lottie */}
                    <Lottie
                      loop={lottieOption.loop}
                      autoPlay={lottieOption.autoPlay}
                      animationData={lottieOption.animationData}
                      rendererSettings={{
                        preserveAspectRatio:
                          lottieOption.rendererSettings.preserveAspectRatio,
                      }}
                      isClickToPauseDisabled
                    />
                  </div>
                </div>
              ) : (
                // Si no hay Lottie, mostrar solo el texto
                <p
                  className={`text-sm font-semibold leading-6 ${
                    isFocused
                      ? "text-[#1c1f2e]"
                      : textColor
                      ? textColor
                      : "text-white"
                  }`}
                >
                  {buttonText}
                </p>
              )
            ) : null}
          </div>

          {/* Renderiza componente adicional si se proporciona */}
          {typeof renderRightComponent === "function" && renderRightComponent()}
        </button>
      </div>

      {/* Tooltip flotante */}
      <div
        style={{ zIndex: 999 }}
        className={`${
          tooltipShow ? "" : "hidden"
        } overflow-hidden flex flex-col items-center justify-center pt-1`}
        ref={tooltipRef}
      >
        <div className={"rounded-md p-1.5 bg-black "}>
          <p className="text-base text-white ">
            {tooltipTitle || ""}
          </p>
        </div>
      </div>
    </>
  );
};

/**
 * Métodos principales:
 * - openTooltip: Muestra el tooltip y lo posiciona debajo del botón usando Popper.
 * - closeTooltip: Oculta el tooltip.
 * - startBlinking: Inicia el parpadeo del botón alternando la opacidad.
 * - stopBlinking: Detiene el parpadeo y restablece la opacidad.
 * - useEffect (isRequestProcessing): Controla el inicio/detención del parpadeo según el estado de proceso.
 * - useEffect (cleanup): Limpia el temporizador de parpadeo al desmontar el componente.
 */

export default OutlineIconTextButton;