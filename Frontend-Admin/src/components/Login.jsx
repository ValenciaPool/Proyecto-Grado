import React, { useContext, useState } from "react";
import { Context } from "../main";
import { Navigate, useNavigate } from "react-router-dom";
import Loading from "./loading";
import axios from "axios";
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
      const response = await axios.post(
        "/api/v1/user/login",
        { email, password, role: "Admin", useCookie: false },
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      toast.success(response.data.message);
      setIsAuthenticated(true);
      // set user immediately so UI updates without a page reload
      if (response.data?.user) setUser(response.data.user);
      // store token in sessionStorage to keep sessions isolated per tab
      if (response.data?.token) {
        try {
          sessionStorage.setItem('authToken', response.data.token);
          axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
        } catch (err) {
          console.warn('Could not persist session token in sessionStorage', err);
          // If sessionStorage fails, still try to set the header for the current session
          axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
        }
      }
      navigateTo("/admin/dashboard");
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
        <h1 className="form-title">Bienvenido a Clinica Salud Florida</h1>
        <p>¡Solo los administradores pueden acceder a estos recursos!</p>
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