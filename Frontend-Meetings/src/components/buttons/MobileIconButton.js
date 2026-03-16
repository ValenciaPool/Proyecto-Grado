/**
 * Componente MobileIconButton
 * 
 * Botón de icono diseñado para interfaces móviles, con soporte para animaciones Lottie,
 * badges (notificaciones numéricas), tooltips y estilos personalizados.
 * 
 * Props:
 * - badge: número o texto a mostrar como burbuja sobre el icono.
 * - onClick: función a ejecutar al hacer clic.
 * - Icon: componente de icono a renderizar si no se usa animación Lottie.
 * - isFocused: indica si el botón está enfocado o activo.
 * - bgColor: color de fondo del icono o animación.
 * - disabledOpacity: opacidad cuando el botón está deshabilitado.
 * - focusIconColor: color del icono cuando está enfocado.
 * - disabled: deshabilita el botón.
 * - large: muestra el icono en tamaño grande.
 * - tooltipTitle: texto a mostrar en el tooltip.
 * - btnID: id del botón.
 * - buttonText: texto que aparece debajo del icono.
 * - lottieOption: objeto de configuración para animaciones Lottie.
 * 
 * Uso:
 * <MobileIconButton
 *   badge={3}
 *   onClick={handleClick}
 *   Icon={MyIcon}
 *   isFocused={true}
 *   bgColor="#333"
 *   disabledOpacity={0.5}
 *   focusIconColor="#fff"
 *   disabled={false}
 *   large={false}
 *   tooltipTitle="Micrófono"
 *   btnID="mic-btn"
 *   buttonText="Mic"
 *   lottieOption={lottieConfig}
 * />
 */

import React, { useRef, useState } from "react";
import Lottie from "lottie-react"; // Componente para animaciones Lottie
import { createPopper } from "@popperjs/core"; // Librería para posicionar tooltips (emergentes)

// Componente de botón con icono (para interfaces móviles)
export const MobileIconButton = ({
  badge, // Contador o indicador numérico sobre el icono
  onClick, // Función al hacer clic
  Icon, // Componente de ícono
  isFocused, // Si el botón está enfocado o activo
  bgColor, // Color de fondo del ícono
  disabledOpacity, // Opacidad si el botón está deshabilitado
  focusIconColor, // Color del ícono cuando está enfocado
  disabled, // Si el botón está deshabilitado
  large, // Si se muestra en tamaño grande
  tooltipTitle, // Texto del tooltip (emergente)
  btnID, // ID del botón
  buttonText, // Texto bajo el icono
  lottieOption, // Opciones para animaciones Lottie
}) => {
  const [mouseOver, setMouseOver] = useState(false); // Estado cuando el mouse está encima
  const [mouseDown, setMouseDown] = useState(false); // Estado cuando el botón está presionado

  const [tooltipShow, setTooltipShow] = useState(false); // Estado del tooltip (mostrar u ocultar)
  const btnRef = useRef(); // Referencia al botón
  const tooltipRef = useRef(); // Referencia al tooltip

  // Función para mostrar el tooltip usando Popper
  const openTooltip = () => {
    createPopper(btnRef.current, tooltipRef.current, {
      placement: "bottom", // Aparece debajo del botón
    });
    setTooltipShow(true);
  };

  // Función para ocultar el tooltip
  const closeTooltip = () => {
    setTooltipShow(false);
  };

  const iconSize = 24 * (large ? 1.7 : 1); // Tamaño del ícono (más grande si es "large")

  return (
    <>
      {/* Contenedor del botón, con eventos para mostrar/ocultar tooltip */}
      <div ref={btnRef} onMouseEnter={openTooltip} onMouseLeave={closeTooltip}>
        <div
          className="p-0 rounded-lg"
          style={{
            transition: `all ${200 * 0.5}ms`,
            transitionTimingFunction: "linear",
          }}
        >
          <button
            className="flex flex-col items-center justify-center"
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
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
            <div
              className="p-1 relative flex items-center justify-center rounded-lg"
              style={{
                opacity: disabled ? disabledOpacity || 0.7 : 1,
                transform: `scale(${mouseOver ? (mouseDown ? 0.95 : 1.1) : 1})`,
                transition: `all ${200 * 0.5}ms`,
                transitionTimingFunction: "linear",
              }}
            >
              {/* Si hay "badge", se muestra como burbuja numérica */}
              {badge && (
                <div class="inline-flex absolute -top-2 -right-3 justify-center items-center w-6 h-6 text-xs font-bold text-white bg-black rounded-full">
                  {badge}
                </div>
              )}

              {/* Si hay animación Lottie, la muestra; si no, muestra el ícono */}
              {lottieOption ? (
                <div
                  className={`flex items-center justify-center p-[5px] rounded-[5px]`}
                  style={{ backgroundColor: bgColor }}
                >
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
                <Icon
                  style={{
                    color: isFocused ? focusIconColor || "#fff" : "#95959E",
                    height: iconSize,
                    width: iconSize,
                  }}
                  fillcolor={isFocused ? focusIconColor || "#fff" : "#95959E"}
                />
              )}
            </div>

            {/* Texto que aparece debajo del ícono */}
            <div>
              {buttonText ? (
                <p
                  className={`${
                    isFocused ? "text-white" : "text-gray-900"
                  } text-sm`}
                >
                  {buttonText}
                </p>
              ) : null}
            </div>
          </button>
        </div>
      </div>

      {/* Tooltip (emergente) con el texto especificado */}
      <div
        style={{ zIndex: 999 }}
        className={`${
          tooltipShow ? "" : "hidden"
        } overflow-hidden flex flex-col items-center justify-center pb-1`}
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