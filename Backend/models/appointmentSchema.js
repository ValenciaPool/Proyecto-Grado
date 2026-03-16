import mongoose, { Mongoose } from "mongoose";
import validator from "validator";

// Schema que define la estructura de las citas médicas en el sistema
const appointmentSchema = new mongoose.Schema({
    // Datos del paciente
    firstName:{
        type: String,
        required: true,
        minLength:[3, "First Name must contain atleast 3 characters!"]
    },
    lastName:{
        type: String,
        required: true,
        minLength:[3, "Last Name must contain atleast 3 characters!"]
    },
    email:{
        type: String,
        required: true,
        validate : [validator.isEmail, "Please provide a valid Email!"]
    },
    phone:{
        type: String,
        required: true,
        maxLength:[10, "Phone number must contain exact 10 digits!"],
        minLength:[10, "Phone number must contain exact 10 digits!"]
    },
    identificacion:{
        type: String,
        required: true,
        maxLength:[10, "Número de identificación debe contener exactamente 10 dígitos!"],
        minLength:[10, "Número de identificación debe contener exactamente 10 dígitos!"]
    },
    dob:{
        type: Date,
        required: [true, "Date of Birth is required!"]
    },
    gender:{
        type: String,
        required : true,
        enum: ["Male", "Female", "Others"]
    },
    // Información de la cita
    appointment_date:{
        type: String,
        required: true
    },
    department:{
        type: String,
        required: true
    },
    // Datos del doctor asignado
    doctor:{
        firstName:{
            type: String,
            required: true
        },
        lastName:{
            type: String,
            required: true
        }
    },
    hasVisited:{
        type: Boolean,
        default: false
    },
    // Referencias a usuarios
    doctorId:{
        type: mongoose.Schema.ObjectId,
        required: true
    },
    patientId:{
        type: mongoose.Schema.ObjectId,
        required: true
    },
    // Datos para citas de familiares
    isForRelative: {
        type: Boolean,
        default: false
    },
    relative: {
        firstName: { type: String },
        lastName: { type: String },
        email: { type: String },
        phone: { type: String },
        identificacion: { type: String },
        dob: { type: Date },
        gender: { type: String, enum: ["Male","Female","Others"] }
    },
    address:{
        type: String,
        required: false,
        default: ''
    },
    // Estado y gestión de la cita
    status:{
        type: String,
        enum: ["Pending", "Accepted", "Rejected", "Finished"],
        default: "Pending"
    }
    ,
    // Información de la videollamada
    meetingUrl: {
        type: String,
        default: ""
    }
    ,
    meetingId: {
        type: String,
        default: ""
    }
    ,
    // Observaciones médicas del doctor
    observations: [
        {
            doctor: { type: mongoose.Schema.ObjectId, ref: 'User', required: true },
            motivoConsulta: { type: String, required: true },
            observaciones: { type: String, required: true },
            createdAt: { type: Date, default: Date.now }
        }
    ]
    ,
    // Notas adicionales de la cita
    notes: {
        type: String,
        default: ''
    }
})

// Modelo de citas médicas exportado
export const Appointment = mongoose.model("Appointment", appointmentSchema);
