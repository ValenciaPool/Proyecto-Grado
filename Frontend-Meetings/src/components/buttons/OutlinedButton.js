/**
 * Componente OutlinedButton
 * 
 * Botón reutilizable con borde, ícono o animación Lottie, badge, tooltip y texto.
 * Permite estilos dinámicos según el estado (hover, focus, deshabilitado) y soporta un componente adicional a la derecha.
 * 
 * Props:
 * - bgColor: string. Color de fondo del botón.
 * - onClick: function. Función a ejecutar al hacer clic.
 * - Icon: componente. Ícono a mostrar si no se usa animación Lottie.
 * - isFocused: boolean. Indica si el botón está enfocado.
 * - tooltip: string. Texto a mostrar en el tooltip.
 * - badge: string|number. Etiqueta o contador adicional junto al ícono.
 * - lottieOption: object. Configuración para animaciones Lottie.
 * - disabledOpacity: number. Opacidad cuando el botón está deshabilitado.
 * - renderRightComponent: function. Renderiza un componente adicional a la derecha del botón.
 * - disabled: boolean. Deshabilita el botón.
 * - large: boolean. Muestra el ícono en tamaño grande.
 * - btnID: string. ID del botón.
 * - color: string. Color del ícono.
 * - focusIconColor: string. Color del ícono cuando está enfocado.
 * - isRequestProcessing: boolean. Activa animación de parpadeo si hay un proceso en curso.
 * - borderColor: string. Color del borde.
 * - buttonText: string. Texto visible junto al ícono.
 * 
 * Ejemplo de uso:
 * <OutlinedButton
 *   bgColor="bg-blue-500"
 *   onClick={handleClick}
 *   Icon={MyIcon}
 *   isFocused={true}
 *   tooltip="Guardar"
 *   badge={2}
 *   lottieOption={lottieConfig}
 *   disabledOpacity={0.5}
 *   renderRightComponent={() => <Extra />}
 *   disabled={false}
 *   large={false}
 *   btnID="save-btn"
 *   color="#fff"
 *   focusIconColor="#000"
 *   isRequestProcessing={false}
 *   borderColor="#333"
 *   buttonText="Guardar"
 * />
 */

import Lottie from "lottie-react"; // Componente para animaciones Lottie
import { useEffect, useRef, useState } from "react";
import { createPopper } from "@popperjs/core"; // Librería para posicionar tooltips

