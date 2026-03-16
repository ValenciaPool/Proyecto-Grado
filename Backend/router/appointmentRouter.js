import express from "express"
import { deleteAppointment, getAllAppointments, postAppointment, updateAppointmentStatus, getMyAppointments, getDoctorAppointments, searchAppointmentsByCedula, addAppointmentObservations, completeAppointment, getDoctorAvailability } from "../controller/appointmentController.js";
import { verifyToken, authorize } from "../middlewares/rbac.js";

const router = express.Router();


router.post("/post", verifyToken, authorize('appointments:create'), postAppointment)
router.get("/my", verifyToken, authorize('appointments:read'), getMyAppointments)
router.get("/getall", verifyToken, authorize('appointments:read'), getAllAppointments)
router.get("/doctor/my", verifyToken, authorize('appointments:read'), getDoctorAppointments)
router.get("/doctor/availability", verifyToken, authorize('appointments:read'), getDoctorAvailability)
// allow both admins and doctors to search appointments by patient identificacion
// allow both admins and doctors to search appointments by patient identificacion
router.get("/search", verifyToken, authorize('appointments:read'), searchAppointmentsByCedula)
router.put("/update/:id", verifyToken, authorize('appointments:update'), updateAppointmentStatus)
router.put("/doctor/update/:id", verifyToken, authorize('appointments:update'), updateAppointmentStatus)
router.put("/doctor/observations/:id", verifyToken, authorize('appointments:observations'), addAppointmentObservations)
router.put("/complete/:id", verifyToken, authorize('appointments:complete'), completeAppointment)
router.delete("/delete/:id", verifyToken, authorize('appointments:delete'), deleteAppointment)

export default router;
