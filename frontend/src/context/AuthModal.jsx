
import { useState } from "react";
import authService from "../services/authService";

function AuthModal({ isOpen, onClose, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

 
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });


  const [registerForm, setRegisterForm] = useState({
    hospital_name: "",
    email: "",
    password: "",
    city: "",
    contact_number: "",
    latitude: "",
    longitude: "",
  });

  function handleLoginChange(e) {
    setLoginForm({
      ...loginForm,
      [e.target.name]: e.target.value,
    });
    setError("");
  }

  function handleRegisterChange(e) {
    const value = e.target.name === "latitude" || e.target.name === "longitude" 
      ? parseFloat(e.target.value) 
      : e.target.value;
    
    setRegisterForm({
      ...registerForm,
      [e.target.name]: value,
    });
    setError("");
  }

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await authService.login(loginForm);
      
    
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.hospital));
      
      
      onClose();
      window.location.reload();
    } catch (err) {
      console.error("Login error:", err);
      setError(err.response?.data?.message || "Login Failed ❌");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
   
      if (isNaN(registerForm.latitude) || isNaN(registerForm.longitude)) {
        setError("Latitude and Longitude must be valid numbers");
        setLoading(false);
        return;
      }

      await authService.register(registerForm);
      
      alert("Registration Successful  Please login");
      
      
      setMode("login");
      setRegisterForm({
        hospital_name: "",
        email: "",
        password: "",
        city: "",
        contact_number: "",
        latitude: "",
        longitude: "",
      });
      setLoginForm({ email: "", password: "" });
    } catch (err) {
      console.error("Registration error:", err);
      setError(err.response?.data?.message || "Registration Failed ❌");
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "8px",
          padding: "20px",
          width: "90%",
          maxWidth: "500px",
          maxHeight: "90vh",
          overflowY: "auto",
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            background: "none",
            border: "none",
            fontSize: "20px",
            cursor: "pointer",
          }}
        >
          ✕
        </button>

        
        <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <button
            onClick={() => {
              setMode("login");
              setError("");
            }}
            style={{
              flex: 1,
              padding: "10px",
              backgroundColor: mode === "login" ? "#007bff" : "#f0f0f0",
              color: mode === "login" ? "white" : "black",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Login
          </button>
          <button
            onClick={() => {
              setMode("register");
              setError("");
            }}
            style={{
              flex: 1,
              padding: "10px",
              backgroundColor: mode === "register" ? "#28a745" : "#f0f0f0",
              color: mode === "register" ? "white" : "black",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Register
          </button>
        </div>

        
        {error && (
          <div style={{
            backgroundColor: "#f8d7da",
            color: "#721c24",
            padding: "10px",
            borderRadius: "5px",
            marginBottom: "15px",
            fontSize: "14px"
          }}>
            {error}
          </div>
        )}

   
        {mode === "login" && (
          <form onSubmit={handleLogin}>
            <input
              name="email"
              type="email"
              className="form-control mb-2"
              placeholder="Email"
              value={loginForm.email}
              onChange={handleLoginChange}
              required
            />
            <input
              name="password"
              type="password"
              className="form-control mb-3"
              placeholder="Password"
              value={loginForm.password}
              onChange={handleLoginChange}
              required
            />
            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        )}

      
        {mode === "register" && (
          <form onSubmit={handleRegister}>
            <input
              name="hospital_name"
              className="form-control mb-2"
              placeholder="Hospital Name *"
              value={registerForm.hospital_name}
              onChange={handleRegisterChange}
              required
            />
            <input
              name="email"
              type="email"
              className="form-control mb-2"
              placeholder="Email *"
              value={registerForm.email}
              onChange={handleRegisterChange}
              required
            />
            <input
              name="password"
              type="password"
              className="form-control mb-2"
              placeholder="Password *"
              value={registerForm.password}
              onChange={handleRegisterChange}
              required
            />
            <input
              name="city"
              className="form-control mb-2"
              placeholder="City *"
              value={registerForm.city}
              onChange={handleRegisterChange}
              required
            />
            <input
              name="contact_number"
              className="form-control mb-2"
              placeholder="Contact Number *"
              value={registerForm.contact_number}
              onChange={handleRegisterChange}
              required
            />
            <input
              name="latitude"
              type="number"
              step="any"
              className="form-control mb-2"
              placeholder="Latitude *"
              value={registerForm.latitude}
              onChange={handleRegisterChange}
              required
            />
            <input
              name="longitude"
              type="number"
              step="any"
              className="form-control mb-3"
              placeholder="Longitude *"
              value={registerForm.longitude}
              onChange={handleRegisterChange}
              required
            />
            <button
              type="submit"
              className="btn btn-success w-100"
              disabled={loading}
            >
              {loading ? "Registering..." : "Register"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default AuthModal;