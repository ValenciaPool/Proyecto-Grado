import React, { useContext, useState } from "react";
import { Context } from "../main";
import { TiHome } from "react-icons/ti";
import { RiLogoutBoxFill } from "react-icons/ri";
import { AiFillMessage } from "react-icons/ai";
import { GiHamburgerMenu } from "react-icons/gi";
import { FaUserDoctor } from "react-icons/fa6";
import { MdAddModerator } from "react-icons/md";
import { IoPersonAddSharp } from "react-icons/io5";
import { FaUsers } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";


const Sidebar = () => {
  const [show, setShow] = useState(false);

  const { isAuthenticated, setIsAuthenticated } = useContext(Context);

  const navigateTo = useNavigate();

  const gotoHome = () => {
    navigateTo("/admin/dashboard");
    setShow(!show);
  };

  const gotoDoctors = () => {
    navigateTo("/admin/doctors");
    setShow(!show);
  };

  const gotoPatients = () => {
    navigateTo("/admin/patients");
    setShow(!show);
  };

  const gotoMessages = () => {
    navigateTo("/admin/messages");
    setShow(!show);
  };

  const gotoAddNewDoctor = () => {
    navigateTo("/admin/doctor/addnew");
    setShow(!show);
  };

  const gotoAddNewAdmin = () => {
    navigateTo("/admin/admin/addnew");
    setShow(!show);
  };

  const handleLogout = async () => {
    try {
      const res = await axios.get("/api/v1/user/admin/logout");
      toast.success(res.data.message);
      // clear per-tab token and axios Authorization header
      sessionStorage.removeItem('authToken');
      delete axios.defaults.headers.common['Authorization'];
      setIsAuthenticated(false);
      // Redirect to role selector
      navigateTo("/");
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Error al cerrar sesión');
      // Even if logout fails, clear local session and redirect
      sessionStorage.removeItem('authToken');
      delete axios.defaults.headers.common['Authorization'];
      setIsAuthenticated(false);
      navigateTo("/");
    }
  };

  return (
    <>
      <nav
        style={!isAuthenticated ? { display: "none" } : { display: "flex" }}
        className={show ? "show sidebar" : "sidebar"}
        aria-label="Barra lateral de navegación"
      >
        <div className="links" role="navigation" aria-label="Enlaces principales">
          <TiHome onClick={gotoHome} aria-label="Inicio" className="sidebar-icon" />
          <FaUserDoctor onClick={gotoDoctors} aria-label="Médicos" className="sidebar-icon" />
          <FaUsers onClick={gotoPatients} aria-label="Pacientes" className="sidebar-icon" />
          <MdAddModerator onClick={gotoAddNewAdmin} aria-label="Agregar admin" className="sidebar-icon" />
          <IoPersonAddSharp onClick={gotoAddNewDoctor} aria-label="Agregar doctor" className="sidebar-icon" />
          <AiFillMessage onClick={gotoMessages} aria-label="Mensajes" className="sidebar-icon" />
          <RiLogoutBoxFill onClick={handleLogout} aria-label="Cerrar sesión" className="sidebar-icon" />
        </div>
      </nav>
      <div
        style={!isAuthenticated ? { display: "none" } : { display: "flex" }}
        className="wrapper"
      >
        <GiHamburgerMenu className="hamburger" onClick={() => setShow(!show)} />
      </div>
    </>
  );
};

export default Sidebar;
