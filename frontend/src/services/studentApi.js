import apiClient from './apiClient';

// Fetch all students (optional search text filters by name or roll number)
export async function getAllStudents(searchText = '') {
  const response = await apiClient.get('/students', {
    params: searchText ? { search: searchText } : undefined,
  });
  return response.data;
}

// Fetch one student by MongoDB _id
export async function getStudentById(id) {
  const response = await apiClient.get(`/students/${id}`);
  return response.data;
}

// Create a new student record
export async function createStudent(studentData) {
  const response = await apiClient.post('/students', studentData);
  return response.data;
}

// Update an existing student record by _id
export async function updateStudent(id, studentData) {
  const response = await apiClient.put(`/students/${id}`, studentData);
  return response.data;
}

// Delete a student record by _id
export async function deleteStudent(id) {
  const response = await apiClient.delete(`/students/${id}`);
  return response.data;
}

export async function getOwnStudent() {
  const response = await apiClient.get('/students/me');
  return response.data;
}
