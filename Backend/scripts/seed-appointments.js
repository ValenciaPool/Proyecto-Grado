/**
 * seed-appointments.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Genera ~40 citas médicas realistas repartidas entre doctores y pacientes
 * existentes en la base de datos, con fechas de los últimos 6 meses hasta hoy.
 *
 * Estados generados:
 *   • Finished  – 15 citas (con sala VideoSDK + observaciones)
 *   • Accepted  – 12 citas (agendadas / confirmadas)
 *   • Pending   – 10 citas (esperando confirmación)
 *   • Rejected  –  5 citas
 *
 * Uso (dentro del contenedor backend):
 *   node scripts/seed-appointments.js
 *   node scripts/seed-appointments.js --dry-run   (solo muestra sin insertar)
 *   node scripts/seed-appointments.js --clear      (borra citas seed previas antes de insertar)
 */

import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { User } from "../models/userSchema.js";
import { Appointment } from "../models/appointmentSchema.js";

// ── Carga de variables de entorno ────────────────────────────────────────────
const rootEnv = path.resolve(process.cwd(), "..", ".env");
const backendEnv = path.resolve(process.cwd(), "config", "config.env");
if (fs.existsSync(rootEnv))     dotenv.config({ path: rootEnv });
if (fs.existsSync(backendEnv))  dotenv.config({ path: backendEnv, override: false });

const MONGO_URI      = process.env.MONGO_URI     || "mongodb://localhost:27017/system_ips_db";
const VIDEOSDK_TOKEN = (process.env.VIDEOSDK_TOKEN || "").trim().replace(/^"|"$/g, "");
const DRY_RUN        = process.argv.includes("--dry-run");
const CLEAR_PREV     = process.argv.includes("--clear");

// ── Helpers de fecha ─────────────────────────────────────────────────────────
/** Devuelve una fecha aleatoria dentro del rango [start, end] */
function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

/** Formatea Date → "YYYY-MM-DD" */
function fmtDate(d) {
  return d.toISOString().split("T")[0];
}

// ── Listas de datos de relleno ────────────────────────────────────────────────
const DEPARTMENTS = ["Medicina General", "Psicologia", "Nutricion"];

const MOTIVOS = [
  "Dolor de cabeza y mareos frecuentes",
  "Revisión de resultados de laboratorio",
  "Control de presión arterial elevada",
  "Seguimiento a tratamiento nutricional",
  "Ansiedad y dificultad para dormir",
  "Chequeo general de rutina",
  "Dolor abdominal recurrente",
  "Evaluación de niveles de glucosa",
  "Consulta por estrés y fatiga crónica",
  "Control post-operatorio de recuperación",
  "Revisión de tiroides y exámenes hormonales",
  "Orientación sobre plan alimenticio",
  "Seguimiento a tratamiento de depresión",
  "Control de colesterol y triglicéridos",
  "Dolor lumbar y contracturas musculares",
];

const OBSERVACIONES_MEDICAS = [
  "Paciente estable. Se indica continuar con medicación actual y reposo relativo.",
  "Se ajusta dosis de antihipertensivo. Próximo control en 30 días.",
  "Resultados de laboratorio dentro de rangos normales. Sin novedad.",
  "Se recomienda dieta hipocalórica y actividad física moderada 3 veces por semana.",
  "Paciente refiere mejoría. Se continúa terapia cognitivo-conductual.",
  "Se solicita ecografía abdominal y resultados para próxima consulta.",
  "Niveles de glucosa en ayunas elevados. Se inicia plan de control glucémico.",
  "Se evidencia progreso satisfactorio en el plan nutricional.",
  "Cuadro de estrés laboral. Se refiere a psicología.",
  "Evolución favorable. Alta médica provisional con cita de control en 2 semanas.",
  "Se detecta hipotiroidismo leve. Se inicia levotiroxina 25 mcg/día.",
  "Paciente asintomático en este momento. Se mantiene tratamiento.",
  "Se recomienda fisioterapia para manejo de dolor lumbar crónico.",
  "Perfil lipídico mejorado respecto a consulta anterior. Continuar dieta.",
  "El paciente cumple adecuadamente con el plan de tratamiento. Sin complicaciones.",
];

