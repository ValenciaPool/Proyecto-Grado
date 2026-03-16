import express from "express"
import { getAllMessages, sendMessage, deleteMessage } from "../controller/messageController.js";
import { verifyToken, authorize } from "../middlewares/rbac.js";

const router = express.Router();

// Sending messages is public, but listing/deleting requires permissions
router.post("/send", sendMessage)
router.get("/getall", verifyToken, authorize('messages:read'), getAllMessages)
router.delete("/delete/:id", verifyToken, authorize('messages:delete'), deleteMessage)

export default router