// Componente principal
export const OutlinedButton = ({
  bgColor,
  onClick,
  Icon,
  isFocused,
  tooltip,
  badge,
  lottieOption,
  disabledOpacity,
  renderRightComponent,
  disabled,
  large,
  btnID,
  color,
  focusIconColor,
  isRequestProcessing,
  borderColor,
  buttonText,
}) => {
  // Estado para saber si el mouse está sobre el botón
  const [mouseOver, setMouseOver] = useState(false);
  // Estado para saber si el mouse está presionando el botón
  const [mouseDown, setMouseDown] = useState(false);
  // Estado para animación de parpadeo (blinking)
  const [blinkingState, setBlinkingState] = useState(1);

  // Estado para mostrar/ocultar el tooltip
  const [tooltipShow, setTooltipShow] = useState(false);
  // Referencia al contenedor del botón
  const btnRef = useRef();
  // Referencia al tooltip
  const tooltipRef = useRef();

  /**
   * openTooltip
   * Muestra el tooltip y lo posiciona arriba del botón usando Popper.
   */
  const openTooltip = () => {
    createPopper(btnRef.current, tooltipRef.current, {
      placement: "top",
      modifiers: [
        {
          name: "offset",
          options: {
            offset: [-50, 0], // Desplazamiento horizontal
          },
        },
      ],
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

  // Referencia para manejar el intervalo de parpadeo
  const intervalRef = useRef();

  // Calcula el tamaño del ícono según la prop "large"
  const iconSize = 24 * (large ? 1.7 : 1);

  /**
   * startBlinking
   * Inicia la animación de parpadeo cambiando la opacidad cada 600ms.
   */
  const startBlinking = () => {
    intervalRef.current = setInterval(() => {
      setBlinkingState((s) => (s === 1 ? 0.4 : 1));
    }, 600);
  };

  /**
   * stopBlinking
   * Detiene la animación de parpadeo y restablece la opacidad.
   */
  const stopBlinking = () => {
    clearInterval(intervalRef.current);
    setBlinkingState(1);
  };

  /**
   * useEffect para iniciar/detener el parpadeo cuando cambia isRequestProcessing.
   */
  useEffect(() => {
    if (isRequestProcessing) {
      startBlinking();
    } else {
      stopBlinking();
    }
  }, [isRequestProcessing]);

  /**
   * useEffect para limpiar el intervalo de parpadeo al desmontar el componente.
   */
  useEffect(() => {
    return () => {
      stopBlinking();
    };
  }, []);

  return (
    <>
      {/* Contenedor principal con referencia y eventos del mouse */}
      <div
        ref={btnRef}
        onMouseEnter={() => {
          setMouseOver(true);
          openTooltip();
        }}
        onMouseLeave={() => {
          setMouseOver(false);
          closeTooltip();
        }}
        onMouseDown={() => {
          setMouseDown(true);
        }}
        onMouseUp={() => {
          setMouseDown(false);
        }}
      >
        {/* Botón con estilos dinámicos según el estado y propiedades */}
        <div
          className={`flex items-center justify-center  rounded-lg ${
            bgColor ? `${bgColor}` : isFocused ? "bg-white" : "bg-gray-750"
          } ${
            mouseOver
              ? "border-2 border-transparent border-solid"
              : borderColor
              ? `border-2 border-[${borderColor}] border-solid`
              : bgColor
              ? "border-2 border-transparent border-solid"
              : "border-2 border-solid border-[#ffffff33]"
          } md:m-2 m-1`}
          style={{
            transition: "all 200ms",
            transitionTimingFunction: "ease-in-out",
            opacity: blinkingState, // Aplica parpadeo si está activo
          }}
        >
          <button
            className={`${
              disabled ? "cursor-default" : "cursor-pointer"
            } flex items-center justify-center`}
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
            {/* Contenedor del ícono o animación */}
            <div
              className="flex items-center justify-center p-1 m-1 rounded-lg"
              style={{
                opacity: disabled ? disabledOpacity || 0.7 : 1,
                transform: `scale(${mouseOver ? (mouseDown ? 0.95 : 1.1) : 1})`,
                transition: `all ${200 * 1}ms`,
                transitionTimingFunction: "linear",
              }}
            >
              {/* Renderiza animación Lottie o ícono + badge */}
              {Icon &&
                (lottieOption ? (
                  <div className={`flex items-center justify-center`}>
                    <div
                      style={{
                        height: iconSize,
                        width:
                          (iconSize * lottieOption?.width) /
                          lottieOption?.height,
                      }}
                    >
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
                  <>
                    <Icon
                      style={{
                        color: isFocused
                          ? focusIconColor || "#1C1F2E"
                          : color
                          ? color
                          : "#fff",
                        height: iconSize,
                        width: iconSize,
                      }}
                      fillcolor={
                        isFocused
                          ? focusIconColor || "#1C1F2E"
                          : color
                          ? color
                          : "#fff"
                      }
                    />
                    {/* Muestra el badge si existe */}
                    {badge && (
                      <p
                        className={`${
                          isFocused ? "text-black" : "text-white"
                        } text-base ml-2`}
                      >
                        {badge}
                      </p>
                    )}
                  </>
                ))}
            </div>
            {/* Texto del botón (si existe) */}
            {buttonText ? (
              <p className="text-sm text-white font-semibold mr-2 text-center">
                {buttonText}
              </p>
            ) : null}
          </button>

          {/* Si se proporciona componente adicional a la derecha, lo renderiza */}
          {typeof renderRightComponent === "function" &&
            renderRightComponent()}
        </div>
      </div>

      {/* Tooltip (emergente) */}
      <div
        style={{ zIndex: 999 }}
        className={`${
          tooltipShow && (mouseOver || mouseDown) ? "" : "hidden"
        } overflow-hidden flex flex-col items-center justify-center whitespace-pre-line`}
        ref={tooltipRef}
      >
        <div className={"rounded-md p-1.5 bg-black "}>
          <p className="text-base text-white ">{tooltip || ""}</p>
        </div>
      </div>
    </>
  );
};