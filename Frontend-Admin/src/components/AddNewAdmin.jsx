import React, { useContext, useState } from "react";
import { Context } from "../main";
import { Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import Loading from "./loading";
import { toast } from "react-toastify";

const AddNewAdmin = () => {
  const { isAuthenticated, setIsAuthenticated } = useContext(Context);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [identificacion, setIdentificacion] = useState("");
  const [gender, setGender] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isActive, setIsActive] = useState(true);


  const navigateTo = useNavigate();

  const addNewAdmin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(
        "/api/v1/user/admin/addnew",
        {
          firstName,
          lastName,
          email,
          phone,
          password,
          gender,
          identificacion,
          dob,
          isActive,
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
      toast.error(error.response?.data?.message || "Error al agregar el administrador");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading/> 
  }

if (!isAuthenticated) {
    return <Navigate to={"/login"} />;
  }

  return (
    <>
      <section className="page">
        <div className="container form-component add-admin-form">
          <img src="/logo.png" alt="Life Care" className="logo" />
          <h1 className="form-title">Agregar Nuevo Administrador</h1>

          <form onSubmit={addNewAdmin}>
            <div>
              <input
                type="text"
                value={firstName}
                placeholder="Nombre"
                onChange={(e) => setFirstName(e.target.value)}
              />
              <input
                type="text"
                value={lastName}
                placeholder="Apellido"
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>

            <div>
              <input
                type="email"
                value={email}
                placeholder="Correo electrónico"
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                type="number"
                value={phone}
                placeholder="Teléfono"
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
                <input
                  type="number"
                  value={identificacion}
                  placeholder="Número de identificación"
                  onChange={(e) => setIdentificacion(e.target.value)}
                />
              <input
                type="date"
                value={dob}
                placeholder="Fecha de Nacimiento"
                onChange={(e) => setDob(e.target.value)}
              />
            </div>

            <div>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="">Seleccionar género</option>
                <option value="Male">Masculino</option>
                <option value="Female">Femenino</option>
                <option value="Others">Otros</option>
              </select>

              <input
                type="password"
                value={password}
                placeholder="Contraseña"
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
     
            <div style={{ justifyContent: "center", alignItems: "center" }}>
              <label style={{ marginRight: 12, alignItems: 'center', display: 'flex' }}>
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} style={{ marginRight: 8 }} /> Activo
              </label>
              <button type="submit">Agregar Nuevo Administrador</button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
};

export default AddNewAdmin;