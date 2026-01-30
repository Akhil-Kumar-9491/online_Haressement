import pool from "../config/db.js";

export const addHistory = async (complaintId, status, note) => {
  try {
    await pool.query(
      "INSERT INTO status_history (complaint_id, status, notes) VALUES (?,?,?)",
      [complaintId, status, note]
    );
  } catch (err) {
    // If table doesn't exist, log but don't fail
    console.error('Error adding history:', err.message);
  }
};

export const getHistory = async (complaintId) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM status_history WHERE complaint_id=?",
      [complaintId]
    );
    return rows;
  } catch (err) {
    // If table doesn't exist, return empty array
    console.error('Error getting history:', err.message);
    return [];
  }
};
