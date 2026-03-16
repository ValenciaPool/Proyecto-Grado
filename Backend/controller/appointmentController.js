import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js"
import ErrorHandler from "../middlewares/errorMiddleware.js"
import { Appointment } from "../models/appointmentSchema.js"
import { createRoomForAppointment } from "./videoController.js";
import { User } from "../models/userSchema.js"

// Add observations to an appointment (doctor only)
export const addAppointmentObservations = catchAsyncErrors(async (req, res, next) => {
    const { id } = req.params;
    const { motivoConsulta, observaciones } = req.body;

    if (!motivoConsulta || !observaciones) {
        return next(new ErrorHandler('motivoConsulta y observaciones son requeridos', 400));
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
        return next(new ErrorHandler('Appointment not found', 404));
    }

    // only the assigned doctor may add observations
    if (String(appointment.doctorId) !== String(req.user._id)) {
        return next(new ErrorHandler('No autorizado para agregar observaciones a esta cita', 403));
    }

    appointment.observations = appointment.observations || [];
    appointment.observations.push({ doctor: req.user._id, motivoConsulta, observaciones });
    await appointment.save();

    res.status(200).json({ success: true, message: 'Observaciones guardadas', appointment });
});

export const postAppointment = catchAsyncErrors(async (req, res, next) => {
    const {
        firstName,
        lastName,
        email,
        phone,
        identificacion,
        dob,
        gender,
        appointment_date,
            service,
            department,
        doctor_firstName,
        doctor_lastName,
        hasVisited,
        address,
        notes
    ,isForRelative, relative
    } = req.body

    // Accept either `service` (new frontend name) or `department` (schema name / legacy)
    const dept = service || department;

    // validate required data: if booking for a relative, require relative fields; else require direct fields
    if (isForRelative) {
        if (!relative?.firstName || !relative?.lastName || !relative?.email || !relative?.phone || !relative?.identificacion || !relative?.dob || !relative?.gender || !appointment_date || !dept || !doctor_firstName || !doctor_lastName) {
            return next(new ErrorHandler("Por favor completa todo el formulario para el familiar.", 400))
        }
    } else if (
            !firstName ||
            !lastName ||
            !email ||
            !phone ||
            !identificacion ||
            !dob ||
            !gender ||
            !appointment_date ||
            !dept ||
            !doctor_firstName ||
            !doctor_lastName
        ) {
            return next(new ErrorHandler("Por favor completa todo el formulario.", 400))
        }

    const isConflict = await User.find({
        firstName: doctor_firstName,
        lastName: doctor_lastName,
        role: "Doctor",
        doctrDptmnt: dept
    })

    if (isConflict.length === 0) {
        return next(new ErrorHandler("Médico no encontrado.", 404))
    }

    if (isConflict.length > 1) {
        return next(new ErrorHandler("Conflicto entre médicos. Por favor contacta por correo o teléfono.", 404))
    }

    const doctorId = isConflict[0]._id;
    const patientId = req.user._id;

    // meeting will be created using VideoSDK so we don't rely on a local random token.

    // Build appointment payload, if booking for relative, use relative details in the patient fields and store the relative object
    const appointmentPayload = {
        appointment_date,
        department: dept,
        doctor: {
            firstName: doctor_firstName,
            lastName: doctor_lastName
        },
        hasVisited,
        // store address if provided (client address field); notes are separate
        address: address || '',
        notes: notes || '',
        doctorId,
        patientId,
    };

    if (isForRelative && relative) {
        appointmentPayload.isForRelative = true;
        appointmentPayload.relative = {
            firstName: relative.firstName,
            lastName: relative.lastName,
            email: relative.email,
            phone: relative.phone,
            identificacion: relative.identificacion,
            dob: relative.dob,
            gender: relative.gender
        };
        // also set the top-level patient fields to reflect the relative for easier display
        appointmentPayload.firstName = relative.firstName;
        appointmentPayload.lastName = relative.lastName;
        appointmentPayload.email = relative.email;
        appointmentPayload.phone = relative.phone;
        appointmentPayload.identificacion = relative.identificacion;
        appointmentPayload.dob = relative.dob;
        appointmentPayload.gender = relative.gender;
    } else {
        appointmentPayload.firstName = firstName;
        appointmentPayload.lastName = lastName;
        appointmentPayload.email = email;
        appointmentPayload.phone = phone;
        appointmentPayload.identificacion = identificacion;
        appointmentPayload.dob = dob;
        appointmentPayload.gender = gender;
    }

    const appointment = await Appointment.create(appointmentPayload)

    // Create a VideoSDK room for this appointment so doctor and patient share the same meetingId
    try {
        await createRoomForAppointment(appointment._id);
        // reload appointment to include meetingId/meetingUrl set by createRoomForAppointment
        const updated = await Appointment.findById(appointment._id);
        return res.status(200).json({
            success: true,
            message: "Cita enviada correctamente.",
            appointment: updated,
        });
    } catch (err) {
        console.error("Error creating meeting for appointment:", err.message || err);
        // return appointment even if meeting creation failed
        return res.status(200).json({
            success: true,
            message: "Cita enviada correctamente. Error al crear la reunión.",
            appointment,
        });
    }

})


