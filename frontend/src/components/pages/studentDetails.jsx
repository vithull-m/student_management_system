import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getStudentById } from '../../services/studentApi';
import './studentDetails.css';

function StudentDetails({
  studentId,
  onBack,
  onEdit,
  onDelete,
  onProvisionAccount,
  onResetAccountPassword,
}) {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [initialPassword, setInitialPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [provisioning, setProvisioning] = useState(false);

  // Fetch individual student details from backend API
  useEffect(() => {
    let isMounted = true;

    async function fetchDetails() {
      try {
        const data = await getStudentById(studentId);
        if (isMounted) {
          setStudent(data);
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          const message =
            err.response && err.response.data && err.response.data.message
              ? err.response.data.message
              : 'Failed to load student details.';
          setError(message);
          toast.error(message, { toastId: `student-details-${studentId}-error` });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchDetails();

    return () => {
      isMounted = false;
    };
  }, [studentId]);

  function handleDelete() {
    if (!student) {
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to delete ' + student.name + '?'
    );
    if (confirmed) {
      onDelete(student._id);
    }
  }

  async function handleProvisionAccount(event) {
    event.preventDefault();

    if (initialPassword.length < 8) {
      toast.error('The initial password must be at least 8 characters.');
      return;
    }
    if (initialPassword !== confirmPassword) {
      toast.error('The passwords do not match.');
      return;
    }

    setProvisioning(true);
    try {
      if (student.hasAccount) {
        await onResetAccountPassword(student._id, initialPassword);
      } else {
        await onProvisionAccount(student._id, initialPassword);
      }
      setStudent({ ...student, hasAccount: true });
      setInitialPassword('');
      setConfirmPassword('');
      toast.success(
        student.hasAccount
          ? 'Student password reset. Share the new password securely.'
          : 'Student login account created. Share the initial password securely.'
      );
    } catch (provisionError) {
      const message =
        provisionError.response &&
        provisionError.response.data &&
        provisionError.response.data.message
          ? provisionError.response.data.message
          : 'Failed to create the student login account.';
      toast.error(message);
    } finally {
      setProvisioning(false);
    }
  }

  return (
    <div className="details-page">
      <div className="page-header">
        <div>
          <h1>Student Details</h1>
          <p className="page-subtitle">Individual record fetched from MongoDB</p>
        </div>

        <button type="button" className="secondary-btn" onClick={onBack}>
          Back to Students
        </button>
      </div>

      {loading && <div className="info-banner">Loading student details...</div>}

      {!loading && !error && student && (
        <div className="details-card">
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">Student Name</span>
              <span className="detail-value">{student.name}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Roll Number</span>
              <span className="detail-value">{student.rollNumber}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Email</span>
              <span className="detail-value">{student.email}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Department</span>
              <span className="detail-value">{student.department}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Year</span>
              <span className="detail-value">Year {student.year}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Phone Number</span>
              <span className="detail-value">{student.phone}</span>
            </div>
          </div>

          <div className="details-actions">
            <button
              type="button"
              className="primary-btn"
              onClick={() => onEdit(student)}
            >
              Edit Student
            </button>
            <button type="button" className="danger-btn" onClick={handleDelete}>
              Delete Student
            </button>
          </div>

          <section className="account-provision-card">
            <h2>{student.hasAccount ? 'Reset student password' : 'Create student login'}</h2>
            <p>
              The student signs in with {student.email}. Share the{' '}
              {student.hasAccount ? 'new password' : 'initial password'} through a
              secure channel.
            </p>
            <form onSubmit={handleProvisionAccount}>
              <label htmlFor="student-initial-password">
                {student.hasAccount ? 'New password' : 'Initial password'}
              </label>
              <input
                id="student-initial-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
                value={initialPassword}
                onChange={(event) => setInitialPassword(event.target.value)}
              />
              <label htmlFor="student-confirm-password">Confirm password</label>
              <input
                id="student-confirm-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
              <button type="submit" className="primary-btn" disabled={provisioning}>
                {provisioning
                  ? 'Saving password...'
                  : student.hasAccount
                  ? 'Reset password'
                  : 'Create login account'}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default StudentDetails;
