import React, { useContext, useEffect, useState, useRef } from "react";
import ReactDOM from 'react-dom';
import { Context } from "../main";
import { toast } from "react-toastify";
import axios from "../api";
import Loading from "./loading";
import ObservationsForm from "./ObservationsForm";
import { useNavigate } from "react-router-dom";
import { GoCheckCircleFill } from "react-icons/go";
import { AiFillCloseCircle } from "react-icons/ai";
import { ToastContainer } from 'react-toastify';

const AssignedAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, user, setIsAuthenticated, setUser } = useContext(Context);
  const navigate = useNavigate();
  const [expandedRows, setExpandedRows] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState(null);
  const modalRef = useRef();

  const copyToClipboard = async (text) => {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard API not available');
      await navigator.clipboard.writeText(text);
      toast.success('Texto copiado al portapapeles', { autoClose: 1400, position: 'bottom-right' });
    } catch (e) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        toast.success('Texto copiado al portapapeles', { autoClose: 1400, position: 'bottom-right' });
      } catch (err) {
        toast.error('No se pudo copiar', { autoClose: 1800, position: 'bottom-right' });
      }
    }
  }

  useEffect(() => {
    const fetchAssigned = async () => {
      try {
        const { data } = await axios.get("/appointment/doctor/my");
        setAppointments(data.appointments);
      } catch (err) {
        toast.error(err.response?.data?.message || "Error al obtener citas");
      } finally {
        setLoading(false);
      }
    };
    if (isAuthenticated && user) fetchAssigned();
  }, [isAuthenticated, user]);

  const updateStatus = async (id, status) => {
    try {
      const { data } = await axios.put(`/appointment/doctor/update/${id}`, { status });
      setAppointments((prev) => prev.map(a => a._id === id ? data.appointment : a));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error actualizando estado');
    }
  }

  const addObservations = async (id, motivoConsulta, observaciones) => {
    try {
      const { data } = await axios.put(`/appointment/doctor/observations/${id}`, { motivoConsulta, observaciones });
      setAppointments((prev) => prev.map(a => a._id === id ? data.appointment : a));
      toast.success('Observaciones guardadas');
      return data;
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Error guardando observaciones');
      throw err;
    }
  }

  const handleJoin = async (appointment) => {
    const buildMeetingUrl = (apt) => {
      const userName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim();
      const extractMeetingId = () => {
        if (apt.meetingId && apt.meetingId.trim() !== "") {
          return apt.meetingId.trim();
        }

        if (apt.meetingUrl && apt.meetingUrl.trim() !== "") {
          try {
            const url = new URL(apt.meetingUrl);
            return (url.searchParams.get("meeting") || url.searchParams.get("meetingId") || "").trim();
          } catch (_e) {
            return "";
          }
        }

        return "";
      };

      const resolvedMeetingId = extractMeetingId();
      if (!resolvedMeetingId) {
        return "";
      }

      const query = new URLSearchParams({ meeting: resolvedMeetingId });
      if (userName) {
        query.set("name", userName);
      }

      return `http://localhost:3000/?${query.toString()}`;
    };

    if (appointment.status !== "Accepted") {
      toast.error("La cita debe estar Aceptada para poder unirse.");
      return;
    }

    if (appointment.hasVisited) {
      const url = buildMeetingUrl(appointment);
      if (!url) {
        toast.error("Esta cita no tiene meetingId de VideoSDK.");
        return;
      }
      window.open(url, "_blank", "noopener noreferrer");
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.put(`/appointment/doctor/update/${appointment._id}`, { hasVisited: true });
      setAppointments((prev) => prev.map((a) => (a._id === appointment._id ? data.appointment : a)));
      toast.success("La cita fue marcada como atendida.");
      const url = buildMeetingUrl(appointment);
      if (!url) {
        toast.error("Esta cita no tiene meetingId de VideoSDK.");
        return;
      }
      window.open(url, "_blank", "noopener noreferrer");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Error al unirse a la reunión.");
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <Loading />;
  if (!isAuthenticated) return <div className="page"><h2>Acceso no autorizado</h2></div>;

  return (
    <>
      <section className="dashboard page">
        <div className="banner">
          <div className="firstBox">
            <div style={{
              width: 'clamp(120px, 12vw, 140px)', 
              height: 'clamp(120px, 12vw, 140px)', 
              padding: 8, 
              borderRadius: 16, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%)',
              border: '2px solid rgba(255,255,255,0.2)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.1), inset 0 2px 8px rgba(255,255,255,0.1)',
              backdropFilter: 'blur(10px)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{
                position: 'absolute',
                top: '-50%',
                left: '-50%',
                width: '200%',
                height: '200%',
                background: 'conic-gradient(from 0deg, transparent, rgba(255,255,255,0.1), transparent)',
                animation: 'rotate 20s linear infinite'
              }}></div>
              <img
                src={(user && user.doctrAvatar && user.doctrAvatar.url) ? user.doctrAvatar.url : '/doc.png'}
                alt="Doctor"
                onError={(e) => { e.target.onerror = null; e.target.src = '/doc.png'; }}
                style={{
                  width: '100%', 
                  height: '100%', 
                  objectFit: 'cover', 
                  borderRadius: 12,
                  border: '3px solid rgba(255,255,255,0.4)',
                  position: 'relative',
                  zIndex: 1,
                  filter: 'brightness(1.05) contrast(1.1)'
                }}
              />
            </div>
            <div className="content">
              <div>
                <p>Hola, </p>
                <h5>{user && `${user.firstName} ${user.lastName}`}</h5>
              </div>
              <p>
                Panel de Doctor — gestiona tus citas asignadas.
              </p>
            </div>
          </div>
          <div className="secondBox">
            <p>Total de Citas</p>
            <h3>{appointments.length}</h3>
          </div>
        </div>

        <div className="banner">
          <h5>Citas</h5>
          <div className="appointments-table-wrapper">
            <table className="appointments-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Paciente</th>
                  <th>Servicio</th>
                  <th>Estado</th>
                  <th>Atendido</th>
                  <th>Observaciones</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {appointments && appointments.length > 0 ? (
                  appointments.map((apt) => (
                    <React.Fragment key={apt._id}>
                      <tr className={`apt-row ${expandedRows[apt._id] ? 'expanded' : ''}`} onClick={() => setExpandedRows(prev => ({...prev, [apt._id]: !prev[apt._id]}))} style={{cursor:'pointer'}}>
                        <td>{new Date(apt.appointment_date).toLocaleDateString()}</td>
                        <td>{new Date(apt.appointment_date).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</td>
                        <td>{`${apt.firstName} ${apt.lastName}`}</td>
                        <td>{apt.department}</td>
                        <td>
                          <select
                            className={
                              apt.status === "Pending"
                                ? "value-pending"
                                : apt.status === "Rejected"
                                ? "value-rejected"
                                : "value-accepted"
                            }
                            value={apt.status}
                            onChange={(e) => { e.stopPropagation(); updateStatus(apt._id, e.target.value); }}
                            onMouseDown={(e) => e.stopPropagation()}
                            onFocus={(e) => e.stopPropagation()}
                          >
                            <option className="value-pending" value="Pending">Pendiente</option>
                            <option className="value-accepted" value="Accepted">Aceptado</option>
                            <option className="value-rejected" value="Rejected">Rechazado</option>
                          </select>
                        </td>
                        <td style={{display:'flex',alignItems:'center',gap:8}}>
                          {apt.hasVisited === true ? (
                            <GoCheckCircleFill className="green" />
                          ) : (
                            <AiFillCloseCircle className="red" />
                          )}
                        </td>
                        <td>
                          <ObservationsButton appointment={apt} onSave={addObservations} />
                        </td>
                        <td>
                          <div className="actions">
                            <button
                              className="btn-primary btn"
                              onClick={(e) => { e.stopPropagation(); handleJoin(apt); }}
                              disabled={apt.status !== "Accepted" || apt.hasVisited}
                              aria-disabled={apt.status !== "Accepted" || apt.hasVisited}
                            >
                              {apt.hasVisited ? 'Atendido' : 'Unirse'}
                            </button>
                          </div>
                        </td>
                      </tr>
                      <tr className="apt-expand-row">
                        <td colSpan={8}>
                          <div className="expand-content">
                            {apt.observations && apt.observations.length > 0 ? (
                              <div>
                                <strong>Observaciones:</strong>
                                <ul>
                                  {apt.observations.map((obs) => (
                                    <li key={obs._id} style={{marginTop:8}}>
                                      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                        <div style={{fontWeight:700}}>{obs.doctor?.firstName} {obs.doctor?.lastName} <span style={{fontWeight:400, marginLeft:8, color:'#666'}}>{new Date(obs.createdAt).toLocaleString()}</span></div>
                                        <div style={{display:'flex', gap:8}}>
                                          <button className="small-btn" onClick={(e)=>{ e.stopPropagation(); copyToClipboard(`${obs.motivoConsulta}\n\n${obs.observaciones}`); }}>Copiar</button>
                                          <button className="small-btn" onClick={(e)=>{ e.stopPropagation(); setModalContent(obs); setModalOpen(true); }}>Abrir</button>
                                        </div>
                                      </div>
                                      <div style={{marginTop:6}}>
                                        <div className="obs-preview" title={`${obs.motivoConsulta} — ${obs.observaciones}`}>
                                          <strong>Motivo:</strong> {obs.motivoConsulta}
                                        </div>
                                        <div className="obs-preview" title={obs.observaciones}>
                                          <strong>Observaciones:</strong> {obs.observaciones}
                                        </div>
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ) : (
                              <div style={{color:'#666'}}>Sin observaciones registradas.</div>
                            )}
                          </div>
                        </td>
                      </tr>
                    </React.Fragment>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8}><h4>No hay citas asignadas</h4></td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {modalOpen && ReactDOM.createPortal(
            <div className="modal-backdrop">
              <div className="modal" onClick={(e) => e.stopPropagation()} ref={modalRef}>
                <h3>Observación completa</h3>
                <div className="modal-body">
                  {modalContent ? (
                    <div>
                      <div style={{marginBottom:8}}><strong>Motivo:</strong> {modalContent.motivoConsulta}</div>
                      <div><strong>Observaciones:</strong></div>
                      <p style={{whiteSpace:'pre-wrap'}}>{modalContent.observaciones}</p>
                    </div>
                  ) : null}
                </div>
                <div className="modal-actions">
                  <button className="small-btn" onClick={() => { copyToClipboard(`${modalContent?.motivoConsulta || ''}\n\n${modalContent?.observaciones || ''}`); }}>Copiar</button>
                  <button className="small-btn" onClick={() => setModalOpen(false)}>Cerrar</button>
                </div>
              </div>
            </div>, document.body
          )}
          <ToastContainer />
        </div>
      </section>
    </>
  );
}

// Small modal button + modal component for adding observations (hoisted)
function ObservationsButton({ appointment, onSave }) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSave = async (motivo, observaciones) => {
    setSubmitting(true);
    try {
      const data = await onSave(appointment._id, motivo, observaciones);
      return data;
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button className="form-button" onClick={(e)=>{ e.stopPropagation(); setOpen(true); }} title="Agregar observaciones" style={{padding:'6px 10px'}}>
        Observaciones
      </button>

      {open && ReactDOM.createPortal(
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:9999}}>
          <div style={{background:'#fff',padding:20,borderRadius:8,width:'min(720px,95%)',maxHeight:'90%',overflowY:'auto'}} onClick={(e)=>e.stopPropagation()}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
              <h3>Observaciones — {appointment.firstName} {appointment.lastName}</h3>
              <button className="form-button" onClick={() => setOpen(false)} style={{background:'#eee',color:'#000'}}>Cerrar</button>
            </div>

            <div>
              {(appointment.observations && appointment.observations.length > 0) ? (
                <div style={{marginBottom:12}}>
                  {appointment.observations.map((o, idx) => (
                    <div key={idx} style={{border:'1px solid #eee', padding:8, marginBottom:8}}>
                      <div style={{fontSize:12,color:'#666'}}>{o.doctor ? (o.doctor.firstName + ' ' + (o.doctor.lastName || '')) : ''} — {new Date(o.createdAt).toLocaleString()}</div>
                      <div><strong>Motivo:</strong> {o.motivoConsulta}</div>
                      <div><strong>Observaciones:</strong> {o.observaciones}</div>
                    </div>
                  ))}
                </div>
              ) : <div style={{marginBottom:12}}>No hay observaciones aún.</div>}

              <ObservationsForm appointment={appointment} onSave={handleSave} onClose={() => setOpen(false)} />
            </div>
          </div>
        </div>, document.body
      )}
    </>
  )
}

export default AssignedAppointments;
