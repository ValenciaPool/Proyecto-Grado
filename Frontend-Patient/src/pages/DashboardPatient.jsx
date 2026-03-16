import React, { useContext, useEffect, useState } from "react";
import axios from "../api";
import { Context } from "../main";
import JoinMeetingsButton from "../components/JoinMeetingsButton";
import { useRef } from "react";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const DashboardPatient = () => {
  const { isAuthenticated, user } = useContext(Context);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchMyAppointments = async () => {
      try {
        const { data } = await axios.get("http://localhost:4000/api/v1/appointment/my", {
          
        });
        setAppointments(data.appointments || []);
      } catch (err) {
        setAppointments([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMyAppointments();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="container">
        <h2>Inicia sesión para ver tu panel</h2>
      </div>
    );
  }

  const formatDate = (d) => {
    try {
      const date = new Date(d);
      return date.toLocaleString();
    } catch (e) {
      return d;
    }
  };

  // track finishing state per appointment
  const [finishing, setFinishing] = useState({});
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
        // fallback: create temporary textarea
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
  };

  const handleJoinAndFinish = async (apt) => {
    const buildMeetingUrl = (appointment) => {
      const userName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim();
      const extractMeetingId = () => {
        if (appointment.meetingId && appointment.meetingId.trim() !== "") {
          return appointment.meetingId.trim();
        }

        if (appointment.meetingUrl && appointment.meetingUrl.trim() !== "") {
          try {
            const url = new URL(appointment.meetingUrl);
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

    // open meeting in new tab first
    const url = buildMeetingUrl(apt);
    if (!url) {
      toast.error("Esta cita no tiene meetingId de VideoSDK.");
      return;
    }
    try {
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (e) {
      // fallback
      window.location.href = url;
    }

    // then call backend to mark finished
    try {
      setFinishing(prev => ({ ...prev, [apt._id]: true }));
  const { data } = await axios.put(`http://localhost:4000/api/v1/appointment/complete/${apt._id}`, {});
      setAppointments(prev => prev.map(a => a._id === apt._id ? { ...a, status: data.appointment.status } : a));
    } catch (err) {
      console.error('Error finishing appointment', err);
    } finally {
      setFinishing(prev => ({ ...prev, [apt._id]: false }));
    }
  };

  return (
  <>
  <div className="container dashboard-patient">
      <div className="dashboard-header">
        <h2>Panel del Paciente</h2>
        <p className="muted">Bienvenido{user?.firstName ? `, ${user.firstName}` : ""} — revisa tus próximas citas y su estado.</p>
      </div>

      {loading ? (
        <p>Cargando citas...</p>
      ) : (
        <>
          {appointments.length === 0 ? (
            <p>No tienes citas programadas.</p>
          ) : (
            <div className="appointments-table-wrapper">
              <table className="appointments-table">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Hora</th>
                    <th>Médico</th>
                    <th>Departamento</th>
                    <th>Identificación</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((apt) => (
                    <React.Fragment key={apt._id}>
                    <tr className={`apt-row ${expandedRows[apt._id] ? 'expanded' : ''}`} onClick={() => setExpandedRows(prev => ({...prev, [apt._id]: !prev[apt._id]}))} style={{cursor:'pointer'}}>
                      <td>{formatDate(apt.appointment_date)}</td>
                      <td>{new Date(apt.appointment_date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                      <td>
                        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                          <div className="doctor-avatar small">{(apt.doctor?.firstName || "")[0] || "P"}</div>
                          <div>
                            <strong>{apt.doctor?.firstName} {apt.doctor?.lastName}</strong>
                            <div className="muted" style={{fontSize:12}}>{apt.doctor?.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>{apt.department}</td>
                      <td>{apt.identificacion}</td>
                      <td>
                        {(apt.statusHistory && apt.statusHistory.length > 0 ? apt.statusHistory : [apt.status]).map((s, i) => (
                          <span key={i} className={`status-badge status-${(s||"").toLowerCase()}`} style={{marginRight:6}}>{s}</span>
                        ))}
                      </td>
                      <td>
                        <div className="actions">
                          <button
                            className={`btn-primary btn ${apt.status !== "Accepted" ? 'disabled' : ''}`}
                            onClick={(e) => { e.stopPropagation(); handleJoinAndFinish(apt); }}
                            disabled={apt.status !== "Accepted" || finishing[apt._id]}
                            aria-disabled={apt.status !== "Accepted" || finishing[apt._id]}
                          >
                            {finishing[apt._id] ? 'Finalizando...' : (apt.status === 'Finished' ? 'Finalizado' : 'Iniciar reunión')}
                          </button>
                        </div>
                      </td>
                    </tr>
                    <tr className="apt-expand-row">
                      <td colSpan={7}>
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
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
  </div>
  {modalOpen && (
      <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
        <div className="modal" onClick={(e)=>e.stopPropagation()} ref={modalRef}>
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
            <button className="small-btn" onClick={() => { copyToClipboard(`${modalContent.motivoConsulta}\n\n${modalContent.observaciones}`); }}>Copiar</button>
            <button className="small-btn" onClick={() => setModalOpen(false)}>Cerrar</button>
          </div>
        </div>
      </div>
    )}
    <ToastContainer />
  </>
  );
};

export default DashboardPatient;