export const getAllAppointments = catchAsyncErrors(async (req, res, next) => {
    const appointments = await Appointment.find();
    res.status(200).json({
        success: true,
        appointments
    })
})

// get appointments for the currently authenticated doctor
export const getDoctorAppointments = catchAsyncErrors(async (req, res, next) => {
    const doctorId = req.user._id;
    // populate doctorId so we can access the doctor's stored avatar
    const appointments = await Appointment.find({ doctorId })
        .sort({ appointment_date: 1 })
        .populate({ path: 'doctorId', select: 'firstName lastName doctrAvatar' });

    const normalized = appointments.map(a => {
        const obj = a.toObject ? a.toObject() : a;
        obj.doctorAvatar = obj.doctorId?.doctrAvatar?.url || "";
        return obj;
    });

    res.status(200).json({
        success: true,
        appointments: normalized
    })
})

// search appointments by patient identificacion (cedula)
export const searchAppointmentsByCedula = catchAsyncErrors(async (req, res, next) => {
    const { cedula } = req.query;
    if (!cedula) {
        return next(new ErrorHandler('Se requiere parámetro "cedula"', 400));
    }
    // populate observations.doctor and doctorId to show doctor names properly
    const appointments = await Appointment.find({ identificacion: cedula })
        .sort({ appointment_date: 1 })
        .populate({ path: 'observations.doctor', select: 'firstName lastName doctrAvatar' })
        .populate({ path: 'doctorId', select: 'firstName lastName doctrAvatar' });
    res.status(200).json({
        success: true,
        appointments
    })
})

// get appointments for the currently authenticated patient
export const getMyAppointments = catchAsyncErrors(async (req, res, next) => {
    const patientId = req.user._id;
    // populate observations.doctor so frontend can show doctor names and avatars
    const appointments = await Appointment.find({ patientId })
        .sort({ appointment_date: 1 })
        .populate({ path: 'observations.doctor', select: 'firstName lastName doctrAvatar' })
        .populate({ path: 'doctorId', select: 'firstName lastName doctrAvatar' });
    res.status(200).json({
        success: true,
        appointments
    })
})


