import React, { useContext, useState } from "react";
import { Context } from "../main";
import { Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import Loading from "./loading";
import { toast } from "react-toastify";
import { EPS_LIST } from "../constants/epsList";
import { DEPARTMENTS, CITIES_FOR } from "../constants/colombiaLocations";

function AddNewPatient({ inModal = false, onSuccess, onClose }) {
  const { isAuthenticated } = useContext(Context);
  const [firstName, setFirstName] = useState("");
  const [secondName, setSecondName] = useState("");
  const [lastName, setLastName] = useState("");
  const [secondLastName, setSecondLastName] = useState("");
  const [documentType, setDocumentType] = useState("");
  const [identificacion, setIdentificacion] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [regimen, setRegimen] = useState("");
  const [eps, setEps] = useState("");
  const [address, setAddress] = useState("");
  const [department, setDepartment] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const body = {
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
        department,
        city,
        phone,
        email,
        password,
        isActive,
      };

      const res = await axios.post("/api/v1/user/patient/addnew", body, {
  // rely on axios default Authorization header (sessionStorage token) when present
      });
      toast.success(res.data.message);
      if (inModal && typeof onSuccess === 'function') {
        onSuccess(res.data.patient);
      } else {
        navigate("/patients");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Ocurrió un error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;
  if (!isAuthenticated) return <Navigate to="/login" />;

  // Render for modal: just the form content without page wrapper
  if (inModal) {
    return (
      <div style={{ padding: '10px 0' }}>
        <h1 style={{ marginBottom: '25px', color: '#1938bc', textAlign: 'center' }}>Registrar Paciente</h1>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="form-row">
            <div className="form-field">
              <label>Primer nombre</label>
              <input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Segundo nombre</label>
              <input value={secondName} onChange={(e) => setSecondName(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Primer apellido</label>
              <input value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Segundo apellido</label>
              <input value={secondLastName} onChange={(e) => setSecondLastName(e.target.value)} />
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
              <input value={identificacion} onChange={(e) => setIdentificacion(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Fecha de nacimiento</label>
              <input value={dob} onChange={(e) => setDob(e.target.value)} type="date" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Género</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="">Seleccionar género</option>
                <option value="Male">Masculino</option>
                <option value="Female">Femenino</option>
                <option value="Other">Otro</option>
              </select>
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
                  <option key={ep} value={ep}>
                    {ep}
                  </option>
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
              <select
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setCity("");
                }}
              >
                <option value="">Seleccionar departamento</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Municipio</label>
              <select value={city} onChange={(e) => setCity(e.target.value)} disabled={!department}>
                <option value="">Seleccionar municipio</option>
                {CITIES_FOR(department).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Teléfono</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Correo</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
            </div>
            <div className="form-field">
              <label>Contraseña</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "center", marginTop: '20px' }}>
            <label style={{ display: "flex", alignItems: "center", marginBottom: '15px' }}>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                style={{ marginRight: 10 }}
              />
              Activo
            </label>
          </div>

          <div style={{ display: "flex", justifyContent: "center", marginTop: '15px', paddingTop: '10px', borderTop: '1px solid #e0e0e0' }}>
            <button 
              type="submit" 
              className="form-button" 
              style={{ 
                padding: '12px 30px', 
                fontSize: '16px',
                minWidth: '120px'
              }}
            >
              Registrar
            </button>
          </div>
        </form>
      </div>
    );
  }

  // Render for full page
  return (
    <section className="page">
      <div className="container form-component">
        <h1>Registrar Paciente</h1>
        <form onSubmit={submit}>
          <div className="form-row">
            <div className="form-field">
              <label>Primer nombre</label>
              <input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Segundo nombre</label>
              <input value={secondName} onChange={(e) => setSecondName(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Primer apellido</label>
              <input value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Segundo apellido</label>
              <input value={secondLastName} onChange={(e) => setSecondLastName(e.target.value)} />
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
              <input value={identificacion} onChange={(e) => setIdentificacion(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Fecha de nacimiento</label>
              <input value={dob} onChange={(e) => setDob(e.target.value)} type="date" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Género</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="">Seleccionar género</option>
                <option value="Male">Masculino</option>
                <option value="Female">Femenino</option>
                <option value="Other">Otro</option>
              </select>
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
                  <option key={ep} value={ep}>
                    {ep}
                  </option>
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
              <select
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setCity("");
                }}
              >
                <option value="">Seleccionar departamento</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Municipio</label>
              <select value={city} onChange={(e) => setCity(e.target.value)} disabled={!department}>
                <option value="">Seleccionar municipio</option>
                {CITIES_FOR(department).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Teléfono</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Correo</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
            </div>
            <div className="form-field">
              <label>Contraseña</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <button type="submit">Registrar</button>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "center", marginTop: 8 }}>
            <label style={{ display: "flex", alignItems: "center" }}>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                style={{ marginRight: 8 }}
              />
              Activo
            </label>
          </div>
        </form>
      </div>
    </section>
  );
}

export default AddNewPatient;
