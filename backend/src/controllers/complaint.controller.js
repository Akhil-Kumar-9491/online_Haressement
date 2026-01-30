import * as service from "../services/complaint.service.js";
import * as Complaint from "../models/complaint.model.js";
import { success, failure } from "../utils/response.helper.js";

export const submitComplaint = async (req, res) => {
  try {
    const complaintId = await service.submitComplaint(req.body, req.files);
    success(res, { complaintId }, "Complaint submitted");
  } catch (err) {
    console.error('Submit complaint error:', err);
    failure(res, err.message);
  }
};

export const trackComplaint = async (req, res) => {
  try {
    const data = await service.trackComplaint(req.params.complaintId);
    success(res, data);
  } catch (err) {
    console.error('Track complaint error:', err);
    failure(res, err.message);
  }
};

export const getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.getAllComplaints();
    success(res, complaints);
  } catch (err) {
    console.error('Get all complaints error:', err);
    failure(res, err.message);
  }
};

export const updateComplaintStatus = async (req, res) => {
  try {
    const { complaintId } = req.params;
    const { status } = req.body;

    if (!status) {
      return failure(res, "Status is required");
    }

    await Complaint.updateStatus(complaintId, status);
    success(res, null, "Status updated successfully");
  } catch (err) {
    console.error('Update status error:', err);
    failure(res, err.message);
  }
};

export const deleteComplaint = async (req, res) => {
  try {
    const { complaintId } = req.params;
    await Complaint.deleteComplaint(complaintId);
    success(res, null, "Complaint deleted successfully");
  } catch (err) {
    console.error('Delete complaint error:', err);
    failure(res, err.message);
  }
};
