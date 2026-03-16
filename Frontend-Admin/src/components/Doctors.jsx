import React, { useContext, useEffect, useState } from "react";
import { Context } from "../main";
import { toast } from "react-toastify";
import axios from "axios";
import Loading from "./loading";
import { Navigate } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import Modal from "./Modal";
import AddNewDoctor from "./AddNewDoctor";

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useContext(Context);
  const [showCreate, setShowCreate] = useState(false);

  const handleCreateSuccess = (doctor) => {
    setShowCreate(false);
    setDoctors(prev => [doctor, ...prev]);
  };

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const { data } = await axios.get("/api/v1/user/doctors");
        setDoctors(data.doctors);
      } catch (error) {
        toast.error(error.response?.data?.message || "Ocurrió un error");
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const navigate = useNavigate();

  const handleDelete = async (id) => {
    if (!confirm("Eliminar este médico?")) return;
    try {
  const res = await axios.delete(`/api/v1/user/doctor/${id}`);
      toast.success(res.data.message);
      setDoctors(doctors.filter(d => d._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Ocurrió un error');
    }
  }
  const toggleActive = async (id, currentValue) => {
    const newVal = !currentValue;
    // optimistic update
    setDoctors(doctors.map(d => d._id === id ? { ...d, isActive: newVal } : d));
    try {
  await axios.put(`/api/v1/user/doctor/${id}`, { isActive: newVal });
      toast.success('Estado actualizado');
    } catch (err) {
      // revert
      setDoctors(doctors.map(d => d._id === id ? { ...d, isActive: currentValue } : d));
      toast.error(err.response?.data?.message || 'No se pudo actualizar');
    }
  }
  if (loading) {
    return <Loading/> 
  }

  if (!isAuthenticated) {
    return <Navigate to={"/login"} />;
  }

  return (
    <>
      <section className="page doctors">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h1>Médicos - Clinica Salud Florida</h1>
          <div>
            <button className="form-button" onClick={() => setShowCreate(true)}>Crear Médico</button>
          </div>
        </div>
        <div className="banner">
          {doctors && doctors.length > 0 ? (
            doctors.map((element, index) => {
              return (
                <div className="card" key={index}>
                  <img
                    src={element.doctrAvatar && element.doctrAvatar.url}
                    alt="Avatar del médico"
                  />
                  <h4>{`${element.firstName} ${element.lastName}`}</h4>
                  <div className="details">
                    <p>
                      Correo electrónico: <span>{element.email}</span>
                    </p>
                    <p>
                      Teléfono: <span>{element.phone}</span>
                    </p>
                    <p>
                      Fecha de nacimiento: <span>{element.dob.substring(0, 10)}</span>
                    </p>
                    <p>
                      Servicio: <span>{element.doctrDptmnt}</span>
                    </p>
                    <p>
                      Número de identificación: <span>{element.identificacion}</span>
                    </p>
                    <p>
                      Género: <span>{element.gender}</span>
                    </p>
                    <div className="actions">
                      <label style={{display: 'inline-flex', alignItems: 'center', gap: 8, marginRight: 8}}>
                        <input type="checkbox" checked={!!element.isActive} onChange={() => toggleActive(element._id, element.isActive)} />
                        Activo
                      </label>
                      <button className="form-button" onClick={() => navigate(`/doctor/edit/${element._id}`)}>Editar</button>
                      <button className="form-button danger" onClick={() => handleDelete(element._id)}>Eliminar</button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <h1>No se encontraron médicos registrados</h1>
          )}
        </div>
      </section>
      {showCreate && (
        <Modal onClose={() => setShowCreate(false)}>
          <AddNewDoctor inModal onSuccess={handleCreateSuccess} onClose={() => setShowCreate(false)} />
        </Modal>
      )}
    </>
  );
};

export default Doctors;