import './navbar.css';

function Navbar({ user, onLogout }) {
  return (
    <div className="navbar">
      <h1 className="heading">Student Management System</h1>
      <div className="navbar-right">
        <p className="para">
          {user.role === 'admin' ? 'Admin' : 'Student'} · {user.email}
        </p>
        <button type="button" className="navbar-btn" onClick={onLogout}>
          Log out
        </button>
      </div>
    </div>
  );
}

export default Navbar;
