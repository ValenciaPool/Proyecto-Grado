import express from "express"
import {
	addNewAdmin,
	addNewDoctor,
	getAllDoctors,
	getUserDetails,
	login,
	logoutAdmin,
	logoutPatient,
	logoutDoctor,
	patientRegister,
	getAllPatients,
	addNewPatient,
	getSingleDoctor,
	getSinglePatient,
	updateDoctor,
	deleteDoctor,
	updatePatient,
	deletePatient,
	adminChangeUserPassword,
	adminUpdateUserPermissions,
} from "../controller/userController.js";
import { verifyToken, authorize, requireRoles } from "../middlewares/rbac.js";
import { User } from "../models/userSchema.js";

const router = express.Router();

router.post("/patient/register", patientRegister)
router.post("/login", login)
router.post("/admin/addnew", verifyToken, authorize('users:create'), addNewAdmin)
router.get("/doctors", getAllDoctors)
// Example: prefer generic verifyToken + authorize where possible
router.get("/admin/me", verifyToken, authorize('users:read'), getUserDetails)
router.get("/doctor/me", verifyToken, requireRoles(['Doctor']), getUserDetails)
router.get("/patient/me", verifyToken, requireRoles(['Patient']), getUserDetails)
// Logout should only require authentication (no extra permission) so users can end their session
router.get("/doctor/logout", verifyToken, logoutDoctor)
router.get("/admin/logout", verifyToken, logoutAdmin)
// allow logout even if cookie is missing/invalid: route is public and controller clears cookie
router.get("/patient/logout", logoutPatient)
router.post("/doctor/addnew", verifyToken, authorize('doctors:create'), addNewDoctor)

// Admin management endpoints
// Change password for any user (admin only)
router.post('/admin/user/:id/password', verifyToken, requireRoles(['Admin']), adminChangeUserPassword)
// Update permissions: supports { permissions: [] } OR { add: [], remove: [] }
router.post('/admin/user/:id/permissions', verifyToken, requireRoles(['Admin']), adminUpdateUserPermissions)


// Doctors CRUD (admin)
router.get("/doctor/:id", verifyToken, authorize('doctors:read'), getSingleDoctor)
router.put("/doctor/:id", verifyToken, authorize('doctors:update'), updateDoctor)
router.delete("/doctor/:id", verifyToken, authorize('doctors:delete'), deleteDoctor)

// Patients CRUD (admin)
router.get("/patients", verifyToken, authorize('patients:read'), getAllPatients)
router.post("/patient/addnew", verifyToken, authorize('patients:create'), addNewPatient)
router.get("/patient/:id", verifyToken, authorize('patients:read'), getSinglePatient)
router.put("/patient/:id", verifyToken, authorize('patients:update'), updatePatient)
router.delete("/patient/:id", verifyToken, authorize('patients:delete'), deletePatient)

// Temporary endpoint to setup initial admin user
router.post("/setup-admin", async (req, res) => {
  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: "Admin" });
    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: "Admin user already exists"
      });
    }

    // Create admin user with all required fields matching schema exactly
    const adminUser = {
      firstName: "Admin",
      lastName: "System",
      email: "admin@ips.com",
      phone: "1234567890",
      documentType: "CC",
      identificacion: "1234567890",
      dob: new Date("1990-01-01"),
      gender: "Male",
      regimen: "Contributivo", 
      eps: "ADRES",
      address: "Calle Principal 123",
      city: "Bogotá",
      department: "Cundinamarca",
      password: "admin123",
      role: "Admin",
      isActive: true
    };

    console.log("Creating admin with data:", adminUser);
    const admin = await User.create(adminUser);
    
    res.status(201).json({
      success: true,
      message: "Admin user created successfully",
      data: {
        id: admin._id,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    console.error("Setup admin error:", error);
    res.status(500).json({
      success: false,
      message: "Error creating admin user",
      error: error.message,
      validationErrors: error.errors ? Object.keys(error.errors).map(key => ({ 
        field: key, 
        message: error.errors[key].message 
      })) : null
    });
  }
});

export default router;
