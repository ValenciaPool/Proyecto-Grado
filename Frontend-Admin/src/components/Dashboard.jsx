import React, { useContext, useEffect, useState } from "react";
import { Context } from "../main";
import { Navigate } from "react-router-dom";
import Loading from "./loading";
import axios from "axios";
import { GoCheckCircleFill } from "react-icons/go";
import { AiFillCloseCircle } from "react-icons/ai";
import { toast } from "react-toastify";

const Dashboard = () => {
  const { isAuthenticated, user } = useContext(Context);

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const { data } = await axios.get(
          "/api/v1/appointment/getall",
          
        );
        setAppointments(data.appointments);
      } catch (error) {
        setAppointments([]);
        console.log("Some Error Occured While Fetching Appointments", error);
      } finally {
        setLoading(false); 
      }
    };
    fetchAppointments();
  }, []);

  const updateStatus = async (appointmentId, status) => {
    try {
      const { data } = await axios.put(
        `/api/v1/appointment/update/${appointmentId}`,
        { status },
        
      );
      setAppointments((prevAppointments) => 
        prevAppointments.map((appointment) => 
          appointment._id === appointmentId
            ? { ...appointment, status }
            : appointment
        )
      );
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      setLoading(false);
    }
  };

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

    // only allow join if appointment is Accepted and not already visited
    if (appointment.status !== "Accepted") {
      toast.error("La cita debe estar Aceptada para poder unirse.");
      return;
    }

    if (appointment.hasVisited) {
      // already marked as attended — still open meeting URL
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
      const { data } = await axios.put(
        `/api/v1/appointment/update/${appointment._id}`,
        { hasVisited: true },
        
      );
      // update local state
      setAppointments((prev) =>
        prev.map((a) => (a._id === appointment._id ? { ...a, hasVisited: true } : a))
      );
      toast.success("La cita fue marcada como atendida.");

      const url = buildMeetingUrl(appointment);
      if (!url) {
        toast.error("Esta cita no tiene meetingId de VideoSDK.");
        return;
      }
      window.open(url, "_blank", "noopener noreferrer");
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Error al marcar la cita como atendida.");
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
      <section className="dashboard page">
        <div className="banner">
          <div className="firstBox">
            <img src="/doc.png" alt="Administrador" />
            <div className="content">
              <div>
                <p>Hola, </p>
                <h5>{user && `${user.firstName} ${user.lastName}`}</h5>
              </div>
              <p>
                El panel de administración de Clinica Salud permite a los administradores agregar nuevos administradores, registrar médicos y gestionar las citas de los pacientes.
              </p>
            </div>
          </div>
          <div className="secondBox">
            <p>Total de Citas</p>
            <h3>{appointments.length}</h3>
          </div>
          <div className="thirdBox">
            <p>Servicios</p>
            <ul>
              <li>Medicina General</li>
              <li>Psicologia</li>
              <li>Nutricion</li>
            </ul>
          </div>
        </div>

        <div className="banner">
          <h5>Citas</h5>
          <div className="appointments-table-wrapper">
            <table className="appointments-table">
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Fecha</th>
                <th>Médico</th>
                <th>Servicio</th>
                <th>Estado</th>
                <th>Atendido</th>
                <th>Unirse</th>
              </tr>
            </thead>
            <tbody>
              {appointments && appointments.length > 0 ? (
                appointments.map((appointment) => {
                  return (
                    <tr key={appointment._id}>
                      <td>{`${appointment.firstName} ${appointment.lastName}`}</td>
                      <td>{appointment.appointment_date}</td>
                      <td>{`${appointment.doctor.firstName} ${appointment.doctor.lastName}`}</td>
                      <td>{appointment.department}</td>
                      <td>
                        <select
                          className={
                            appointment.status === "Pending"
                              ? "value-pending"
                              : appointment.status === "Rejected"
                              ? "value-rejected"
                              : "value-accepted"
                          }
                          value={appointment.status}
                          onChange={(e) =>
                            updateStatus(appointment._id, e.target.value)
                          }
                        >
                          <option className="value-pending" value="Pending">
                            Pendiente
                          </option>
                          <option className="value-accepted" value="Accepted">
                            Aceptado
                          </option>
                          <option className="value-rejected" value="Rejected">
                            Rechazado
                          </option>
                        </select>
                      </td>
                      <td>
                        {appointment.hasVisited === true ? (
                          <GoCheckCircleFill className="green" />
                        ) : (
                          <AiFillCloseCircle className="red" />
                        )}
                      </td>
                      <td>
                        <button
                          className={`btn-primary btn ${appointment.status !== "Accepted" ? 'disabled' : ''}`}
                          onClick={() => handleJoin(appointment)}
                          disabled={appointment.status !== "Accepted" || appointment.hasVisited}
                          title={
                            appointment.status !== "Accepted"
                              ? "Solo se puede unir cuando la cita está Aceptada"
                              : appointment.hasVisited
                              ? "Cita ya atendida"
                              : "Unirse a la reunión"
                          }
                          aria-label={`Unirse a la cita de ${appointment.firstName} ${appointment.lastName}`}
                        >
                          {appointment.hasVisited ? "Atendido" : "Unirse"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "1rem" }}>
                    No hay citas disponibles.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        </div>
      </section>
    </>
  );
};

export default Dashboard;
