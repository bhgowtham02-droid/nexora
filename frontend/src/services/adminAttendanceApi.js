
import { getToken } from "./api";

const API_BASE_URL = "http://localhost:5000/api";

// Admin: Create or update manual attendance
export const adminManualAttendance = async (attendanceData) => {
  try {
    const token = getToken();

    if (!token) {
      throw new Error("Please log in again. Authentication token not found.");
    }

    const response = await fetch(`${API_BASE_URL}/attendance/manual`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(attendanceData)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to save manual attendance."
      );
    }

    return data;
  } catch (error) {
    console.error("Manual attendance error:", error);
    throw error;
  }
};
