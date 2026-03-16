import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Loading from "./loading";
import { Context } from "../main";
import { Navigate, useNavigate } from "react-router-dom";
import AddNewPatient from "./AddNewPatient";
import Modal from "./Modal";

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useContext(Context);
  const navigate = useNavigate();
  const [showCreate, setShowCreate] = useState(false);
  const handleCreateSuccess = (patient) => {
    // close modal and refresh list: prepend new patient
    setShowCreate(false);
    setPatients(prev => [patient, ...prev]);
  };

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await axios.get("/api/v1/user/patients");
        setPatients(data.patients);
      } catch (err) {
        toast.error(err.response?.data?.message || "Ocurrió un error");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Eliminar este paciente?")) return;
    try {
      const res = await axios.delete(`/api/v1/user/patient/${id}`);
      toast.success(res.data.message);
      setPatients(patients.filter((p) => p._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || "Ocurrió un error");
    }
  };

  const toggleActive = async (id, currentValue) => {
    const newVal = !currentValue;
    setPatients(patients.map(p => p._id === id ? { ...p, isActive: newVal } : p));
    try {
      await axios.put(`/api/v1/user/patient/${id}`, { isActive: newVal });
      toast.success('Estado actualizado');
    } catch (err) {
      setPatients(patients.map(p => p._id === id ? { ...p, isActive: currentValue } : p));
      toast.error(err.response?.data?.message || 'No se pudo actualizar');
    }
  };

  if (loading) return <Loading />;
  if (!isAuthenticated) return <Navigate to="/login" />;

  return (
    <section className="page patients">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1>Pacientes</h1>
        <div>
          <button className="form-button" onClick={() => setShowCreate(true)}>Crear Paciente</button>
        </div>
      </div>
      <div className="banner">
        {patients && patients.length > 0 ? (
          patients.map((p) => (
            <div className="card" key={p._id}>
              <h4>{`${p.firstName} ${p.lastName}`}</h4>
              <div className="details">
                <p>Correo: <span>{p.email}</span></p>
                <p>Teléfono: <span>{p.phone}</span></p>
                <p>Identificación: <span>{p.identificacion}</span></p>
                <p>Fecha Nac.: <span>{p.dob?.substring(0,10)}</span></p>
              </div>
              <div className="actions">
                <label style={{display: 'inline-flex', alignItems: 'center', gap: 8, marginRight: 8}}>
                  <input type="checkbox" checked={!!p.isActive} onChange={() => toggleActive(p._id, p.isActive)} />
                  Activo
                </label>
                <button className="form-button" onClick={() => navigate(`/patient/edit/${p._id}`)}>Editar</button>
                <button className="form-button danger" onClick={() => handleDelete(p._id)}>Eliminar</button>
              </div>
            </div>
          ))
        ) : (
          <h3>No hay pacientes registrados</h3>
        )}
      </div>
      {showCreate && (
        <Modal onClose={() => setShowCreate(false)}>
          <AddNewPatient inModal onSuccess={handleCreateSuccess} onClose={() => setShowCreate(false)} />
        </Modal>
      )}
    </section>
  );
};

export default Patients;
