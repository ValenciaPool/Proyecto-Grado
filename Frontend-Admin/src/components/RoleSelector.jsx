import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaUserMd, FaUser } from "react-icons/fa";
import { MdAdminPanelSettings } from "react-icons/md";
import { BiHealth } from "react-icons/bi";
import { HiOutlineArrowRight } from "react-icons/hi";
import { redirectToFrontend } from "../config/frontendConfig";
import "./RoleSelector.css";

const RoleSelector = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(null);
  const [isAnimated, setIsAnimated] = useState(false);

  useEffect(() => {
    // Trigger animation on component mount
    setTimeout(() => setIsAnimated(true), 100);
  }, []);

  const roles = [
    {
      id: "admin",
      title: "Administrador",
      subtitle: "Panel de Control",
      description: "Gestiona usuarios, doctores, pacientes y toda la configuración del sistema",
      icon: <MdAdminPanelSettings />,
      color: "#1938bc",
      gradient: "linear-gradient(135deg, #1938bc 0%, #373c8b 100%)",
      path: "/admin-login",
      features: ["Gestión de usuarios", "Reportes y estadísticas", "Configuración del sistema"]
    },
    {
      id: "doctor",
      title: "Doctor",
      subtitle: "Portal Médico",
      description: "Accede a tu consulta virtual, historial de pacientes y agenda médica",
      icon: <FaUserMd />,
      color: "#0AA06E",
      gradient: "linear-gradient(135deg, #0AA06E 0%, #4967c6 100%)",
      path: "http://localhost:5174/login",  // patient portal on 5174
      features: ["Consultas virtuales", "Historial médico", "Agenda de citas"]
    },
    {
      id: "patient",
      title: "Paciente",
      subtitle: "Portal del Paciente",
      description: "Agenda citas, consulta tu historial médico y accede a telemedicina",
      icon: <FaUser />,
      color: "#5a8bea",
      gradient: "linear-gradient(135deg, #5a8bea 0%, #4967c6 100%)",
      path: "http://localhost:5175/login",  // patient portal on 5175  // admin portal runs on 5173
      features: ["Agendar citas", "Telemedicina", "Historial personal"]
    }
  ];

  const handleRoleSelect = (role) => {
    setSelectedRole(role.id);
    
    // Add a delay for animation before navigation
    setTimeout(() => {
      if (role.id === "admin") {
        // Internal navigation to admin login
        navigate("/admin-login");
      } else {
        // External navigation to respective frontend login
        const success = redirectToFrontend(role.id);
        if (!success) {
          // Reset selection if redirect failed
          setSelectedRole(null);
        }
      }
    }, 800);
  };

  return (
    <div className="role-selector-container">
      {/* Background Elements */}
      <div className="bg-decoration">
        <div className="bg-circle bg-circle-1"></div>
        <div className="bg-circle bg-circle-2"></div>
        <div className="bg-circle bg-circle-3"></div>
      </div>

      {/* Header */}
      <div className={`header-section ${isAnimated ? 'animated' : ''}`}>
        <div className="logo-container">
          <img src="/logo.png" alt="Clínica Salud Florida" className="main-logo" />
          <BiHealth className="health-icon" />
        </div>
        <h1 className="main-title">Clínica Salud Florida</h1>
        <h2 className="system-title">Sistema Integral de Salud</h2>
        <p className="main-subtitle">
          Selecciona tu perfil para acceder a la plataforma médica
        </p>
        <div className="stats-container">
          <div className="stat-item">
            <span className="stat-number">24/7</span>
            <span className="stat-label">Atención</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">100%</span>
            <span className="stat-label">Seguro</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">+1000</span>
            <span className="stat-label">Pacientes</span>
          </div>
        </div>
      </div>

      {/* Role Cards */}
      <div className={`roles-grid ${isAnimated ? 'animated' : ''}`}>
        {roles.map((role, index) => (
          <div
            key={role.id}
            className={`role-card ${selectedRole === role.id ? 'selected' : ''}`}
            style={{ 
              animationDelay: `${index * 0.2}s`,
              '--role-color': role.color,
              '--role-gradient': role.gradient
            }}
            onClick={() => handleRoleSelect(role)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleRoleSelect(role);
              }
            }}
            role="button"
            tabIndex={0}
            aria-label={`Seleccionar rol de ${role.title}`}
          >
            <div className="card-glow"></div>
            <div className="card-content">
              <div className="icon-container">
                {role.icon}
                <div className="icon-pulse"></div>
              </div>
              
              <div className="card-info">
                <div className="card-header">
                  <h3 className="role-title">{role.title}</h3>
                  <span className="role-subtitle">{role.subtitle}</span>
                </div>
                
                <p className="role-description">{role.description}</p>
                
                <div className="features-list">
                  {role.features.map((feature) => (
                    <div key={feature} className="feature-item">
                      <div className="feature-dot"></div>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="card-footer">
                <button className="access-button">
                  <span>Acceder</span>
                  <HiOutlineArrowRight className="arrow-icon" />
                </button>
              </div>
            </div>
            
            {/* Selection Overlay */}
            {selectedRole === role.id && (
              <div className="selection-overlay">
                <div className="loading-spinner"></div>
                <span>Redirigiendo...</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className={`footer-section ${isAnimated ? 'animated' : ''}`}>
        <p>© 2025 Clínica Salud Florida - Sistema de Gestión Médica</p>
        <div className="footer-links">
          <a href="#support">Soporte Técnico</a>
          <a href="#privacy">Privacidad</a>
          <a href="#terms">Términos de Uso</a>
        </div>
      </div>
    </div>
  );
};

export default RoleSelector;