import { useEffect, useState } from 'react';
import { getOwnStudent } from '../../services/studentApi';
import PasswordChangeForm from './passwordChangeForm';
import './studentPortal.css';

function StudentPortal({ onChangePassword }) {
  const [student, setStudent] = useState(null);
  const [studentLoading, setStudentLoading] = useState(true);
  const [studentError, setStudentError] = useState('');

  useEffect(() => {
    let isMounted = true;

    getOwnStudent()
      .then((record) => {
        if (isMounted) {
          setStudent(record);
        }
      })
      .catch((error) => {
        if (isMounted) {
          const errorMessage =
            error.response && error.response.data && error.response.data.message
              ? error.response.data.message
              : 'Could not load your student record.';
          setStudentError(errorMessage);
        }
      })
      .finally(() => {
        if (isMounted) {
          setStudentLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="student-portal">
      <header className="student-portal-header">
        <p className="portal-eyebrow">Student portal</p>
        <h1>My student record</h1>
        <p>View the details associated with your account.</p>
      </header>

      {studentLoading ? (
        <p className="student-portal-empty">Loading your student record...</p>
      ) : studentError ? (
        <p className="student-portal-empty" role="alert">{studentError}</p>
      ) : student ? (
        <section className="student-portal-card" aria-label="My student details">
          <div className="student-portal-grid">
            <div className="portal-detail">
              <span>Student name</span>
              <strong>{student.name}</strong>
            </div>
            <div className="portal-detail">
              <span>Roll number</span>
              <strong>{student.rollNumber}</strong>
            </div>
            <div className="portal-detail">
              <span>Email</span>
              <strong>{student.email}</strong>
            </div>
            <div className="portal-detail">
              <span>Department</span>
              <strong>{student.department}</strong>
            </div>
            <div className="portal-detail">
              <span>Year</span>
              <strong>Year {student.year}</strong>
            </div>
            <div className="portal-detail">
              <span>Phone number</span>
              <strong>{student.phone}</strong>
            </div>
          </div>
        </section>
      ) : (
        <p className="student-portal-empty">
          No student record is linked to this account. Contact your administrator.
        </p>
      )}

      <PasswordChangeForm onChangePassword={onChangePassword} />
    </div>
  );
}

export default StudentPortal;
