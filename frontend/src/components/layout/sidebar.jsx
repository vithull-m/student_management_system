import './sidebar.css';

function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <h3>Menu</h3>

      <ul>
        <li>
          <button
            type="button"
            className={activePage === 'dashboard' ? 'sidebar-link active' : 'sidebar-link'}
            onClick={() => onNavigate('dashboard')}
          >
            Dashboard
          </button>
        </li>
        <li>
          <button
            type="button"
            className={
              activePage === 'students' || activePage === 'student-details' || activePage === 'edit-student'
                ? 'sidebar-link active'
                : 'sidebar-link'
            }
            onClick={() => onNavigate('students')}
          >
            All Students
          </button>
        </li>
        <li>
          <button
            type="button"
            className={activePage === 'add-student' ? 'sidebar-link active' : 'sidebar-link'}
            onClick={() => onNavigate('add-student')}
          >
            Add Student
          </button>
        </li>
        <li>
          <button
            type="button"
            className={activePage === 'account' ? 'sidebar-link active' : 'sidebar-link'}
            onClick={() => onNavigate('account')}
          >
            Account Settings
          </button>
        </li>
      </ul>
    </aside>
  );
}

export default Sidebar;
