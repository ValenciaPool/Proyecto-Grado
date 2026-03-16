import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Context } from "../main";
import axios from "../api";
import { toast } from "react-toastify";
import { AiOutlineClose } from "react-icons/ai";
import { GiHamburgerMenu } from "react-icons/gi";

const Navbar = () => {
  const [show, setShow] = useState(true);
  const { isAuthenticated, setIsAuthenticated, setUser } = useContext(Context);
  const navigateTo = useNavigate();

  const handleLogout = async () => {
    await axios
      .get("http://localhost:4000/api/v1/user/patient/logout", {
  // rely on axios default Authorization header (sessionStorage token) when present
      })
      .then((res) => {
        toast.success(res.data.message);
        setIsAuthenticated(false);
        setUser({});
  // redirect to home after successful logout
  navigateTo("/");
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Ocurrió un error al cerrar sesión.");
      });
  };

  const gotoLogin = async () => {
    navigateTo("/login");
    setShow(!show);
  };

  return (
    <>
      <nav className="container">
        <div className="logo">
          <img
            src="/logo.png"
            alt="Logo - Clinica Salud Florida"
            className="logo-img"
            onClick={() => navigateTo("/")}
          />
        </div>
        <div className={show ? "navLinks showmenu" : "navLinks"}>
          <div className="links">
            <Link to={"/"} onClick={() => setShow(!show)}>Inicio</Link>
            <Link to={"/appointment"} onClick={() => setShow(!show)}>Citas</Link>
            {isAuthenticated && (
              <Link to={"/dashboard"} onClick={() => setShow(!show)}>Mi panel</Link>
            )}
            <Link to={"/about"} onClick={() => setShow(!show)}>Acerca de</Link>
          </div>
          {isAuthenticated ? (
            <button className="logoutBtn btn" onClick={handleLogout}>
              Cerrar sesión
            </button>
          ) : (
            <button className="logoutBtn btn" onClick={gotoLogin}>
              Iniciar sesión
            </button>
          )}
        </div>
        <div className="hamburger" onClick={() => setShow(!show)}>
          {show ? <GiHamburgerMenu /> : <AiOutlineClose />}
        </div>
      </nav>
    </>
  );
};

export default Navbar;