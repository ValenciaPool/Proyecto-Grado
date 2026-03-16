import express from "express";
import { getToken, createMeetingRoute, resolveMeetingToken } from "../controller/videoController.js";
import { verifyToken, authorize } from "../middlewares/rbac.js";

const router = express.Router();

// Public endpoint to get server token (secured to admin in case it's sensitive)
router.get("/get-token", verifyToken, authorize('videos:manage'), getToken);

// Create meeting for an appointment (patient/authenticated users can call)
router.post("/create", verifyToken, authorize('videos:create'), createMeetingRoute);

// Resolve public meeting identifier (e.g., ?t= or other) -> meetingId
router.get("/resolve", verifyToken, authorize('videos:access'), resolveMeetingToken);

export default router;
