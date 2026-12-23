
const API_BASE_URL = "http://localhost:5000/api";

// ==============================
// AUTHENTICATION HELPERS
// ==============================

export const getToken = () => {
  return localStorage.getItem("nexora_token");
};

export const getCurrentUser = () => {
  const user = localStorage.getItem("nexora_user");

  try {
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

export const setAuthData = (data) => {
  if (data?.token) {
    localStorage.setItem("nexora_token", data.token);
  }

  if (data?.user) {
    localStorage.setItem("nexora_user", JSON.stringify(data.user));
  }
};

export const clearAuthData = () => {
  localStorage.removeItem("nexora_token");
  localStorage.removeItem("nexora_user");
};

// ==============================
// COMMON API REQUEST
// ==============================

export const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  let data;

  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
};

// ==============================
// AUTH APIs
// ==============================

export const loginUser = (loginData) =>
  apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(loginData)
  });

export const registerUser = (registerData) =>
  apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(registerData)
  });

// ==============================
// EMPLOYEE APIs
// ==============================

export const createEmployee = (employeeData) =>
  apiRequest("/employees", {
    method: "POST",
    body: JSON.stringify(employeeData)
  });

export const getEmployees = () =>
  apiRequest("/employees");

export const getEmployeeById = (id) =>
  apiRequest(`/employees/${id}`);

export const updateEmployee = (id, employeeData) =>
  apiRequest(`/employees/${id}`, {
    method: "PUT",
    body: JSON.stringify(employeeData)
  });

export const deleteEmployee = (id) =>
  apiRequest(`/employees/${id}`, {
    method: "DELETE"
  });

// ==============================
// DEPARTMENT APIs
// ==============================

export const createDepartment = (departmentData) =>
  apiRequest("/departments", {
    method: "POST",
    body: JSON.stringify(departmentData)
  });

export const getDepartments = () =>
  apiRequest("/departments");

export const getDepartmentById = (id) =>
  apiRequest(`/departments/${id}`);

export const updateDepartment = (id, departmentData) =>
  apiRequest(`/departments/${id}`, {
    method: "PUT",
    body: JSON.stringify(departmentData)
  });

export const deleteDepartment = (id) =>
  apiRequest(`/departments/${id}`, {
    method: "DELETE"
  });

// ==============================
// SHIFT APIs
// ==============================

export const createShift = (shiftData) =>
  apiRequest("/shifts", {
    method: "POST",
    body: JSON.stringify(shiftData)
  });

export const getShifts = () =>
  apiRequest("/shifts");

export const getShiftById = (id) =>
  apiRequest(`/shifts/${id}`);

export const updateShift = (id, shiftData) =>
  apiRequest(`/shifts/${id}`, {
    method: "PUT",
    body: JSON.stringify(shiftData)
  });

export const deleteShift = (id) =>
  apiRequest(`/shifts/${id}`, {
    method: "DELETE"
  });

// ==============================
// ATTENDANCE APIs
// ==============================

// Admin: Get all attendance
export const getAllAttendance = () =>
  apiRequest("/attendance");

// Employee: Get own attendance
export const getMyAttendance = () =>
  apiRequest("/attendance/my");

// Admin: Get specific employee attendance
export const getEmployeeAttendance = (employeeId) =>
  apiRequest(`/attendance/employee/${employeeId}`);

// ==============================
// WINDOWS HELLO APIs
// ==============================

// Get registered Windows Hello credential status
export const getWebAuthnStatus = () =>
  apiRequest("/webauthn/status");

// Request Windows Hello registration options
export const getWebAuthnRegistrationOptions = () =>
  apiRequest("/webauthn/register/options", {
    method: "POST"
  });

// Verify and save Windows Hello registration
export const verifyWebAuthnRegistration = (
  response,
  deviceName = "Windows Hello"
) =>
  apiRequest("/webauthn/register/verify", {
    method: "POST",
    body: JSON.stringify({
      response,
      deviceName
    })
  });

// Request authentication options for Check In or Check Out
export const getAttendanceAuthenticationOptions = (action) =>
  apiRequest("/webauthn/attendance/options", {
    method: "POST",
    body: JSON.stringify({ action })
  });

