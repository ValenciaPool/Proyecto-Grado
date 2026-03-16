import axios from "../api";
import React, { useEffect, useContext } from "react";
import { useState } from "react";
import { Context } from "../main";
import { toast } from "react-toastify";
import JoinMeetingsButton from "./JoinMeetingsButton";

const AppointmentForm = () => {
  const { isAuthenticated, user } = useContext(Context);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [identificacion, setIdentificacion] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [isForRelative, setIsForRelative] = useState(false);
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [department, setDepartment] = useState("Medicina General");
  const [doctorFirstName, setDoctorFirstName] = useState("");
  const [doctorLastName, setDoctorLastName] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [hasVisited, setHasVisited] = useState(false);

  const servicesArray = [
    "Medicina General",
    "Psicologia",
    "Nutricion",
  ];

  const [doctors, setDoctors] = useState([]);
  useEffect(() => {
    const fetchDoctors = async () => {
      const { data } = await axios.get(
        "http://localhost:4000/api/v1/user/doctors",
        
      );
      setDoctors(data.doctors);
      console.log(data.doctors);
    };
    fetchDoctors();
  }, []);

  // availability (booked times) for selected doctor/date
  const [bookedTimes, setBookedTimes] = useState([]);
  useEffect(() => {
    const loadAvailability = async () => {
      if (!doctorFirstName || !doctorLastName || !appointmentDate) return setBookedTimes([]);
      try {
        // find doctor id from list
        const doctor = doctors.find(d => `${d.firstName} ${d.lastName}` === `${doctorFirstName} ${doctorLastName}`);
        if (!doctor) return setBookedTimes([]);
        const dateStr = appointmentDate; // expected YYYY-MM-DD
        const { data } = await axios.get(`/appointment/doctor/availability?doctorId=${doctor._id}&date=${dateStr}`);
        setBookedTimes(data.booked || []);
      } catch (e) {
        setBookedTimes([]);
      }
    };
    loadAvailability();
  }, [doctorFirstName, doctorLastName, appointmentDate, doctors]);

  // generate time slots (every 30 minutes between 08:00 and 17:00)
  const generateSlots = () => {
    const slots = [];
    for (let h = 8; h <= 17; h++) {
      for (let m of [0,30]) {
        const hh = String(h).padStart(2,'0');
        const mm = String(m).padStart(2,'0');
        slots.push(`${hh}:${mm}`);
      }
    }
    return slots;
  };

  // Prefill form with authenticated user data unless booking for a relative
  useEffect(() => {
    if (!isAuthenticated || isForRelative) return;
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
      setIdentificacion(user.identificacion || "");
      setDob(user.dob ? user.dob.split("T")[0] : "");
      setGender(user.gender || "");
      // Treat stored user address as default notes for the appointment
      setAddress(user.address || "");
    }
  }, [isAuthenticated, user, isForRelative]);
  const handleAppointment = async (e) => {
    e.preventDefault();
    // Client-side validation to surface missing fields before sending
    const missing = [];
  if (isForRelative) {
      if (!doctorFirstName || !doctorLastName) missing.push('Médico');
  if (!appointmentDate) missing.push('Fecha de la cita');
  if (!appointmentTime) missing.push('Hora de la cita');
      if (!department) missing.push('Departamento/Servicio');
      if (!relative || !relative.firstName) {
        // fallback: check fields individually
      }
      // check relative fields individually
      if (!firstName) missing.push('Nombre del familiar');
      if (!lastName) missing.push('Apellido del familiar');
      if (!email) missing.push('Email del familiar');
      if (!phone) missing.push('Teléfono del familiar');
      if (!identificacion) missing.push('Identificación del familiar');
      if (!dob) missing.push('Fecha de nacimiento del familiar');
      if (!gender) missing.push('Género del familiar');
    } else {
      if (!firstName) missing.push('Nombre');
      if (!lastName) missing.push('Apellido');
      if (!email) missing.push('Email');
      if (!phone) missing.push('Teléfono');
      if (!identificacion) missing.push('Identificación');
      if (!dob) missing.push('Fecha de nacimiento');
      if (!gender) missing.push('Género');
  if (!appointmentDate) missing.push('Fecha de la cita');
  if (!appointmentTime) missing.push('Hora de la cita');
      if (!department) missing.push('Departamento/Servicio');
      if (!doctorFirstName || !doctorLastName) missing.push('Médico');
    }

    if (missing.length) {
      toast.error(`Faltan campos: ${[...new Set(missing)].join(', ')}`);
      console.warn('Appointment payload missing fields:', [...new Set(missing)]);
      return;
    }
    try {
      const hasVisitedBool = Boolean(hasVisited);
      const payload = {
        ...(isForRelative
            ? {
                isForRelative: true,
                relative: {
                  firstName,
                  lastName,
                  email,
                  phone,
                  identificacion,
                  dob,
                  gender,
                },
                appointment_date: `${appointmentDate}T${appointmentTime}:00`,
                department,
                doctor_firstName: doctorFirstName,
                doctor_lastName: doctorLastName,
                hasVisited: hasVisitedBool,
                address,
                notes,
              }
            : {
                firstName,
                lastName,
                email,
                phone,
                identificacion,
                dob,
                gender,
                appointment_date: `${appointmentDate}T${appointmentTime}:00`,
                department,
                doctor_firstName: doctorFirstName,
                doctor_lastName: doctorLastName,
                hasVisited: hasVisitedBool,
                address,
                notes,
              }),
      };

      console.debug('Submitting appointment payload:', payload);

      const { data } = await axios.post(
        "http://localhost:4000/api/v1/appointment/post",
        payload,
        {
          // rely on axios default Authorization header (sessionStorage token) when present
          headers: { "Content-Type": "application/json" },
        }
      );
      toast.success(data.message);
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
  setIdentificacion("");
      setDob("");
      setGender("");
      setAppointmentDate("");
  setDepartment("");
      setDoctorFirstName("");
      setDoctorLastName("");
      setHasVisited(false);
  setAddress("");
  setNotes("");
  setIsForRelative(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Ocurrió un error al solicitar la cita.");
    }
  };

  return (
    <>
      <div className="container form-component appointment-form">
        <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "110px" }}>
            <JoinMeetingsButton url={"http://localhost:3000/"} />
          </div>
        <h2>Solicitar cita - Clinica Salud Florida</h2>
        <form onSubmit={handleAppointment}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <label style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <input
                type="checkbox"
                checked={isForRelative}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setIsForRelative(checked);
                  if (checked) {
                    // clear fields to allow entering relative's data
                    setFirstName("");
                    setLastName("");
                    setEmail("");
                    setPhone("");
                    setIdentificacion("");
                    setDob("");
                    setGender("");
                      setAddress("");
                  } else {
                    // refill from authenticated user
                    if (user) {
                      setFirstName(user.firstName || "");
                      setLastName(user.lastName || "");
                      setEmail(user.email || "");
                      setPhone(user.phone || "");
                      setIdentificacion(user.identificacion || "");
                      setDob(user.dob ? user.dob.split("T")[0] : "");
                      setGender(user.gender || "");
                      setAddress(user.address || "");
                    }
                  }
                }}
              />
              Es para un familiar
            </label>
          </div>

          <div>
            <input
              type="text"
              placeholder="Nombre"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <input
              type="text"
              placeholder="Apellido"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="number"
              placeholder="Teléfono"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div>
            <input
              type="number"
              placeholder="Número de Identificación"
              value={identificacion}
              onChange={(e) => setIdentificacion(e.target.value)}
            />
            <input
              type="date"
              placeholder="Fecha de nacimiento"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
            />
          </div>
          <div>
            <select value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="">Seleccionar género</option>
              <option value="Male">Masculino</option>
              <option value="Female">Femenino</option>
              <option value="Others">Otros</option>
            </select>
            <input
              type="date"
              placeholder="Fecha de la cita"
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
            />
          </div>
          <div>
            <select
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setDoctorFirstName("");
                setDoctorLastName("");
              }}
            >
              {servicesArray.map((depart, index) => {
                return (
                  <option value={depart} key={index}>
                    {depart}
                  </option>
                );
              })}
            </select>
            <select
              value={`${doctorFirstName} ${doctorLastName}`}
              onChange={(e) => {
                const [firstName, lastName] = e.target.value.split(" ");
                setDoctorFirstName(firstName);
                setDoctorLastName(lastName);
              }}
              disabled={!department}
            >
              <option value="">Seleccionar médico</option>
              {doctors
                .filter((doctor) => doctor.doctrDptmnt === department)
                .map((doctor, index) => (
                  <option
                    value={`${doctor.firstName} ${doctor.lastName}`}
                    key={index}
                  >
                    {doctor.firstName} {doctor.lastName}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label style={{display:'block', marginBottom:6}}>Hora de la cita</label>
            <select value={appointmentTime} onChange={(e) => setAppointmentTime(e.target.value)}>
              <option value="">Seleccionar hora</option>
              {generateSlots().map((slot) => {
                // disable if booked
                const isBooked = bookedTimes.includes(slot);
                // check if this datetime is in the past
                let isPast = false;
                if (appointmentDate && slot) {
                  const dt = new Date(`${appointmentDate}T${slot}:00`);
                  isPast = dt.getTime() <= Date.now();
                }
                return (
                  <option key={slot} value={slot} disabled={isBooked || isPast}>
                    {slot}{isBooked ? ' — Ocupado' : isPast ? ' — Pasado' : ''}
                  </option>
                )
              })}
            </select>
            {appointmentTime && appointmentDate && (new Date(`${appointmentDate}T${appointmentTime}:00`).getTime() <= Date.now()) && (
              <div style={{color:'#b33', marginTop:8}}>La hora seleccionada está en el pasado. Por favor elige una hora futura.</div>
            )}
          </div>
          <textarea
            rows="6"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notas para la cita (motivo, comentarios, acceso, etc.)"
          />
          <div
            style={{
              gap: "10px",
              justifyContent: "flex-end",
              flexDirection: "row",
            }}
          >
            <p>¿Ha visitado antes?</p>
            <input
              type="checkbox"
              checked={hasVisited}
              onChange={(e) => setHasVisited(e.target.checked)}
              style={{ flex: "none", width: "25px" }}
            />
          </div>
          <button>Solicitar cita</button>
        </form>
      </div>
    </>
  );
};

export default AppointmentForm;
