import { User } from "../models/userSchema.js";
import { dbConnection } from "../database/dbConnection.js";
import dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: "./config/config.env" });

// Initialize database connection
await dbConnection();

// Create default admin user
async function createDefaultAdmin() {
    try {
        // Check if admin already exists
        const existingAdmin = await User.findOne({ role: "Admin" });
        if (existingAdmin) {
            console.log("Admin user already exists:", existingAdmin.email);
            process.exit(0);
        }

        // Create default admin
        const defaultAdmin = {
            firstName: "Admin",
            secondName: "",
            lastName: "Sistema",
            secondLastName: "",
            email: "admin@clinicasaludflorida.com",
            documentType: "CC",
            phone: "3001234567",
            password: "admin123",
            gender: "Male",
            identificacion: "1234567890",
            dob: new Date("1990-01-01"),
            regimen: "Contributivo",
            eps: "PARTICULAR",
            address: "Direccion Admin",
            city: "Cali",
            department: "Valle del Cauca",
            role: "Admin",
            isActive: true
        };

        const admin = await User.create(defaultAdmin);
        console.log("Default admin created successfully:");
        console.log("Email:", admin.email);
        console.log("Password: admin123");
        console.log("Role:", admin.role);
        
        process.exit(0);
    } catch (error) {
        console.error("Error creating default admin:", error);
        process.exit(1);
    }
}

createDefaultAdmin();