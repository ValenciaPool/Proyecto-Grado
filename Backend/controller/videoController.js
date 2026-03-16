import fetch from "node-fetch";
import crypto from "crypto";
import ErrorHandler from "../middlewares/errorMiddleware.js";
import { Appointment } from "../models/appointmentSchema.js";

// Create a meeting (room) using VideoSDK API if server token available.
export const createRoomForAppointment = async (appointmentId) => {
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) throw new Error("Appointment not found");

  // if a meeting already exists, return existing meetingId
  if (appointment.meetingId) return appointment.meetingId;

  const token = process.env.VIDEOSDK_TOKEN;
  let roomId = null;

  try {
    if (token) {
      const res = await fetch("https://api.videosdk.live/v2/rooms", {
        method: "POST",
        headers: { Authorization: token, "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (data.roomId) {
        roomId = data.roomId;
      }
    }
  } catch (err) {
    console.error("Error creating room on VideoSDK:", err.message || err);
  }

  if (!roomId) {
    roomId = crypto.randomBytes(12).toString("hex");
  }

  appointment.meetingId = roomId;
  // Public meeting URL uses the meeting id so frontends that expect ?meeting= will work
  appointment.meetingUrl = `http://localhost:3000/?meeting=${roomId}`;
  await appointment.save();

  return roomId;
};

export const getToken = async (req, res, next) => {
  const token = process.env.VIDEOSDK_TOKEN;
  if (!token) {
    return next(new ErrorHandler("Server does not have VIDEOSDK_TOKEN configured", 500));
  }
  res.status(200).json({ success: true, token });
};

export const createMeetingRoute = async (req, res, next) => {
  try {
    const { appointmentId } = req.body;
    if (!appointmentId) return next(new ErrorHandler("appointmentId is required", 400));
    const meetingId = await createRoomForAppointment(appointmentId);
    const ap = await Appointment.findById(appointmentId);
    res.status(200).json({ success: true, meetingId, meetingUrl: ap.meetingUrl, meetingToken: ap.meetingToken });
  } catch (err) {
    next(new ErrorHandler(err.message || "Error creating meeting", 500));
  }
};

export const resolveMeetingToken = async (req, res, next) => {
  try {
    const { t } = req.query;
    if (!t) return next(new ErrorHandler("token (t) is required", 400));
    const ap = await Appointment.findOne({ meetingToken: t });
    if (!ap) return next(new ErrorHandler("Meeting token not found", 404));
    res.status(200).json({ success: true, meetingId: ap.meetingId });
  } catch (err) {
    next(new ErrorHandler(err.message || "Error resolving meeting token", 500));
  }
};
