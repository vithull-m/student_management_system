import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import './App.css';
import Navbar from './components/layout/navbar';
import Sidebar from './components/layout/sidebar';
import Dashboard from './components/pages/dashboard';
import StudentDetails from './components/pages/studentDetails';
import StudentForm from './components/pages/studentForm';
import StudentsList from './components/pages/studentsList';
import LoginPage from './components/pages/loginPage';
import StudentPortal from './components/pages/studentPortal';
import PasswordChangeForm from './components/pages/passwordChangeForm';
import {
  changePassword,
  getCurrentUser,
  login,
  logout,
  provisionStudentAccount,
  resetStudentPassword,
} from './services/authApi';
import {
  createStudent,
  deleteStudent,
  getAllStudents,
  updateStudent,
} from './services/studentApi';
import { setUnauthorizedHandler } from './services/apiClient';

function getErrorMessage(error, fallback) {
  return error.response && error.response.data && error.response.data.message
    ? error.response.data.message
    : fallback;
}

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllStudents();
      setStudents(data);
      return true;
    } catch (error) {
      if (!error.response || error.response.status !== 401) {
        toast.error(
          getErrorMessage(error, 'Could not load student records.'),
          { toastId: 'students-load-error' }
        );
      }
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((error) => {
      setUser(null);
      setStudents([]);
      setSelectedStudentId(null);
      setEditingStudent(null);
      toast.error(
        getErrorMessage(error, 'Your session has expired. Please log in again.'),
        { toastId: 'session-expired' }
      );
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    getCurrentUser()
      .then(async (currentUser) => {
        if (isMounted) {
          setUser(currentUser);
          if (currentUser.role === 'admin') {
            await loadStudents();
          }
        }
      })
      .catch((error) => {
        if (isMounted && error.response && error.response.status !== 401) {
          toast.error(
            getErrorMessage(error, 'Could not connect to the backend server.'),
            { toastId: 'session-check-error' }
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setAuthLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [loadStudents]);

  async function handleLogin(credentials) {
    const signedInUser = await login(credentials);
    setUser(signedInUser);
    setActivePage('dashboard');
    if (signedInUser.role === 'admin') {
      const loaded = await loadStudents();
      if (!loaded) {
        return;
      }
    }
    toast.success(`Welcome, ${signedInUser.role === 'admin' ? 'Admin' : 'Student'}.`);
  }

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not contact the server to log out.'));
    } finally {
      setUser(null);
      setStudents([]);
      setSelectedStudentId(null);
      setEditingStudent(null);
    }
  }

  function handleNavigate(page) {
    if (page === 'add-student') {
      setEditingStudent(null);
    }
    setActivePage(page);
  }

  function handleViewStudent(id) {
    setSelectedStudentId(id);
    setActivePage('student-details');
  }

  function handleEditStudent(student) {
    setEditingStudent(student);
    setActivePage('edit-student');
  }

  async function handleAddStudent(studentData) {
    await createStudent(studentData);
    await loadStudents();
    toast.success('Student added. Open the student record to create a login account.');
    setActivePage('students');
  }

  async function handleUpdateStudent(studentData) {
    await updateStudent(editingStudent._id, studentData);
    await loadStudents();
    setEditingStudent(null);
    toast.success('Student updated successfully.');
    setActivePage('students');
  }

  async function handleDeleteStudent(id) {
    try {
      await deleteStudent(id);
      await loadStudents();
      toast.success('Student deleted successfully.');
      setActivePage('students');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete student.'));
    }
  }

  async function handleProvisionStudentAccount(studentId, password) {
    return provisionStudentAccount(studentId, password);
  }

  async function handleResetStudentPassword(studentId, password) {
    return resetStudentPassword(studentId, password);
  }

  async function handleChangePassword(currentPassword, newPassword) {
    await changePassword(currentPassword, newPassword);
    toast.success('Password changed successfully.');
  }

  if (authLoading) {
    return <div className="auth-loading">Checking your session...</div>;
  }

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="appContainer">
      <Navbar user={user} onLogout={handleLogout} />

      {user.role === 'admin' ? (
        <div className="layout">
          <Sidebar activePage={activePage} onNavigate={handleNavigate} />
          <main className="content">
            {activePage === 'dashboard' && (
              <Dashboard
                students={students}
                loading={loading}
                onNavigate={handleNavigate}
                onViewStudent={handleViewStudent}
                onRefresh={loadStudents}
              />
            )}

            {activePage === 'students' && (
              <StudentsList
                students={students}
                loading={loading}
                onAddNew={() => handleNavigate('add-student')}
                onViewStudent={handleViewStudent}
                onEditStudent={handleEditStudent}
                onDeleteStudent={handleDeleteStudent}
                onRefresh={loadStudents}
              />
            )}

            {activePage === 'add-student' && (
              <StudentForm
                key="add"
                mode="add"
                initialStudent={null}
                onSave={handleAddStudent}
                onCancel={() => handleNavigate('students')}
              />
            )}

            {activePage === 'edit-student' && editingStudent && (
              <StudentForm
                key={editingStudent._id}
                mode="edit"
                initialStudent={editingStudent}
                onSave={handleUpdateStudent}
                onCancel={() => handleNavigate('students')}
              />
            )}

            {activePage === 'student-details' && selectedStudentId && (
              <StudentDetails
                key={selectedStudentId}
                studentId={selectedStudentId}
                onBack={() => handleNavigate('students')}
                onEdit={handleEditStudent}
                onDelete={handleDeleteStudent}
                onProvisionAccount={handleProvisionStudentAccount}
                onResetAccountPassword={handleResetStudentPassword}
              />
            )}

            {activePage === 'account' && (
              <section className="account-settings-page">
                <div className="page-header">
                  <div>
                    <h1>Account Settings</h1>
                    <p className="page-subtitle">Update your administrator password.</p>
                  </div>
                </div>
                <PasswordChangeForm onChangePassword={handleChangePassword} />
              </section>
            )}
          </main>
        </div>
      ) : (
        <main className="student-content">
          <StudentPortal
            onChangePassword={handleChangePassword}
          />
        </main>
      )}
    </div>
  );
}

export default App;
