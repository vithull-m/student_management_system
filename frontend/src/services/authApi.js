import apiClient from './apiClient';

export async function login(credentials) {
  const response = await apiClient.post('/auth/login', credentials);
  return response.data.user;
}

export async function logout() {
  await apiClient.post('/auth/logout');
}

export async function getCurrentUser() {
  const response = await apiClient.get('/auth/me');
  return response.data.user;
}

export async function provisionStudentAccount(studentId, password) {
  const response = await apiClient.post(`/auth/student-accounts/${studentId}`, {
    password,
  });
  return response.data;
}

export async function resetStudentPassword(studentId, password) {
  const response = await apiClient.post(
    `/auth/student-accounts/${studentId}/reset-password`,
    { password }
  );
  return response.data;
}

export async function changePassword(currentPassword, newPassword) {
  const response = await apiClient.post('/auth/change-password', {
    currentPassword,
    newPassword,
  });
  return response.data;
}
