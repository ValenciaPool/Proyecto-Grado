/**
 * API de integración con VideoSDK para la gestión de reuniones.
 * 
 * Proporciona funciones para:
 *  - Obtener un token de autenticación.
 *  - Crear una nueva reunión.
 *  - Validar la existencia de una reunión.
 * 
 * Variables de entorno requeridas:
 *  - REACT_APP_VIDEOSDK_TOKEN: Token de acceso directo (opcional).
 *  - REACT_APP_AUTH_URL: URL del servidor de autenticación (opcional).
 * 
 * Nota: Solo debe configurarse una de las dos variables anteriores.
 */

const API_BASE_URL = "https://api.videosdk.live";
const VIDEOSDK_TOKEN = process.env.REACT_APP_VIDEOSDK_TOKEN;
const API_AUTH_URL = process.env.REACT_APP_AUTH_URL;

/**
 * Obtiene el token de autenticación para VideoSDK.
 * 
 * Si se define VIDEOSDK_TOKEN, lo retorna directamente.
 * Si se define API_AUTH_URL, solicita el token al endpoint /get-token.
 * 
 * @returns {Promise<string>} Token de autenticación.
 */
export const getToken = async () => {
  if (VIDEOSDK_TOKEN && API_AUTH_URL) {
    console.warn(
      "Both REACT_APP_VIDEOSDK_TOKEN and REACT_APP_AUTH_URL are set. Using REACT_APP_VIDEOSDK_TOKEN."
    );
    return VIDEOSDK_TOKEN;
  } else if (VIDEOSDK_TOKEN) {
    return VIDEOSDK_TOKEN;
  } else if (API_AUTH_URL) {
    const res = await fetch(`${API_AUTH_URL}/get-token`, {
      method: "GET",
    });

    if (!res.ok) {
      throw new Error(`No se pudo obtener token desde Auth API (${res.status})`);
    }

    const { token } = await res.json();
    return token;
  } else {
    throw new Error("Por favor agrega REACT_APP_VIDEOSDK_TOKEN o REACT_APP_AUTH_URL");
  }
};

/**
 * Crea una nueva reunión en VideoSDK.
 * 
 * @param {Object} params
 * @param {string} params.token - Token de autenticación.
 * @returns {Promise<{meetingId: string|null, err: string|null}>}
 */
export const createMeeting = async ({ token }) => {
  if (!token) {
    return { meetingId: null, err: "Token no disponible" };
  }

  const url = `${API_BASE_URL}/v2/rooms`;
  const options = {
    method: "POST",
    headers: { Authorization: token, "Content-Type": "application/json" },
  };

  const response = await fetch(url, options)
  const data = await response.json()

  if (data.roomId) {
    return { meetingId: data.roomId, err: null }
  } else {
    return { meetingId: null, err: data.error }
  }
};

/**
 * Valida si una reunión existe en VideoSDK.
 * 
 * @param {Object} params
 * @param {string} params.roomId - ID de la reunión a validar.
 * @param {string} params.token - Token de autenticación.
 * @returns {Promise<{meetingId: string|null, err: string|null}>}
 */
export const validateMeeting = async ({ roomId, token }) => {
  if (!token) {
    return { meetingId: null, err: "Token no disponible" };
  }

  const url = `${API_BASE_URL}/v2/rooms/validate/${roomId}`;

  const options = {
    method: "GET",
    headers: { Authorization: token, "Content-Type": "application/json" },
  };

  const response = await fetch(url, options)

  if (response.status === 400) {
    const data = await response.text()
    return { meetingId: null, err: data }
  }

  const data = await response.json()

  if (data.roomId) {
    return { meetingId: data.roomId, err: null }
  } else {
    return { meetingId: null, err: data.error }
  }
};