import React from "react";
import { Link } from "react-router-dom";
import { FaLocationDot, FaPhone } from "react-icons/fa6";
import { MdEmail } from "react-icons/md";
import { FaGithub, FaInstagramSquare } from "react-icons/fa";
import { RxLinkedinLogo } from "react-icons/rx";
import { IoGlobeOutline } from "react-icons/io5";

const Footer = () => {
  return (
    <>
      <footer className="container">
        <hr />
        <div className="content">
          <div>
            <img src="/logo.png" alt="Logo - Clinica Salud Florida" className="logo-img" />
          </div>
          <div>
            <h4>Enlaces rápidos</h4>
            <ul>
              <Link to={"/"}>Inicio</Link>
              <Link to={"/appointment"}>Citas</Link>
              <Link to={"/about"}>Acerca de</Link>
            </ul>
          </div>
          <div>
            <h4>Desarrollado por</h4>
            <p>Jean Valencia - Juan Herman</p>
            <div className="social-icons">
              <a
                href="https://github.com/ValenciaPool"
                target="_blank"
                rel="noopener noreferrer"
              >
                <IoGlobeOutline />
              </a>
              <a
                href="https://www.linkedin.com/in/DevJean"
                target="_blank"
                rel="noopener noreferrer"
              >
                <RxLinkedinLogo />
              </a>
              <a
                href="https://github.com/ValenciaPool"
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaGithub />
              </a>
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaInstagramSquare />
              </a>
            </div>
          </div>
          <div>
            <h4>Contacto</h4>
            <div>
              <FaPhone />
              <span>+57-312-999-9999</span>
            </div>
            <div>
              <MdEmail />
              <span>contacto@clinicasaludflorida.com</span>
            </div>
            <div>
              <FaLocationDot />
              <span>Florida, Colombia</span>
            </div>
          </div>
        </div>
        <div className="copyright">
          <p>&copy; {new Date().getFullYear()} Clinica Salud Florida</p>
        </div>
      </footer>
    </>
  );
};

export default Footer;