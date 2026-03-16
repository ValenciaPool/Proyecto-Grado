import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BiArrowBack } from "react-icons/bi";
import "./UnauthorizedAccess.css";

const UnauthorizedAccess = ({ message = "Acceso no autorizado" }) => {
  const navigate = useNavigate();

  useEffect(() => {
    // Auto-redirect after 5 seconds
    const timer = setTimeout(() => {
      navigate("/");
    }, 5000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="unauthorized-container">
      <div className="unauthorized-content">
        <div className="unauthorized-icon">
          <BiArrowBack />
        </div>
        <h1 className="unauthorized-title">Acceso Restringido</h1>
        <p className="unauthorized-message">{message}</p>
        <p className="unauthorized-subtitle">
          Para acceder a esta sección, debe iniciar sesión primero.
        </p>
        <div className="unauthorized-actions">
          <button 
            className="btn-primary"
            onClick={() => navigate("/")}
          >
            Ir al Selector de Roles
          </button>
          <button 
            className="btn-secondary"
            onClick={() => navigate("/admin-login")}
          >
            Iniciar Sesión como Admin
          </button>
        </div>
        <div className="auto-redirect">
          <p>Será redirigido automáticamente en 5 segundos...</p>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedAccess;