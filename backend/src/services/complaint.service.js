import { generateComplaintId } from "../utils/complaintIdGenerator.js";
import * as Complaint from "../models/complaint.model.js";
import * as File from "../models/file.model.js";
import * as History from "../models/status.history.model.js";

export const submitComplaint = async (data, files) => {
  const complaintId = generateComplaintId();

  const hasContactInfo = data.name || data.email || data.phone;
  const isAnonymous =
    data.isAnonymous === true ||
      data.isAnonymous === "true" ||
      data.isAnonymous === 1 ||
      data.isAnonymous === "1" ||
      !hasContactInfo
      ? 1
      : 0;

  await Complaint.createComplaint({
    complaintId,
    description: data.description,
    category: data.category,
    isAnonymous,
    incidentDate: data.incidentDate || null,
    incidentLocation: data.incidentLocation || data.location || null,
    platform: data.platform || null,
    accusedInfo: data.accusedInfo || null,
    name: data.name || null,
    email: data.email || null,
    phone: data.phone || null
  });

  await History.addHistory(
    complaintId,
    "submitted",
    "Complaint submitted"
  );

  if (files && files.length > 0) {
    for (const file of files) {
      await File.saveFile(file, complaintId);
    }
  }

  return complaintId;
};

export const trackComplaint = async (complaintId) => {
  const complaint = await Complaint.findByComplaintId(complaintId);

  if (!complaint) {
    throw new Error("Complaint not found");
  }

  const files = await File.getFiles(complaintId);
  const history = await History.getHistory(complaintId);

  return { complaint, files, history };
};
