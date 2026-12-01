import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response ? error.response.status : null;
    const requestUrl = error.config && error.config.url ? error.config.url : '';
    const isAuthCredentialCheck =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/logout') ||
      requestUrl.includes('/auth/me') ||
      requestUrl.includes('/auth/change-password');

    if (status === 401 && !isAuthCredentialCheck && unauthorizedHandler) {
      unauthorizedHandler(error);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
