import pool from "../config/db.js";

export const saveFile = async (file, complaintId) => {
  try {
    await pool.query(
      "INSERT INTO complaint_files (complaint_id, file_name, file_path, file_type) VALUES (?,?,?,?)",
      [complaintId, file.originalname, file.path, file.mimetype]
    );
  } catch (err) {
    // If table doesn't exist, log but don't fail
    console.error('Error saving file:', err.message);
  }
};

export const getFiles = async (complaintId) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM complaint_files WHERE complaint_id=?",
      [complaintId]
    );
    return rows;
  } catch (err) {
    // If table doesn't exist, return empty array
    console.error('Error getting files:', err.message);
    return [];
  }
};
