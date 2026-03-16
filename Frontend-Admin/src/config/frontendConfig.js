// Frontend configuration for different portals
export const FRONTEND_CONFIG = {
  admin: {
    url: "/admin-login", // Internal admin login
    internal: true, // Uses internal routing
  },
  doctor: {
    url: "http://localhost:5175/login", // Doctor frontend login page (secuencia 5175)
    internal: false, // External redirect
  },
  patient: {
    url: "http://localhost:5174/login", // Patient frontend login page (secuencia 5174)
    internal: false, // External redirect
  }
};

// Helper function to redirect to frontend logins
export const redirectToFrontend = (role) => {
  const config = FRONTEND_CONFIG[role];
  if (!config) {
    console.error(`No configuration found for role: ${role}`);
    return false;
  }

  if (config.internal) {
    // Handle internal routing (admin login)
    return config.url;
  } else {
    // External redirect to specific frontend login
    try {
      window.open(config.url, '_blank');
      return true;
    } catch (error) {
      console.error(`Failed to redirect to ${role} login:`, error);
      // Show a more user-friendly message
      const roleName = role === 'doctor' ? 'Doctor' : 'Paciente';
      const baseUrl = config.url.replace('/login', '');
      const message = `No se pudo acceder al login de ${roleName}.\n\nAsegúrese de que el servidor esté ejecutándose en:\n${baseUrl}`;
      alert(message);
      return false;
    }
  }
};