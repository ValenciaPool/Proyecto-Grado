import React, { useContext, useState } from "react";
import { Context } from "../main";
import { Link, Navigate, useNavigate } from "react-router-dom";
import axios from "../api";
import { EPS_LIST } from "../constants/epsList";
import { DEPARTMENTS, CITIES_FOR } from "../constants/colombiaLocations";
import { toast } from "react-toastify";

function Register() {
  const { isAuthenticated, setIsAuthenticated } = useContext(Context);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [secondName, setSecondName] = useState("");
  const [secondLastName, setSecondLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [identificacion, setIdentificacion] = useState("");
  const [gender, setGender] = useState("");
  const [documentType, setDocumentType] = useState("");
  const [regimen, setRegimen] = useState("");
  const [eps, setEps] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [department, setDepartment] = useState("");
  const [password, setPassword] = useState("");

  const navigateTo = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "http://localhost:4000/api/v1/user/patient/register",
        {
          firstName,
          secondName,
          lastName,
          secondLastName,
          documentType,
          identificacion,
          dob,
          gender,
          regimen,
          eps,
          address,
          city,
          department,
          email,
          phone,
          password,
          role: "Patient",
        },
        {
          // rely on axios default Authorization header (sessionStorage token) when present
          headers: { "Content-Type": "application/json" },
        }
      );
      toast.success(response.data.message);
      setIsAuthenticated(true);
      navigateTo("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Ocurrió un error al registrarse.");
    }
  };

  if (isAuthenticated) {
    return <Navigate to={"/"} />;
  }
  return (
    <div className="container form-component register-form">
      <h2>Registrarse</h2>
      <p>Regístrate para continuar</p>
      <p>
        Comienza completando el formulario a continuación para crear una cuenta en Clinica Salud Florida.
        Tu información está segura con nosotros; nos comprometemos a proteger tu privacidad y seguridad.
      </p>

      <form onSubmit={handleRegister}>
        <div className="form-row">
          <div className="form-field">
            <label>Primer nombre</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label>Segundo nombre</label>
            <input
              type="text"
              value={secondName}
              onChange={(e) => setSecondName(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label>Primer apellido</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label>Segundo apellido</label>
            <input
              type="text"
              value={secondLastName}
              onChange={(e) => setSecondLastName(e.target.value)}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label>Correo electrónico</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label>Teléfono</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label>Tipo de documento</label>
            <select value={documentType} onChange={(e) => setDocumentType(e.target.value)}>
              <option value="">Tipo de documento</option>
              <option value="CC">Cédula de ciudadanía (CC)</option>
              <option value="CE">Cédula de extranjería (CE)</option>
              <option value="TI">Tarjeta de identidad (TI)</option>
              <option value="PEP">PEP</option>
              <option value="RUT">RUT</option>
              <option value="NIT">NIT</option>
              <option value="PAS">Pasaporte</option>
            </select>
          </div>
          <div className="form-field">
            <label>Número de documento</label>
            <input
              type="text"
              value={identificacion}
              onChange={(e) => setIdentificacion(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label>Fecha de nacimiento</label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label>Género</label>
            <select value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="">Seleccionar género</option>
              <option value="Male">Masculino</option>
              <option value="Female">Femenino</option>
              <option value="Others">Otros</option>
            </select>
          </div>

          <div className="form-field">
            <label>Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label>Régimen</label>
            <select value={regimen} onChange={(e) => setRegimen(e.target.value)}>
              <option value="">Régimen de afiliación</option>
              <option value="Contributivo">Contributivo</option>
              <option value="Subsidiado">Subsidiado</option>
            </select>
          </div>

          <div className="form-field">
            <label>EPS</label>
            <select value={eps} onChange={(e) => setEps(e.target.value)}>
              <option value="">Seleccionar EPS</option>
              {EPS_LIST.map((ep) => (
                <option key={ep} value={ep}>{ep}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label>Dirección completa</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Departamento</label>
            <select value={department} onChange={(e) => { setDepartment(e.target.value); setCity(""); }}>
              <option value="">Seleccionar departamento</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label>Municipio</label>
            <select value={city} onChange={(e) => setCity(e.target.value)} disabled={!department}>
              <option value="">Seleccionar municipio</option>
              {CITIES_FOR(department).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div
          style={{
            gap: "10px",
            justifyContent: "flex-end",
            flexDirection: "row",
          }}
        >
          <p style={{ marginBottom: 0 }}>¿Ya estás registrado?</p>
          <Link
            to={"/login"}
            style={{ textDecoration: "none", alignItems: "center" }}
          >
            Iniciar sesión
          </Link>
        </div>
        <div style={{ justifyContent: "center", alignItems: "center" }}>
          <button type="submit">Registrarse</button>
        </div>
      </form>
    </div>
  );
}

export default Register;