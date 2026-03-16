import React, { useContext, useState } from "react";
import { Context } from "../main";
import { Navigate, useNavigate } from "react-router-dom";
import Loading from "./loading";
import axios, { setAuthToken } from "../api";
import { toast } from "react-toastify";

const Login = () => {
  const { isAuthenticated, setIsAuthenticated, setUser } = useContext(Context);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigateTo = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
  const response = await axios.post(`/user/login`, { email, password, role: "Doctor", useCookie: false });
      toast.success(response.data.message);
        // save token (server returns token) for Authorization header fallback
        if (response.data && response.data.token) {
          setAuthToken(response.data.token);
        }
      setIsAuthenticated(true);
      setUser(response.data.user);
      navigateTo("/");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Ocurrió un error al iniciar sesión."
      );
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated) {
    return <Navigate to={"/"} />;
  }

  return (
    <>
      {loading && <Loading />} {/* Mostrar componente de carga si loading es true */}
      <div className="container form-component ">
        <img src="/logo.png" alt="Clinica Salud Florida" className="logo" />
        <h1 className="form-title">Acceso Doctores - Clínica Salud Florida</h1>
        <p>Inicia sesión con tu cuenta de doctor.</p>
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
          <div style={{ justifyContent: "center", alignItems: "center" }}>
            <button type="submit">Iniciar sesión</button>
          </div>
        </form>
      </div>
    </>
  );
};

export default Login;
