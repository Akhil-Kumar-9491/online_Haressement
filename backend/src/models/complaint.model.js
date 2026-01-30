import pool from "../config/db.js";

// Get existing table columns to determine which INSERT strategy to use
let tableColumns = null;

const getTableColumns = async () => {
  if (tableColumns) return tableColumns;

  try {
    const [rows] = await pool.query(
      "SHOW COLUMNS FROM complaints"
    );
    tableColumns = rows.map(row => row.Field.toLowerCase());
    return tableColumns;
  } catch (err) {
    console.error('Error fetching table columns:', err);
    return ['complaint_id', 'description', 'category', 'status']; // fallback
  }
};

export const createComplaint = async (data) => {
  const columns = await getTableColumns();

  // Check what columns exist and build dynamic query
  const hasIsAnonymous = columns.includes('is_anonymous');
  const hasExtendedFields = columns.includes('incident_date');

  if (hasExtendedFields) {
    // Full table structure with all columns
    await pool.query(
      `INSERT INTO complaints (
        complaint_id, 
        description, 
        category, 
        ${hasIsAnonymous ? 'is_anonymous,' : ''} 
        status,
        incident_date,
        incident_location,
        platform,
        accused_info,
        complainant_name,
        complainant_email,
        complainant_phone
      ) VALUES (?,?,?,${hasIsAnonymous ? '?,' : ''}?,?,?,?,?,?,?,?)`,
      hasIsAnonymous ? [
        data.complaintId,
        data.description,
        data.category,
        data.isAnonymous ? 1 : 0,
        "submitted",
        data.incidentDate || null,
        data.incidentLocation || null,
        data.platform || null,
        data.accusedInfo || null,
        data.name || null,
        data.email || null,
        data.phone || null
      ] : [
        data.complaintId,
        data.description,
        data.category,
        "submitted",
        data.incidentDate || null,
        data.incidentLocation || null,
        data.platform || null,
        data.accusedInfo || null,
        data.name || null,
        data.email || null,
        data.phone || null
      ]
    );
  } else if (hasIsAnonymous) {
    // Basic table with is_anonymous
    await pool.query(
      "INSERT INTO complaints (complaint_id, description, category, is_anonymous, status) VALUES (?,?,?,?,?)",
      [data.complaintId, data.description, data.category, data.isAnonymous ? 1 : 0, "submitted"]
    );
  } else {
    // Minimal table - just basic fields
    await pool.query(
      "INSERT INTO complaints (complaint_id, description, category, status) VALUES (?,?,?,?)",
      [data.complaintId, data.description, data.category, "submitted"]
    );
  }
};

export const findByComplaintId = async (complaintId) => {
  const [rows] = await pool.query(
    "SELECT * FROM complaints WHERE complaint_id=?",
    [complaintId]
  );
  return rows[0];
};

export const getAllComplaints = async () => {
  const [rows] = await pool.query("SELECT * FROM complaints ORDER BY created_at DESC");
  return rows;
};

export const updateStatus = async (complaintId, status) => {
  await pool.query(
    "UPDATE complaints SET status=? WHERE complaint_id=?",
    [status, complaintId]
  );
};

export const deleteComplaint = async (complaintId) => {
  await pool.query(
    "DELETE FROM complaints WHERE complaint_id=?",
    [complaintId]
  );
};
