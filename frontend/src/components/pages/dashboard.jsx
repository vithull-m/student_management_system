import StatCard from '../dashboard/statCard';
import './dashboard.css';

function Dashboard({ students, loading, onNavigate, onViewStudent, onRefresh }) {
  // Calculate basic statistics from the real students array
  const totalStudents = students.length;

  // Count unique departments using a simple loop
  const departments = [];
  for (let i = 0; i < students.length; i++) {
    const dept = students[i].department;
    if (dept && !departments.includes(dept)) {
      departments.push(dept);
    }
  }

  // Count final-year (4th year) students and 1st-year students
  let firstYearCount = 0;
  for (let i = 0; i < students.length; i++) {
    if (Number(students[i].year) === 1) {
      firstYearCount = firstYearCount + 1;
    }
  }

  // Show up to 5 most recent students on the dashboard
  const recentStudents = students.slice(0, 5);

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p className="page-subtitle">Summary of student records stored in MongoDB</p>
        </div>

        <div className="page-actions">
          <button type="button" className="secondary-btn" onClick={onRefresh}>
            Refresh
          </button>
          <button
            type="button"
            className="primary-btn"
            onClick={() => onNavigate('add-student')}
          >
            + Add Student
          </button>
        </div>
      </div>

      {loading && <div className="info-banner">Loading student statistics...</div>}

      <div className="stats-container">
        <StatCard
          title="Total Students"
          value={totalStudents}
          description="Students registered"
        />

        <StatCard
          title="Departments"
          value={departments.length}
          description="Departments represented"
        />

        <StatCard
          title="1st Year Students"
          value={firstYearCount}
          description="Students in Year 1"
        />
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2>Recent Students</h2>
          <button
            type="button"
            className="link-btn"
            onClick={() => onNavigate('students')}
          >
            View All Students
          </button>
        </div>

        {recentStudents.length === 0 ? (
          <p className="empty-text">
            No students found yet. Click &quot;+ Add Student&quot; to add your first student.
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="simple-table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentStudents.map((student) => (
                  <tr key={student._id}>
                    <td>{student.rollNumber}</td>
                    <td>{student.name}</td>
                    <td>{student.department}</td>
                    <td>Year {student.year}</td>
                    <td>
                      <button
                        type="button"
                        className="small-btn"
                        onClick={() => onViewStudent(student._id)}
                      >
                        View
                      </button>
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

export default Dashboard;
