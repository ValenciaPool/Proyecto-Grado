import React, { useEffect, useState } from "react";
import { EPS_LIST } from "../constants/epsList";
import { DEPARTMENTS, CITIES_FOR } from "../constants/colombiaLocations";
import axios from "axios";
import { useParams, Navigate, useNavigate } from "react-router-dom";
import Loading from "./loading";
import { toast } from "react-toastify";

const EditDoctor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({});
  const [avatarPreview, setAvatarPreview] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
  const { data } = await axios.get(`/api/v1/user/doctor/${id}`);
        setForm(data.doctor);
        setAvatarPreview(data.doctor.doctrAvatar?.url || "");
      } catch (err) {
        toast.error(err.response?.data?.message || "Ocurrió un error");
      } finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  const handleAvatar = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      setAvatarPreview(reader.result);
      setAvatarFile(file);
    };
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      Object.keys(form).forEach(k => {
        if (k === 'doctrAvatar') return;
        const val = form[k];
        // skip undefined, null, or empty-string values to avoid sending invalid enums
        if (val === undefined || val === null) return;
        if (typeof val === 'string' && val.trim() === '') return;
        formData.append(k, val);
      });
      if (avatarFile) formData.append('doctrAvatar', avatarFile);
  const res = await axios.put(`/api/v1/user/doctor/${id}`, formData);
      toast.success(res.data.message);
      navigate('/doctors');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Ocurrió un error');
    } finally { setLoading(false); }
  };

  if (loading) return <Loading />;
  if (!form) return <Navigate to="/doctors" />;

  return (
    <section className="page">
      <h1>Editar Médico</h1>
      <div className="container form-component add-doctor-form">
        <form onSubmit={submit}>
          <div className="first-wrapper">
            <div>
              <img src={avatarPreview || '/docHolder.jpg'} alt="avatar" style={{ width: 160, height: 160, objectFit: 'cover' }} />
              <input type="file" accept="image/*" onChange={handleAvatar} />
            </div>
            <div>
              <div>
                <input className="form-input" value={form.firstName || ''} onChange={(e)=>setForm({...form, firstName: e.target.value})} placeholder="Primer nombre" />
                <input className="form-input" value={form.secondName || ''} onChange={(e)=>setForm({...form, secondName: e.target.value})} placeholder="Segundo nombre" />
              </div>
              <div>
                <input className="form-input" value={form.lastName || ''} onChange={(e)=>setForm({...form, lastName: e.target.value})} placeholder="Primer apellido" />
                <input className="form-input" value={form.secondLastName || ''} onChange={(e)=>setForm({...form, secondLastName: e.target.value})} placeholder="Segundo apellido" />
              </div>
              <div>
                <select className="form-input" value={form.documentType || ''} onChange={(e)=>setForm({...form, documentType: e.target.value})}>
                  <option value="">Tipo de documento</option>
                  <option value="CC">Cédula de ciudadanía (CC)</option>
                  <option value="CE">Cédula de extranjería (CE)</option>
                  <option value="TI">Tarjeta de identidad (TI)</option>
                  <option value="PEP">PEP</option>
                  <option value="RUT">RUT</option>
                  <option value="NIT">NIT</option>
                  <option value="PAS">Pasaporte</option>
                </select>
                <input className="form-input" value={form.identificacion || ''} onChange={(e)=>setForm({...form, identificacion: e.target.value})} placeholder="Número de identificación" />
              </div>
              <div>
                <input className="form-input" type="date" value={form.dob ? form.dob.substring(0,10) : ''} onChange={(e)=>setForm({...form, dob: e.target.value})} />
                <select className="form-input" value={form.gender || ''} onChange={(e)=>setForm({...form, gender: e.target.value})}>
                  <option value="">Seleccionar género</option>
                  <option value="Male">Masculino</option>
                  <option value="Female">Femenino</option>
                  <option value="Others">Otros</option>
                </select>
              </div>

              <div>
                <select className="form-input" value={form.regimen || ''} onChange={(e)=>setForm({...form, regimen: e.target.value})}>
                  <option value="">Régimen de afiliación</option>
                  <option value="Contributivo">Contributivo</option>
                  <option value="Subsidiado">Subsidiado</option>
                </select>
                <select className="form-input" value={form.eps || ''} onChange={(e)=>setForm({...form, eps: e.target.value})}>
                  <option value="">Seleccionar EPS</option>
                  {EPS_LIST.map((ep) => (
                    <option key={ep} value={ep}>{ep}</option>
                  ))}
                </select>
              </div>

              <div>
                <input className="form-input" value={form.address || ''} onChange={(e)=>setForm({...form, address: e.target.value})} placeholder="Dirección completa" />
                <select className="form-input" value={form.department || ''} onChange={(e)=>{ setForm({...form, department: e.target.value, city: ''}); }}>
                  <option value="">Seleccionar departamento</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <select className="form-input" value={form.city || ''} onChange={(e)=>setForm({...form, city: e.target.value})} disabled={!form.department}>
                  <option value="">Seleccionar municipio</option>
                  {CITIES_FOR(form.department).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <select className="form-input" value={form.specialty || ''} onChange={(e)=>setForm({...form, specialty: e.target.value})}>
                  <option value="">Seleccionar especialidad</option>
                  <option value="Medicina General">Medicina General</option>
                  <option value="Psicologia">Psicologia</option>
                  <option value="Nutricion">Nutricion</option>
                </select>
                <input className="form-input" value={form.professionalCard || ''} onChange={(e)=>setForm({...form, professionalCard: e.target.value})} placeholder="Número profesional" />
              </div>

              <div>
                <select className="form-input" value={form.doctrDptmnt || ''} onChange={(e)=>setForm({...form, doctrDptmnt: e.target.value})}>
                  <option value="">Servicio asignado</option>
                  <option value="Medicina General">Medicina General</option>
                  <option value="Psicologia">Psicologia</option>
                  <option value="Nutricion">Nutricion</option>
                </select>
              </div>

              <div>
                <div style={{ margin: '8px 0' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <input type="checkbox" checked={!!form.isActive} onChange={(e)=>setForm({...form, isActive: e.target.checked})} />
                    Activo
                  </label>
                </div>
                <button className="form-button" type="submit">Guardar</button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};

export default EditDoctor;