// Verify Windows Hello and record attendance
export const verifyAttendanceAction = (response, action) =>
  apiRequest("/webauthn/attendance/verify", {
    method: "POST",
    body: JSON.stringify({
      response,
      action
    })
  });

// ==============================
// LEAVE APIs
// ==============================

export const applyLeave = (leaveData) =>
  apiRequest("/leaves", {
    method: "POST",
    body: JSON.stringify(leaveData)
  });

export const getMyLeaves = () =>
  apiRequest("/leaves/my");

export const getAllLeaves = () =>
  apiRequest("/leaves");

export const updateLeaveStatus = (id, status, reviewComment = "") =>
  apiRequest(`/leaves/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({
      status,
      reviewComment
    })
  });

// ==============================
// PAYROLL APIs
// ==============================

export const createPayroll = (payrollData) =>
  apiRequest("/payroll", {
    method: "POST",
    body: JSON.stringify(payrollData)
  });

export const getAllPayroll = () =>
  apiRequest("/payroll");

export const getMyPayroll = () =>
  apiRequest("/payroll/my");

export const getEmployeePayroll = (employeeId) =>
  apiRequest(`/payroll/employee/${employeeId}`);

export const updatePaymentStatus = (
  id,
  paymentStatus,
  paymentDate = null
) =>
  apiRequest(`/payroll/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({
      paymentStatus,
      ...(paymentDate ? { paymentDate } : {})
    })
  });

// ==============================
// PERFORMANCE APIs
// ==============================

export const getMyPerformance = () =>
  apiRequest("/performance/my");

export const getAllPerformance = () =>
  apiRequest("/performance");

export const getEmployeePerformance = (employeeId) =>
  apiRequest(`/performance/employee/${employeeId}`);

export const createPerformance = (performanceData) =>
  apiRequest("/performance", {
    method: "POST",
    body: JSON.stringify(performanceData)
  });

export const updatePerformance = (id, performanceData) =>
  apiRequest(`/performance/${id}`, {
    method: "PUT",
    body: JSON.stringify(performanceData)
  });

export const deletePerformance = (id) =>
  apiRequest(`/performance/${id}`, {
    method: "DELETE"
  });

// ==============================
// ADMIN SETTINGS APIs
// ==============================

export const getSettings = () =>
  apiRequest("/settings");

export const updateCompanySettings = (companyData) =>
  apiRequest("/settings/company", {
    method: "PUT",
    body: JSON.stringify(companyData)
  });

export const updateAdminProfile = (profileData) =>
  apiRequest("/settings/profile", {
    method: "PUT",
    body: JSON.stringify(profileData)
  });

export const updateNotificationSettings = (notificationData) =>
  apiRequest("/settings/notifications", {
    method: "PUT",
    body: JSON.stringify(notificationData)
  });

export const updatePreferences = (preferencesData) =>
  apiRequest("/settings/preferences", {
    method: "PUT",
    body: JSON.stringify(preferencesData)
  });

export const changeAdminPassword = (passwordData) =>
  apiRequest("/settings/password", {
    method: "PUT",
    body: JSON.stringify(passwordData)
  });

// ==============================
// EMPLOYEE SETTINGS APIs
// ==============================

export const getEmployeeSettings = () =>
  apiRequest("/employee-settings");

export const updateEmployeeSettingsProfile = (profileData) =>
  apiRequest("/employee-settings/profile", {
    method: "PUT",
    body: JSON.stringify(profileData)
  });

export const updateEmployeeSettingsPreferences = (preferencesData) =>
  apiRequest("/employee-settings/preferences", {
    method: "PUT",
    body: JSON.stringify(preferencesData)
  });

export const updateEmployeeSettingsNotifications = (notificationData) =>
  apiRequest("/employee-settings/notifications", {
    method: "PUT",
    body: JSON.stringify(notificationData)
  });

export const changeEmployeePassword = (passwordData) =>
  apiRequest("/employee-settings/password", {
    method: "PUT",
    body: JSON.stringify(passwordData)
  });
