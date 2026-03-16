import dotenv from "dotenv";
import mongoose from "mongoose";
import { User } from "../models/userSchema.js";
import { dbConnection } from "../database/dbConnection.js";

dotenv.config({ path: "./config/config.env" });

await dbConnection();

const DEFAULTS = {
  documentType: "CC",
  regimen: "Contributivo",
  eps: "PARTICULAR",
  address: "Calle 1 # 1-1",
  city: "Cali",
  department: "Valle del Cauca",
  isActive: true,
};

const usersToSeed = [
  {
    firstName: "Jean",
    secondName: "",
    lastName: "Admin",
    secondLastName: "",
    email: "jean.admin@clinicasaludflorida.com",
    phone: "3000000001",
    identificacion: "1000000001",
    dob: new Date("1990-01-10"),
    gender: "Male",
    password: "Jean1234",
    role: "Admin",
  },

  // Doctors: distributed across all specialties
  {
    firstName: "Jean",
    secondName: "",
    lastName: "Pool",
    secondLastName: "",
    email: "jean.pool.doctor@clinicasaludflorida.com",
    phone: "3000000002",
    identificacion: "1000000002",
    dob: new Date("1988-02-11"),
    gender: "Male",
    password: "Doctor1234",
    role: "Doctor",
    specialty: "Medicina General",
    doctrDptmnt: "Medicina General",
  },
  {
    firstName: "Juan",
    secondName: "",
    lastName: "Doctor",
    secondLastName: "",
    email: "juan.doctor@clinicasaludflorida.com",
    phone: "3000000003",
    identificacion: "1000000003",
    dob: new Date("1987-03-12"),
    gender: "Male",
    password: "Doctor1234",
    role: "Doctor",
    specialty: "Psicologia",
    doctrDptmnt: "Psicologia",
  },
  {
    firstName: "Felipe",
    secondName: "",
    lastName: "Doctor",
    secondLastName: "",
    email: "felipe.doctor@clinicasaludflorida.com",
    phone: "3000000004",
    identificacion: "1000000004",
    dob: new Date("1986-04-13"),
    gender: "Male",
    password: "Doctor1234",
    role: "Doctor",
    specialty: "Nutricion",
    doctrDptmnt: "Nutricion",
  },
  {
    firstName: "Xiomara",
    secondName: "",
    lastName: "Doctor",
    secondLastName: "",
    email: "xiomara.doctor@clinicasaludflorida.com",
    phone: "3000000005",
    identificacion: "1000000005",
    dob: new Date("1989-05-14"),
    gender: "Female",
    password: "Doctor1234",
    role: "Doctor",
    specialty: "Medicina General",
    doctrDptmnt: "Medicina General",
  },
  {
    firstName: "Francisco",
    secondName: "",
    lastName: "Doctor",
    secondLastName: "",
    email: "francisco.doctor@clinicasaludflorida.com",
    phone: "3000000006",
    identificacion: "1000000006",
    dob: new Date("1985-06-15"),
    gender: "Male",
    password: "Doctor1234",
    role: "Doctor",
    specialty: "Psicologia",
    doctrDptmnt: "Psicologia",
  },
  {
    firstName: "Brandon",
    secondName: "",
    lastName: "Doctor",
    secondLastName: "",
    email: "brandon.doctor@clinicasaludflorida.com",
    phone: "3000000007",
    identificacion: "1000000007",
    dob: new Date("1991-07-16"),
    gender: "Male",
    password: "Doctor1234",
    role: "Doctor",
    specialty: "Nutricion",
    doctrDptmnt: "Nutricion",
  },
  {
    firstName: "Angie",
    secondName: "",
    lastName: "Doctor",
    secondLastName: "",
    email: "angie.doctor@clinicasaludflorida.com",
    phone: "3000000008",
    identificacion: "1000000008",
    dob: new Date("1992-08-17"),
    gender: "Female",
    password: "Doctor1234",
    role: "Doctor",
    specialty: "Medicina General",
    doctrDptmnt: "Medicina General",
  },

  // Patients
  {
    firstName: "Angie",
    secondName: "",
    lastName: "Sanchez",
    secondLastName: "",
    email: "angie.sanchez.patient@clinicasaludflorida.com",
    phone: "3000000009",
    identificacion: "1000000009",
    dob: new Date("1998-09-18"),
    gender: "Female",
    password: "Paciente1234",
    role: "Patient",
  },
  {
    firstName: "Brandon",
    secondName: "",
    lastName: "Juceth",
    secondLastName: "",
    email: "brandon.juceth.patient@clinicasaludflorida.com",
    phone: "3000000010",
    identificacion: "1000000010",
    dob: new Date("1997-10-19"),
    gender: "Male",
    password: "Paciente1234",
    role: "Patient",
  },
  {
    firstName: "Sara",
    secondName: "",
    lastName: "Vergara",
    secondLastName: "",
    email: "sara.vergara.patient@clinicasaludflorida.com",
    phone: "3000000011",
    identificacion: "1000000011",
    dob: new Date("1999-11-20"),
    gender: "Female",
    password: "Paciente1234",
    role: "Patient",
  },
];

async function seedUsers() {
  try {
    let created = 0;
    let skipped = 0;

    for (const userData of usersToSeed) {
      const exists = await User.findOne({ email: userData.email });
      if (exists) {
        skipped += 1;
        continue;
      }

      await User.create({ ...DEFAULTS, ...userData });
      created += 1;
    }

    const adminCount = await User.countDocuments({ role: "Admin" });
    const doctorCount = await User.countDocuments({ role: "Doctor" });
    const patientCount = await User.countDocuments({ role: "Patient" });

    console.log("Seed completed");
    console.log(`Created: ${created}`);
    console.log(`Skipped: ${skipped}`);
    console.log(`Admins: ${adminCount}`);
    console.log(`Doctors: ${doctorCount}`);
    console.log(`Patients: ${patientCount}`);
  } catch (error) {
    console.error("Error seeding users:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedUsers();
