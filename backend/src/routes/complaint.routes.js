import express from "express";
import { upload } from "../middlewares/upload.middle.js";
import {
    submitComplaint,
    trackComplaint,
    getAllComplaints,
    updateComplaintStatus,
    deleteComplaint
} from "../controllers/complaint.controller.js";

const router = express.Router();

// Submit a new complaint
router.post("/", upload.array("files"), submitComplaint);

// Get all complaints (for admin dashboard)
router.get("/", getAllComplaints);

// Track a specific complaint (multiple route patterns for compatibility)
router.get("/search/:complaintId", trackComplaint);
router.get("/:complaintId", trackComplaint);

// Update complaint status
router.patch("/:complaintId/status", updateComplaintStatus);

// Delete complaint
router.delete("/:complaintId", deleteComplaint);

export default router;
