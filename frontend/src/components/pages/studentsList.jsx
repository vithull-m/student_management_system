import { useState } from 'react';
import './studentsList.css';

function StudentsList({
  students,
  loading,
  onAddNew,
  onViewStudent,
  onEditStudent,
  onDeleteStudent,
  onRefresh,
}) {
  const [searchText, setSearchText] = useState('');

  // Filter students by name or roll number using simple lowercase matching
  const filteredStudents = students.filter((student) => {
    const query = searchText.trim().toLowerCase();

    if (query === '') {
      return true;
    }

    const nameMatch = student.name.toLowerCase().includes(query);
    const rollMatch = student.rollNumber.toLowerCase().includes(query);

    return nameMatch || rollMatch;
  });

  function handleDeleteClick(student) {
    const confirmed = window.confirm(
      'Are you sure you want to delete ' + student.name + ' (' + student.rollNumber + ')?'
    );

    if (confirmed) {
      onDeleteStudent(student._id);
    }
  }

  return (
    <div className="students-page">
      <div className="page-header">
        <div>
          <h1>All Students</h1>
          <p className="page-subtitle">
            Showing {filteredStudents.length} of {students.length} students
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="secondary-btn" onClick={onRefresh}>
            Refresh
          </button>
          <button type="button" className="primary-btn" onClick={onAddNew}>
            + Add Student
          </button>
        </div>
      </div>

      <div className="search-bar-card">
        <input
          type="text"
          className="search-input"
          placeholder="Search by student name or roll number..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        {searchText !== '' && (
          <button
            type="button"
            className="secondary-btn"
            onClick={() => setSearchText('')}
          >
            Clear
          </button>
        )}
      </div>

      {loading && <div className="info-banner">Loading students...</div>}

      <div className="students-table-card">
        {!loading && filteredStudents.length === 0 ? (
          <p className="empty-text">
            {searchText
              ? 'No students matched your search.'
              : 'No student records found. Add a new student to get started.'}
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="simple-table">
              <thead>
                <tr>
                  <th>Roll Number</th>
                  <th>Student Name</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student._id}>
                    <td>{student.rollNumber}</td>
                    <td>{student.name}</td>
                    <td>{student.department}</td>
                    <td>Year {student.year}</td>
                    <td>{student.email}</td>
                    <td>{student.phone}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="view-btn"
                          onClick={() => onViewStudent(student._id)}
                        >
                          View
                        </button>
                        <button
                          type="button"
                          className="edit-btn"
                          onClick={() => onEditStudent(student)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() => handleDeleteClick(student)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentsList;
