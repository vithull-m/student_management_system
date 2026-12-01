import { useState } from 'react';
import { toast } from 'react-toastify';
import './studentForm.css';

function StudentForm({ mode, initialStudent, onSave, onCancel }) {
  const isEditMode = mode === 'edit';

  // Initialize form state from initialStudent when editing, or empty values when adding
  const [formData, setFormData] = useState({
    name: initialStudent ? initialStudent.name : '',
    rollNumber: initialStudent ? initialStudent.rollNumber : '',
    email: initialStudent ? initialStudent.email : '',
    department: initialStudent ? initialStudent.department : '',
    year: initialStudent ? String(initialStudent.year) : '1',
    phone: initialStudent ? initialStudent.phone : '',
  });

  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Update a single field when user types
  function handleChange(event) {
    const fieldName = event.target.name;
    const fieldValue = event.target.value;

    setFormData({
      ...formData,
      [fieldName]: fieldValue,
    });
  }

  // Basic form validation using simple if/else checks
  function validateForm() {
    if (!formData.name.trim()) {
      return 'Student name is required.';
    }
    if (!formData.rollNumber.trim()) {
      return 'Roll number is required.';
    }
    if (!formData.email.trim()) {
      return 'Email is required.';
    }
    if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!formData.department.trim()) {
      return 'Department is required.';
    }
    if (!formData.year) {
      return 'Please select a year.';
    }
    if (!formData.phone.trim()) {
      return 'Phone number is required.';
    }
    if (!/^\d{10}$/.test(formData.phone.trim())) {
      return 'Phone number must be 10 digits (numbers only).';
    }

    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setValidationError('');

    const errorMsg = validateForm();
    if (errorMsg !== '') {
      setValidationError(errorMsg);
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        name: formData.name.trim(),
        rollNumber: formData.rollNumber.trim(),
        email: formData.email.trim(),
        department: formData.department.trim(),
        year: Number(formData.year),
        phone: formData.phone.trim(),
      };

      await onSave(payload);
    } catch (error) {
      const message =
        error.response && error.response.data && error.response.data.message
          ? error.response.data.message
          : 'Failed to save student. Please check if the backend server is running.';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="form-page">
      <div className="page-header">
        <div>
          <h1>{isEditMode ? 'Edit Student' : 'Add New Student'}</h1>
          <p className="page-subtitle">
            {isEditMode
              ? 'Update the student details below'
              : 'Fill out the form below to register a new student'}
          </p>
        </div>

        <button type="button" className="secondary-btn" onClick={onCancel}>
          Back
        </button>
      </div>

      <div className="form-card">
        {validationError && <div className="error-banner">{validationError}</div>}

        <form onSubmit={handleSubmit} className="student-form">
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="name">Student Name</label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter Your Name"
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="rollNumber">Roll Number</label>
              <input
                id="rollNumber"
                name="rollNumber"
                type="text"
                placeholder="e.g. 25CS***"
                value={formData.rollNumber}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="e.g. ...@example.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="department">Department</label>
              <input
                id="department"
                name="department"
                type="text"
                placeholder="e.g. CSE"
                value={formData.department}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="year">Year</label>
              <select
                id="year"
                name="year"
                value={formData.year}
                onChange={handleChange}
              >
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="text"
                placeholder="10-digit phone number"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="secondary-btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="primary-btn" disabled={submitting}>
              {submitting
                ? 'Saving...'
                : isEditMode
                ? 'Update Student'
                : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StudentForm;
