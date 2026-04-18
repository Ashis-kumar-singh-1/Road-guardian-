import { useState } from "react";
import LoginModal from "../pages/LoginModal";
import RegistrationModal from "../pages/RegistrationModal";

function Topbar() {
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  function handleLogout() {
    localStorage.clear();
    setUser(null);
  }

  function handleLoginSuccess(hospitalData) {
    setUser(hospitalData);
  }

  return (
    <>
      <div
        className="d-flex justify-content-between align-items-center px-4"
        style={{
          height: "60px",
          background: "#fff",
          borderBottom: "1px solid #ddd",
        }}
      >
        <h5 className="m-0">Dashboard</h5>

        {user ? (
          <div>
            <span className="me-3">{user?.hospital_name}</span>
            <button
              className="btn btn-danger btn-sm"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        ) : (
          <div>
            <button
              className="btn btn-primary me-2"
              onClick={() => setShowLogin(true)}
            >
              Login
            </button>

            <button
              className="btn btn-success"
              onClick={() => setShowRegister(true)}
            >
              Register
            </button>
          </div>
        )}
      </div>

      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {showRegister && (
        <RegistrationModal onClose={() => setShowRegister(false)} />
      )}
    </>
  );
}

export default Topbar;