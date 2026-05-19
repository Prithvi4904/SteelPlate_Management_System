export const API_BASE_URL = "http://localhost:4000";
const API_URL = `${API_BASE_URL}/api`;
let authToken = "";

export function setAuthToken(token) {
  authToken = token || "";
}

export function getAuthToken() {
  return authToken;
}

async function request(path, options = {}) {
  const headers = {
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    ...(options.headers || {})
  };

  // 1. If we are explicitly sending a File (FormData), the browser MUST handle the Content-Type
  if (options.body instanceof FormData) {
    delete headers["Content-Type"];
  } 
  // 2. For all other POST/PUT requests (Login, Register, etc.), ensure it is application/json
  else if (!headers["Content-Type"] && options.method && options.method !== "GET") {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  // Handle Session Expiration (401 Unauthorized)
  if (response.status === 401) {
    localStorage.removeItem("tata-canteen-session"); // Using the key from storage.js
    window.location.href = "/"; // Force redirect to splash/login
    return;
  }

  const data = await response.json();

  if (!response.ok) {
    const errorMsg = data.details || data.error || data.message || "Request failed.";
    throw new Error(errorMsg);
  }

  return data;
}

export const api = {
  getDashboard: () => request("/dashboard"),
  registerEmployee: (payload) => request("/auth/employee/register", { method: "POST", body: JSON.stringify(payload) }),
  registerVisitor: (payload) => request("/auth/visitor/register", { method: "POST", body: JSON.stringify(payload) }),
  loginStaff: (payload) => request("/auth/staff/login", { method: "POST", body: JSON.stringify(payload) }),
  getCurrentUser: () => request("/auth/me"),
  getSettings: () => request("/settings"),
  placeOrder: (payload) => request("/orders", { method: "POST", body: JSON.stringify(payload) }),
  placeSpecialOrder: (payload) => request("/orders/special", { method: "POST", body: JSON.stringify(payload) }),
  getSpecialOrders: () => request("/orders/special"),
  placeMonthlyOrder: (payload) => request("/orders/monthly", { method: "POST", body: JSON.stringify(payload) }),
  placeBulkOrder: (payload) => request("/orders/bulk", { method: "POST", body: JSON.stringify(payload) }),
  getEmployeeSummary: (requesterId) => request(`/employee/${requesterId}/summary`),
  getEmployeePayments: (requesterId) => request(`/employee/${requesterId}/payments`),
  settleEmployeePayments: (requesterId, payload) => request(`/employee/${requesterId}/payments/settle`, { method: "POST", body: JSON.stringify(payload) }),
  getHrSummary: (month) => request(`/hr/summary${month ? `?month=${month}` : ""}`),
  generateReport: (fromDate, toDate) => {
    const params = new URLSearchParams();
    if (fromDate) params.append("fromDate", fromDate);
    if (toDate) params.append("toDate", toDate);
    return request(`/hr/reports?${params.toString()}`);
  },
  updateWeeklyMenu: (payload) => request("/staff/menu", { method: "PUT", body: JSON.stringify(payload) }),
  updateMealConfig: (payload) => request("/staff/meal-config", { method: "PUT", body: JSON.stringify(payload) }),
  updateRolePricing: (payload) => request("/staff/role-pricing", { method: "PUT", body: JSON.stringify(payload) }),
  exportHrReport: async (fromDate, toDate) => {
    const params = new URLSearchParams();
    if (fromDate) params.append("fromDate", fromDate);
    if (toDate) params.append("toDate", toDate);
    
    const url = `${API_URL}/hr/export?${params.toString()}`;
    const response = await fetch(url, {
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {}
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || "Export failed.");
    }

    return response.text();
  },
  getStaffOrders: () => request("/staff/orders"),
  verifyToken: (payload) => request("/staff/verify-token", { method: "POST", body: JSON.stringify(payload) }),
  getReviews: () => request("/reviews"),
  addReview: (payload) => request("/reviews", { method: "POST", body: JSON.stringify(payload) }),
  respondToReview: (id, payload) => request(`/reviews/${id}/respond`, { method: "POST", body: JSON.stringify(payload) }),
  updateOrderQuantity: (id, quantity) => request(`/orders/${id}/quantity`, { method: "PATCH", body: JSON.stringify({ quantity }) }),
  cancelOrder: (payload) => request("/orders/cancel", { method: "POST", body: JSON.stringify(payload) }),
  uploadOfflineOrders: (formData) => {
    // When using FormData, fetch automatically sets the correct Content-Type with boundary
    // So we need to override the default JSON content-type
    return request("/hr/upload-offline", { 
      method: "POST", 
      body: formData,
      headers: { "Content-Type": undefined } 
    });
  },
  getUsers: () => request("/hr/users"),
  addUser: (payload) => request("/hr/users", { method: "POST", body: JSON.stringify(payload) }),
  removeUser: (id) => request(`/hr/users/${id}`, { method: "DELETE" }),
  downloadExcelTemplate: async () => {
    const response = await fetch(`${API_URL}/hr/download-template`, {
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {}
    });
    if (!response.ok) throw new Error("Template download failed.");
    return response.blob();
  },
  getPendingPaymentsSummary: (month) => request(`/hr/payments/pending?month=${month}`),
  bulkSettlePayments: (payload) => request("/hr/payments/settle-bulk", { method: "POST", body: JSON.stringify(payload) })
};
