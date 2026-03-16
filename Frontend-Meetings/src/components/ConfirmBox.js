import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";

// Componente para mostrar un cuadro de diálogo de confirmación
const ConfirmBox = ({
  successText, // Texto del botón de acción de confirmación
  rejectText, // Texto del botón de acción de rechazo (opcional)
  onSuccess, // Función a ejecutar al confirmar
  open, // Estado que controla si el diálogo está visible
  onReject, // Función a ejecutar al rechazar (opcional)
  title, // Título del cuadro de diálogo
  subTitle, // Subtítulo o descripción del cuadro de diálogo
  subTitleColor, // Color personalizado para el subtítulo (opcional)
}) => {
  return (
    <>
      {/* Transición para mostrar u ocultar el cuadro de diálogo */}
      <Transition appear show={open} as={Fragment}>
        <Dialog as="div" className="relative z-10" onClose={() => {}}>
          {/* Fondo oscuro con transición de opacidad */}
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black bg-opacity-25" />
          </Transition.Child>

          {/* Contenedor principal del diálogo */}
          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center text-center">
              {/* Panel del diálogo con transición de escala y opacidad */}
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-11/12 max-w-md transform overflow-hidden rounded bg-gray-750 p-4 text-left align-middle shadow-xl transition-all">
                  {/* Título del cuadro de diálogo */}
                  <Dialog.Title className="text-base font-medium text-white">
                    {title}
                  </Dialog.Title>
                  {/* Subtítulo o descripción */}
                  <div className="mt-2">
                    <p
                      className="text-base"
                      style={{
                        color: subTitleColor ? subTitleColor : "#9FA0A7", // Aplica color personalizado o predeterminado
                      }}
                    >
                      {subTitle}
                    </p>
                  </div>

                  {/* Botones de acción */}
                  <div className="mt-6 flex justify-end">
                    {/* Botón de rechazo, mostrado si rejectText está definido */}
                    {rejectText && (
                      <button
                        type="button"
                        className="mr-2 rounded px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
                        onClick={onReject}
                      >
                        {rejectText}
                      </button>
                    )}
                    {/* Botón de confirmación */}
                    <button
                      type="button"
                      className="rounded border border-white bg-transparent px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
                      onClick={onSuccess}
                    >
                      {successText}
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  );
};

// Exporta el componente como predeterminado
export default ConfirmBox;