
const API_BASE_URL = "http://localhost:5000/api";

// Get Admin authentication token
const getAdminToken = () => {
  return localStorage.getItem("nexora_token");
};

// Common API request function
const approvalRequest = async (endpoint, method = "GET") => {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Please login as Admin first.");
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to complete approval request."
    );
  }

  return data;
};

// Get all pending registrations
export const getPendingApprovals = async () => {
  return approvalRequest("/admin/pending-approvals");
};

// Approve employee registration
export const approveRegistration = async (userId) => {
  return approvalRequest(
    `/admin/approve/${userId}`,
    "PATCH"
  );
};

// Reject employee registration
export const rejectRegistration = async (userId) => {
  return approvalRequest(
    `/admin/reject/${userId}`,
    "PATCH"
  );
};