export const updateAppointmentStatus = catchAsyncErrors(async (req,res,next)=>{
    const {id} = req.params;
 
       let appointment = await Appointment.findById(id)
    if(!appointment){
       return next(new ErrorHandler("Appointment not found!", 404)) 
    }
        // Authorization: admins can update any appointment; doctors only their own
        if (req.user.role === 'Doctor') {
            if (String(appointment.doctorId) !== String(req.user._id)) {
                return next(new ErrorHandler('No autorizado para gestionar esta cita.', 403));
            }
        }
        const prevStatus = appointment.status;
        appointment = await Appointment.findByIdAndUpdate(id, req.body, {
                new : true,
                runValidators: true,
                useFindAndModify: false
        } )

        // If status changed to Accepted, ensure a meeting exists
        try {
            if (prevStatus !== "Accepted" && appointment.status === "Accepted") {
                const meetingId = await createRoomForAppointment(appointment._id);
                appointment.meetingId = meetingId;
                appointment.meetingUrl = `http://localhost:3000/?meeting=${meetingId}`;
                await appointment.save();
            }
        } catch (err) {
            console.error("Error creating meeting after accepting appointment:", err.message || err);
        }
    res.status(200).json({
        success: true,
        message: "Appointment Status Updated!",
        appointment
    })
})


export const deleteAppointment = catchAsyncErrors(async(req,res,next)=>{
    const {id} = req.params;
       let appointment = await Appointment.findById(id)
       if(!appointment){
        return next(new ErrorHandler("Appointment not found!", 404)) 
     }

     await appointment.deleteOne();
     res.status(200).json({
        success: true,
        message: "Appointment Deleted!",
    })
})

// Allow patient to mark their own appointment as Finished (after leaving meeting)
export const completeAppointment = catchAsyncErrors(async (req, res, next) => {
    const { id } = req.params;
    const appointment = await Appointment.findById(id);
    if (!appointment) {
        return next(new ErrorHandler("Appointment not found!", 404));
    }
    // ensure the requester is the patient who owns the appointment
    if (!req.user || String(req.user._id) !== String(appointment.patientId)) {
        return next(new ErrorHandler("Not authorized to modify this appointment", 403));
    }
    appointment.status = "Finished";
    await appointment.save();
    res.status(200).json({
        success: true,
        message: "Appointment marked as Finished",
        appointment
    });
});

// Get availability for a doctor on a specific date (returns booked times)
export const getDoctorAvailability = catchAsyncErrors(async (req, res, next) => {
    const { doctorId, date } = req.query;
    if (!doctorId || !date) {
        return next(new ErrorHandler('Se requieren doctorId y date (YYYY-MM-DD)', 400));
    }

    // find appointments for that doctor on that date (compare date portion)
    const regex = new RegExp(`^${date}`); // appointment_date stored as string starting with ISO date
    const appointments = await Appointment.find({ doctorId, appointment_date: { $regex: regex } });

    // return booked times as array of local time strings (HH:MM)
    // For legacy UTC values (stored as ISO ending with Z), convert to America/Bogota.
    const formatBogotaTime = (dateObj) => {
        return new Intl.DateTimeFormat('en-GB', {
            timeZone: 'America/Bogota',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        }).format(dateObj);
    };

    const times = appointments.map(a => {
        const raw = a.appointment_date || '';

        // If the value is in UTC ISO format, normalize to local clinic timezone.
        if (typeof raw === 'string' && raw.endsWith('Z')) {
            const dt = new Date(raw);
            if (!Number.isNaN(dt.getTime())) {
                return formatBogotaTime(dt);
            }
        }

        // For local datetime strings (YYYY-MM-DDTHH:MM:SS), keep the HH:MM as entered.
        const match = typeof raw === 'string' ? raw.match(/T(\d{2}:\d{2})/) : null;
        if (match && match[1]) {
            return match[1];
        }

        // Fallback parsing
        try {
            const dt = new Date(raw);
            return Number.isNaN(dt.getTime()) ? '' : formatBogotaTime(dt);
        } catch (e) {
            console.warn('Error parsing appointment date:', e.message);
            const parts = raw.split('T');
            return parts[1] ? parts[1].slice(0,5) : '';
        }
    }).filter(Boolean);

    res.status(200).json({ success: true, booked: times });
});