const NOTES_LIST = [
  "Paciente requiere seguimiento cada 30 días.",
  "Se adjuntaron exámenes al historial.",
  "Paciente solicitó cambio de horario para próxima cita.",
  "Primera consulta en el sistema.",
  "Paciente referido desde medicina general.",
  "",
  "",
  "",
];

// ── VideoSDK – crear sala ─────────────────────────────────────────────────────
async function createVideoSDKRoom() {
  if (!VIDEOSDK_TOKEN) {
    console.warn("  ⚠  VIDEOSDK_TOKEN no disponible – se omite creación de sala.");
    return null;
  }
  try {
    const res = await fetch("https://api.videosdk.live/v2/rooms", {
      method: "POST",
      headers: {
        Authorization: VIDEOSDK_TOKEN,
        "Content-Type": "application/json",
      },
    });
    if (!res.ok) {
      const body = await res.text();
      console.warn(`  ⚠  VideoSDK ${res.status}: ${body}`);
      return null;
    }
    const data = await res.json();
    return data.roomId || null;
  } catch (err) {
    console.warn(`  ⚠  VideoSDK error: ${err.message}`);
    return null;
  }
}

/** Pausa para no superar el rate-limit de VideoSDK */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Función principal ─────────────────────────────────────────────────────────
async function main() {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("  SEED – Citas Médicas");
  if (DRY_RUN) console.log("  *** MODO DRY-RUN: no se escribirá nada en la BD ***");
  console.log("═══════════════════════════════════════════════════════════\n");

  // Conectar a MongoDB
  await mongoose.connect(MONGO_URI, { dbName: "system_ips_db" });
  console.log(`✔ Conectado a MongoDB: ${MONGO_URI}\n`);

  // Cargar doctores y pacientes
  const doctors  = await User.find({ role: "Doctor",  isActive: true }).lean();
  const patients = await User.find({ role: "Patient", isActive: true }).lean();

  if (doctors.length === 0)  { console.error("✗ No hay doctores activos en la BD. Ejecuta seed-users.js primero."); process.exit(1); }
  if (patients.length === 0) { console.error("✗ No hay pacientes activos en la BD. Crea al menos un paciente."); process.exit(1); }

  console.log(`▶ Doctores encontrados : ${doctors.length}`);
  console.log(`▶ Pacientes encontrados: ${patients.length}\n`);

  // Opcionalmente borrar citas seed previas (marcadas con notes SEED_MARKER)
  if (CLEAR_PREV && !DRY_RUN) {
    const del = await Appointment.deleteMany({ notes: /\[SEED\]/ });
    console.log(`🗑  Borradas ${del.deletedCount} citas seed previas.\n`);
  }

  // ── Diseño de las 42 citas ────────────────────────────────────────────────
  // Fecha límite: de hace 6 meses hasta hoy
  const today    = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  // Rangos de fecha por status (para que queden distribuidas naturalmente)
  // Finished/Rejected: en el pasado
  // Accepted: pasado reciente o futuro cercano
  // Pending: futuro
  const ranges = {
    Finished: [sixMonthsAgo,   new Date(today.getFullYear(), today.getMonth(), today.getDate() - 3)],
    Rejected: [sixMonthsAgo,   new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7)],
    Accepted: [new Date(today.getFullYear(), today.getMonth() - 1, 1), new Date(today.getFullYear(), today.getMonth() + 1, 15)],
    Pending:  [new Date(today.getFullYear(), today.getMonth(),     today.getDate() + 1), new Date(today.getFullYear(), today.getMonth() + 2, 28)],
  };

  const PLAN = [
    ...Array(15).fill("Finished"),
    ...Array(12).fill("Accepted"),
    ...Array(10).fill("Pending"),
    ...Array(5).fill("Rejected"),
  ];

  // Mezcla determinista pero variada
  let dIdx = 0; // índice doctor
  let pIdx = 0; // índice paciente
  const pick = (arr, i) => arr[i % arr.length];
  const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  let created = 0, skipped = 0;
  const summary = { Finished: 0, Accepted: 0, Pending: 0, Rejected: 0 };

  for (let i = 0; i < PLAN.length; i++) {
    const status  = PLAN[i];
    const doctor  = pick(doctors,  dIdx++);
    const patient = pick(patients, pIdx++);

    const [rStart, rEnd] = ranges[status];
    const aptDate = randomDate(rStart, rEnd);

    // Determinar departamento: usar especialidad del doctor si es válida
    let dept = rand(DEPARTMENTS);
    if (doctor.specialty && DEPARTMENTS.includes(doctor.specialty)) {
      dept = doctor.specialty;
    }

    const motivo = pick(MOTIVOS,             i);
    const obsText = pick(OBSERVACIONES_MEDICAS, i);
    const note    = pick(NOTES_LIST,          i);

    // Construir objeto de cita
    const aptData = {
      firstName:        patient.firstName,
      lastName:         patient.lastName,
      email:            patient.email,
      phone:            patient.phone,
      identificacion:   patient.identificacion,
      dob:              patient.dob,
      gender:           patient.gender === "Other" ? "Others" : patient.gender,
      appointment_date: fmtDate(aptDate),
      department:       dept,
      doctor: {
        firstName: doctor.firstName,
        lastName:  doctor.lastName,
      },
      doctorId:  doctor._id,
      patientId: patient._id,
      status,
      hasVisited: status === "Finished",
      address:   patient.address || "",
      notes:     `[SEED] ${note}`.trim(),
      meetingUrl: "",
      meetingId:  "",
      observations: [],
    };

    // Para citas Finished: crear sala VideoSDK + agregar observación
    if (status === "Finished") {
      if (!DRY_RUN) {
        console.log(`  🎥 Creando sala VideoSDK para cita ${i + 1}/${PLAN.length}...`);
        const roomId = await createVideoSDKRoom();
        await sleep(400); // ~2.5 req/s para no saturar la API
        if (roomId) {
          aptData.meetingId  = roomId;
          aptData.meetingUrl = `http://localhost:3000/?meeting=${roomId}`;
          console.log(`     ✔ Sala: ${roomId}`);
        } else {
          console.log(`     ✗ Sin sala – se guardará sin meetingId`);
        }
      } else {
        aptData.meetingId  = `dry-run-room-${i}`;
        aptData.meetingUrl = `http://localhost:3000/?meeting=dry-run-room-${i}`;
      }

      // Observación médica del doctor
      aptData.observations = [
        {
          doctor:         doctor._id,
          motivoConsulta: motivo,
          observaciones:  obsText,
          createdAt:      aptDate,
        },
      ];
    }

    if (DRY_RUN) {
      console.log(`  [DRY] ${status.padEnd(8)} | ${fmtDate(aptDate)} | Dr. ${doctor.firstName} ${doctor.lastName} → Pac. ${patient.firstName} ${patient.lastName} | ${dept}`);
      summary[status]++;
      continue;
    }

    try {
      await Appointment.create(aptData);
      summary[status]++;
      created++;
      console.log(`  ✔ [${created}] ${status.padEnd(8)} | ${fmtDate(aptDate)} | Dr. ${doctor.firstName} ${doctor.lastName} → ${patient.firstName} ${patient.lastName}`);
    } catch (err) {
      console.error(`  ✗ Error creando cita ${i + 1}: ${err.message}`);
      skipped++;
    }
  }

  // ── Resumen final ─────────────────────────────────────────────────────────
  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("  RESUMEN");
  console.log("═══════════════════════════════════════════════════════════");
  console.log(`  Finished  : ${summary.Finished}`);
  console.log(`  Accepted  : ${summary.Accepted}`);
  console.log(`  Pending   : ${summary.Pending}`);
  console.log(`  Rejected  : ${summary.Rejected}`);
  console.log(`  ─────────────────────────────────`);
  console.log(`  Total     : ${PLAN.length}`);
  if (!DRY_RUN) {
    console.log(`  Insertadas: ${created}`);
    console.log(`  Errores   : ${skipped}`);
  }
  console.log("═══════════════════════════════════════════════════════════\n");
  console.log("✔ Listo. Ahora puedes ejecutar: npm run report:validation\n");

  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error("Error fatal:", err);
  process.exit(1);
});
