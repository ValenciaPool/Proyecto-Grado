import React, { useContext, useState } from "react";
import { Context } from "../main";
import { Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import Loading from "./loading";
import { toast } from "react-toastify";
import { EPS_LIST } from "../constants/epsList";
import { DEPARTMENTS, CITIES_FOR } from "../constants/colombiaLocations";

const AddNewDoctor = ({ inModal = false, onSuccess, onClose }) => {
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
  const [password, setPassword] = useState("");
  const [doctrDptmnt, setDoctrDptmnt] = useState("");
  const [documentType, setDocumentType] = useState("");
  const [regimen, setRegimen] = useState("");
  const [eps, setEps] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [department, setDepartment] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [professionalCard, setProfessionalCard] = useState("");
  const [doctrAvatar, setDoctrAvatar] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const servicesArray = [
    "Medicina General",
    "Psicologia",
    "Nutricion",
  ];

  const navigateTo = useNavigate();

  const handleAvatar = async (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      setAvatarPreview(reader.result);
      setDoctrAvatar(file);
    };
  };

  const addNewDoctor = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Client-side validation for required fields
      const missing = [];
      const required = {
        firstName,
        lastName,
        email,
        phone,
        password,
        gender,
        identificacion,
        dob,
        doctrDptmnt,
        documentType,
        regimen,
        eps,
        address,
        city,
        department,
        specialty,
        professionalCard,
      };
      Object.entries(required).forEach(([k, v]) => {
        if (!v && v !== 0) missing.push(k);
      });
      if (missing.length) {
        toast.error(`Faltan campos obligatorios: ${missing.join(", ")}`);
        setLoading(false);
        return;
      }
      if (!doctrAvatar) {
        toast.error("Seleccione un avatar para el médico.");
        setLoading(false);
        return;
      }

      const formData = new FormData();
      formData.append("firstName", firstName);
      if (secondName) formData.append("secondName", secondName);
      formData.append("lastName", lastName);
      if (secondLastName) formData.append("secondLastName", secondLastName);
      formData.append("documentType", documentType);
      formData.append("regimen", regimen);
      formData.append("eps", eps);
      formData.append("address", address);
      formData.append("city", city);
      formData.append("department", department);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("specialty", specialty);
      formData.append("professionalCard", professionalCard);
      formData.append("identificacion", identificacion);
      formData.append("gender", gender);
      formData.append("dob", dob);
      formData.append("doctrDptmnt", doctrDptmnt);
      formData.append("password", password);
      formData.append("doctrAvatar", doctrAvatar);
      formData.append("isActive", isActive);

      const response = await axios.post("/api/v1/user/doctor/addnew", formData, {
  // rely on axios default Authorization header (sessionStorage token) when present
      });
      toast.success(response.data.message);
      if (inModal && typeof onSuccess === 'function') {
        onSuccess(response.data.doctor);
      } else {
        navigateTo("/");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Ocurrió un error");
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return <Loading />;
  }
  
  if (!isAuthenticated) {
    return <Navigate to={"/login"} />;
  }

  // Render for modal: just the form content without page wrapper
  if (inModal) {
    return (
      <div style={{ padding: '10px 0' }}>
        <h2 style={{ marginBottom: '25px', color: '#1938bc', textAlign: 'center' }}>Registrar nuevo médico</h2>
        <p style={{ textAlign: 'center', marginBottom: '20px', color: '#555' }}>Complete el formulario para registrar al nuevo profesional. La información será usada para iniciar sesión y programar citas.</p>
        
        <form onSubmit={addNewDoctor} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="form-row" style={{ justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <img
                src={avatarPreview ? `${avatarPreview}` : "/docHolder.jpg"}
                alt="Avatar del médico"
                className="doctor-avatar-preview"
              />
              <div style={{ marginTop: 8 }}>
                <input className="avatar-input" type="file" onChange={handleAvatar} />
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Primer nombre</label>
              <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Segundo nombre</label>
              <input type="text" value={secondName} onChange={(e) => setSecondName(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Primer apellido</label>
              <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Segundo apellido</label>
              <input type="text" value={secondLastName} onChange={(e) => setSecondLastName(e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Correo electrónico</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Teléfono</label>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} />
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
              <input type="text" value={identificacion} onChange={(e) => setIdentificacion(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Fecha de nacimiento</label>
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Género</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="">Seleccionar género</option>
                <option value="Male">Masculino</option>
                <option value="Female">Femenino</option>
                <option value="Other">Otros</option>
              </select>
            </div>
            <div className="form-field">
              <label>Contraseña</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Especialidad</label>
              <select required value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
                <option value="">Seleccionar especialidad</option>
                {servicesArray.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Servicio</label>
              <select value={doctrDptmnt} onChange={(e) => setDoctrDptmnt(e.target.value)}>
                <option value="">Seleccionar servicio</option>
                {servicesArray.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Régimen</label>
              <select value={regimen} onChange={(e)=>setRegimen(e.target.value)}>
                <option value="">Régimen de afiliación</option>
                <option value="Contributivo">Contributivo</option>
                <option value="Subsidiado">Subsidiado</option>
              </select>
            </div>
            <div className="form-field">
              <label>EPS</label>
              <select value={eps} onChange={(e)=>setEps(e.target.value)}>
                <option value="">Seleccionar EPS</option>
                {EPS_LIST.map((ep) => (
                  <option key={ep} value={ep}>{ep}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Número profesional</label>
              <input required value={professionalCard} onChange={(e)=>setProfessionalCard(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Dirección completa</label>
              <input value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Departamento</label>
              <select value={department} onChange={(e)=>{ setDepartment(e.target.value); setCity(''); }}>
                <option value="">Seleccionar departamento</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label>Municipio</label>
              <select value={city} onChange={(e)=>setCity(e.target.value)} disabled={!department}>
                <option value="">Seleccionar municipio</option>
                {CITIES_FOR(department).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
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
                minWidth: '180px'
              }}
            >
              Registrar nuevo médico
            </button>
          </div>
        </form>
      </div>
    );
  }

  // Render for full page
  return (
    <section className="page">
      <div className="container form-component add-doctor-form">
        <img src="/logo.png" alt="Life Care" className="logo" />
        <h2>Registrar nuevo médico</h2>
        <p>Complete el formulario para registrar al nuevo profesional. La información será usada para iniciar sesión y programar citas.</p>

        <form onSubmit={addNewDoctor}>
          <div className="form-row" style={{ justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <img
                src={avatarPreview ? `${avatarPreview}` : "/docHolder.jpg"}
                alt="Avatar del médico"
                className="doctor-avatar-preview"
              />
              <div style={{ marginTop: 8 }}>
                <input className="avatar-input" type="file" onChange={handleAvatar} />
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Primer nombre</label>
              <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Segundo nombre</label>
              <input type="text" value={secondName} onChange={(e) => setSecondName(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Primer apellido</label>
              <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Segundo apellido</label>
              <input type="text" value={secondLastName} onChange={(e) => setSecondLastName(e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Correo electrónico</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Teléfono</label>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} />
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
              <input type="text" value={identificacion} onChange={(e) => setIdentificacion(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Fecha de nacimiento</label>
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Género</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="">Seleccionar género</option>
                <option value="Male">Masculino</option>
                <option value="Female">Femenino</option>
                <option value="Other">Otros</option>
              </select>
            </div>
            <div className="form-field">
              <label>Contraseña</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>

            <div className="form-field">
              <label>Especialidad</label>
              <select required value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
                <option value="">Seleccionar especialidad</option>
                {servicesArray.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>Servicio</label>
              <select value={doctrDptmnt} onChange={(e) => setDoctrDptmnt(e.target.value)}>
                <option value="">Seleccionar servicio</option>
                {servicesArray.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Régimen</label>
              <select value={regimen} onChange={(e)=>setRegimen(e.target.value)}>
                <option value="">Régimen de afiliación</option>
                <option value="Contributivo">Contributivo</option>
                <option value="Subsidiado">Subsidiado</option>
              </select>
            </div>
            <div className="form-field">
              <label>EPS</label>
              <select value={eps} onChange={(e)=>setEps(e.target.value)}>
                <option value="">Seleccionar EPS</option>
                {EPS_LIST.map((ep) => (
                  <option key={ep} value={ep}>{ep}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Número profesional</label>
              <input required value={professionalCard} onChange={(e)=>setProfessionalCard(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Dirección completa</label>
              <input value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Departamento</label>
              <select value={department} onChange={(e)=>{ setDepartment(e.target.value); setCity(''); }}>
                <option value="">Seleccionar departamento</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label>Municipio</label>
              <select value={city} onChange={(e)=>setCity(e.target.value)} disabled={!department}>
                <option value="">Seleccionar municipio</option>
                {CITIES_FOR(department).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <label style={{ marginRight: 12, alignItems: 'center', display: 'flex' }}>
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} style={{ marginRight: 8 }} /> Activo
            </label>
            <button className="submit-doctor-btn" type="submit">Registrar nuevo médico</button>
          </div>
        </form>
      </div>
    </section>
  );
};

export default AddNewDoctor;