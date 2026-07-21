/**
 * Central API Client Config
 * 
 * Sets up a global Axios instance for backend communication.
 * Automatically adds the JWT auth token to outgoing requests
 * and handles auth expiration redirects.
 */

// Port 8082 matches the Spring Boot server port configuration
const BASE_URL = "http://localhost:8082";

// Create and configure the API client
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach the JWT authorization token to every request if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle global response errors (e.g. log out on unauthorized access)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If unauthorized, session is expired. Clear state and send to login page.
      localStorage.clear();
      window.location.href = "login.html";
    }
    return Promise.reject(error);
  }
);

