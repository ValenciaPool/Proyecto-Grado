import React, { useState } from "react";
import axios from "../api";
import Loading from "./loading";
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { GoCheckCircleFill } from "react-icons/go";
import { AiFillCloseCircle } from "react-icons/ai";

const HistorySearch = () => {
  const [cedula, setCedula] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedRows, setExpandedRows] = useState(new Set());
  const navigate = useNavigate();

  const handleSearch = async () => {
    if (!cedula) return toast.error('Ingresa la cédula');
    setLoading(true);
    try {
      const { data } = await axios.get(`/appointment/search?cedula=${encodeURIComponent(cedula)}`);
      setResults(data.appointments || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error buscando historial');
    } finally {
      setLoading(false);
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  }

  const toggleExpanded = (appointmentId) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(appointmentId)) {
      newExpanded.delete(appointmentId);
    } else {
      newExpanded.add(appointmentId);
    }
    setExpandedRows(newExpanded);
  };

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

  return (
    <section className="dashboard page">
      <div className="banner" style={{
        height: 'clamp(60px, 8vh, 80px)', 
        display: 'flex', 
        alignItems: 'center', 
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #1938bc 0%, #4967c6 100%)',
        borderRadius: '20px',
        marginBottom: '20px',
        boxShadow: '0 8px 32px rgba(25, 56, 188, 0.15)'
      }}>
        <div className="firstBox" style={{
          padding: 'clamp(8px, 1.5vw, 16px)', 
          alignItems: 'center', 
          height: 'auto', 
          overflow: 'hidden',
          background: 'transparent'
        }}>
          <div style={{
            width: 'clamp(100px, 12vw, 140px)', 
            height: 'clamp(50px, 6vh, 72px)', 
            padding: 6, 
            borderRadius: 12, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            background: 'rgba(255,255,255,0.15)',
            backdropFilter: 'blur(10px)',
            border: '2px solid rgba(255,255,255,0.2)'
          }}>
            <img src={'/logo.png'} alt="Logo" style={{
              width: '90%', 
              height: '90%', 
              objectFit: 'contain', 
              borderRadius: 6,
              filter: 'brightness(1.1)'
            }} />
          </div>
          <div className="content">
            <h5 className="form-title" style={{
              color: '#ffffff', 
              width: 'clamp(100px, 12vw, 140px)', 
              margin: '8px auto 0 auto', 
              textAlign: 'center',
              fontSize: 'clamp(16px, 1.8vw, 20px)',
              fontWeight: 600,
              letterSpacing: '0.5px',
              textShadow: '0 2px 8px rgba(0,0,0,0.2)'
            }}>Historial</h5>
          </div>
        </div>
      </div>

      <div style={{
        display: 'flex', 
        justifyContent: 'center', 
        margin: 'clamp(12px, 1.5vw, 20px) 0', 
        overflow: 'hidden'
      }}>
        <div style={{
          maxWidth: 600, 
          width: '100%', 
          display: 'flex', 
          gap: 12, 
          alignItems: 'center', 
          padding: '0 clamp(16px, 2vw, 24px)', 
          boxSizing: 'border-box', 
          overflow: 'hidden',
          background: 'rgba(255,255,255,0.8)',
          borderRadius: '16px',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
          border: '1px solid rgba(255,255,255,0.2)'
        }}>
          <input
            placeholder="Ingresa la cédula del paciente"
            value={cedula}
            onChange={(e) => setCedula(e.target.value)}
            onKeyDown={onKeyDown}
            style={{
              flex: 1, 
              padding: 'clamp(10px, 1.2vw, 14px) clamp(12px, 1.5vw, 16px)',
              border: 'none',
              background: 'transparent',
              fontSize: 'clamp(14px, 1.4vw, 16px)',
              outline: 'none',
              color: '#1e293b'
            }}
          />
          <button 
            className="form-button" 
            onClick={handleSearch} 
            style={{
              padding: 'clamp(10px, 1.2vw, 14px) clamp(18px, 2vw, 24px)', 
              fontSize: 'clamp(14px, 1.4vw, 16px)',
              margin: 0,
              background: 'linear-gradient(135deg, #1938bc 0%, #4967c6 100%)',
              boxShadow: '0 4px 12px rgba(25, 56, 188, 0.3)'
            }}
          >
            Buscar
          </button>
        </div>
      </div>
      {loading ? (
        <Loading />
      ) : (
        <>
        <div className="banner" style={{
          paddingTop: 'clamp(12px, 1.5vw, 20px)', 
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          borderRadius: '20px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
          border: '1px solid rgba(0, 0, 0, 0.05)'
        }}>
          <div style={{display: 'flex', justifyContent: 'center'}}>
            <div style={{width: '100%'}}>
              <div style={{
                margin: '0 0 16px 0',
                textAlign: 'center'
              }}>
                <h5 style={{
                  fontSize: 'clamp(18px, 2vw, 22px)',
                  color: '#1e293b',
                  margin: 0,
                  fontWeight: 600,
                  letterSpacing: '0.3px'
                }}>
                  {results.length > 0 ? `Historial Médico - ${results.length} cita${results.length !== 1 ? 's' : ''} encontrada${results.length !== 1 ? 's' : ''}` : 'Historial Médico'}
                </h5>
              </div>
              <div className="appointments-table-wrapper">
                <table className="appointments-table" style={{width:'100%', tableLayout:'auto'}}>
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Hora</th>
                      <th>Paciente</th>
                      <th>Médico</th>
                      <th>Servicio</th>
                      <th>Estado</th>
                      <th>Atendido</th>
                      <th>Observaciones</th>
                      <th>Ver</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results && results.length > 0 ? (
                      results.map((r) => (
                        <React.Fragment key={r._id}>
                          <tr className={`apt-row ${expandedRows.has(r._id) ? 'expanded' : ''}`}>
                            <td>{new Date(r.appointment_date).toLocaleDateString()}</td>
                            <td>{new Date(r.appointment_date).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</td>
                            <td>{`${r.firstName} ${r.lastName}`}</td>
                            <td>{r.doctorId ? `${r.doctorId.firstName} ${r.doctorId.lastName}` : (r.doctor ? `${r.doctor.firstName} ${r.doctor.lastName}` : '-')}</td>
                            <td>{r.department}</td>
                            <td>
                              <select
                                className={
                                  r.status === "Pending"
                                    ? "value-pending"
                                    : r.status === "Rejected"
                                    ? "value-rejected"
                                    : r.status === "Finished"
                                    ? "value-finished"
                                    : "value-accepted"
                                }
                                value={r.status}
                                disabled
                              >
                                <option className="value-pending" value="Pending">Pendiente</option>
                                <option className="value-accepted" value="Accepted">Aceptado</option>
                                <option className="value-rejected" value="Rejected">Rechazado</option>
                                <option className="value-finished" value="Finished">Finalizada</option>
                              </select>
                            </td>
                            <td>
                              {r.hasVisited === true ? (
                                <GoCheckCircleFill className="green" />
                              ) : (
                                <AiFillCloseCircle className="red" />
                              )}
                            </td>
                            <td>
                              {r.observations && r.observations.length > 0 ? (
                                <div>
                                  <strong>{r.observations.length} observación(es)</strong>
                                </div>
                              ) : (
                                <div>No hay observaciones.</div>
                              )}
                            </td>
                            <td>
                              {r.observations && r.observations.length > 0 && (
                                <button 
                                  className="small-btn" 
                                  onClick={() => toggleExpanded(r._id)}
                                >
                                  {expandedRows.has(r._id) ? 'Cerrar' : 'Ver'}
                                </button>
                              )}
                            </td>
                          </tr>
                          {r.observations && r.observations.length > 0 && (
                            <tr className={`apt-expand-row ${expandedRows.has(r._id) ? 'expanded' : ''}`}>
                              <td colSpan={9}>
                                <div className="expand-content">
                                  <h4>Observaciones Médicas:</h4>
                                  <ul style={{listStyle: 'none', padding: 0, margin: '10px 0'}}>
                                    {r.observations.map((o, idx) => (
                                      <li key={idx} style={{marginBottom: '15px', padding: '10px', background: 'rgba(240,240,240,0.5)', borderRadius: '8px'}}>
                                        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: '8px'}}>
                                          <div style={{fontSize:13, color:'#444', fontWeight: '600'}}>
                                            Dr. {o.doctor ? `${o.doctor.firstName} ${o.doctor.lastName || ''}`.trim() : 'Información no disponible'} — {new Date(o.createdAt).toLocaleString()}
                                          </div>
                                          <button 
                                            className="small-btn" 
                                            onClick={(e) => { 
                                              e.stopPropagation(); 
                                              copyToClipboard(`Motivo: ${o.motivoConsulta}\n\nObservaciones: ${o.observaciones}`); 
                                            }}
                                          >
                                            Copiar
                                          </button>
                                        </div>
                                        <div style={{marginBottom: '8px'}}>
                                          <strong>Motivo de Consulta:</strong> {o.motivoConsulta}
                                        </div>
                                        <div>
                                          <strong>Observaciones:</strong> {o.observaciones}
                                        </div>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={9}><h4 className="muted">No se encontraron registros</h4></td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        <ToastContainer />
        </>
      )}
    </section>
  )
}

export default HistorySearch;
