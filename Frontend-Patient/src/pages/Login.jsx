import React, { useContext, useState } from "react";
import { Context } from "../main";
import { Link, Navigate, useNavigate } from "react-router-dom";
import axios from "../api";
import { toast } from "react-toastify";

const Login = () => {
  const { isAuthenticated, setIsAuthenticated, setUser } = useContext(Context);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigateTo = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
  const response = await axios.post(`/user/login`, { email, password, role: "Patient", useCookie: false });
      // store per-tab token and set Authorization header on the axios instance
      if (response.data?.token) {
        sessionStorage.setItem('authToken', response.data.token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
      }
      toast.success(response.data.message);
  setIsAuthenticated(true);
  if (response.data && response.data.user) setUser(response.data.user);
      navigateTo("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Ocurrió un error al iniciar sesión.");
    }
  };

  if (isAuthenticated) {
    return <Navigate to={"/"} />;
  }

  return (
    <div className="container form-component login-form">
      <h2>Iniciar sesión</h2>
      <p>Inicia sesión para continuar</p>
      <p>
        Bienvenido a Clinica Salud Florida. Gestiona tus citas y mantente en contacto con tu profesional de la salud. Tu privacidad y seguridad son nuestra prioridad. Si tienes algún problema, contacta al equipo de soporte.
      </p>
      <form onSubmit={handleLogin}>
        <input
          type="text"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Correo electrónico"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contraseña"
        />

        <div
          style={{
            gap: "10px",
            justifyContent: "flex-end",
            flexDirection: "row",
          }}
        >
          <p style={{ marginBottom: 0 }}>¿No estás registrado?</p>
          <Link
            to={"/register"}
            style={{ textDecoration: "none", alignItems: "center" }}
          >
            Registrarse ahora
          </Link>
        </div>
        <div style={{ justifyContent: "center", alignItems: "center" }}>
          <button type="submit">Iniciar sesión</button>
        </div>
      </form>
    </div>
  );
};

export default Login;
