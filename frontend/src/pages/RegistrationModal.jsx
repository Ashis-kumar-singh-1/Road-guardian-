import { useState } from "react";

export default function RegistrationModal({ onClose }) {

  const [formData, setFormData] = useState({
    hospital_name: "", city: "", contact_number: "",
    email: "", password: "", latitude: "", longitude: ""
  });
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  function getLocation() {
    if (!navigator.geolocation) { alert("Geolocation not supported"); return; }
    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((prev) => ({
          ...prev,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        }));
        setLoadingLocation(false);
      },
      () => { alert("Unable to retrieve location"); setLoadingLocation(false); }
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoadingSubmit(true);
    try {
      const response = await fetch("http://localhost:5000/api/hospital/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (response.ok) {
        alert("Hospital Registered Successfully");
        onClose();
      } else {
        alert(data.message || "Registration failed");
      }
    } catch (error) {
      console.error(error);
      alert("Server error. Please try again.");
    }
    setLoadingSubmit(false);
  }

  const inputStyle = {
    padding: "10px 12px",
    border: "1px solid #ddd",
    borderRadius: "6px",
    fontSize: "14px",
    width: "100%",
    boxSizing: "border-box"
  };

  return (
    <div style={{
      position: "fixed",
      top: 0, left: 0,
      width: "100vw",
      height: "100vh",
      background: "rgba(0,0,0,0.6)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 99999
    }}>
      <div style={{
        background: "#fff",
        padding: "2rem",
        borderRadius: "10px",
        width: "460px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
        maxHeight: "90vh",
        overflowY: "auto"
      }}>
        <h2 style={{ margin: "0 0 10px 0", fontSize: "20px" }}>🏥 Hospital Registration</h2>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>

          <input name="hospital_name" placeholder="Hospital Name" required onChange={handleChange} style={inputStyle} />
          <input name="city" placeholder="City" required onChange={handleChange} style={inputStyle} />
          <input name="contact_number" placeholder="Contact Number" required onChange={handleChange} style={inputStyle} />
          <input name="email" type="email" placeholder="Emergency Email" required onChange={handleChange} style={inputStyle} />
          <input name="password" type="password" placeholder="Password" required onChange={handleChange} style={inputStyle} />

          <button
            type="button"
            onClick={getLocation}
            style={{ padding: "10px", background: "#6c757d", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" }}
          >
            {loadingLocation ? "Getting Location..." : "Get Current Location"}
          </button>

          <input name="latitude" placeholder="Latitude" value={formData.latitude} readOnly style={{ ...inputStyle, background: "#f5f5f5" }} />
          <input name="longitude" placeholder="Longitude" value={formData.longitude} readOnly style={{ ...inputStyle, background: "#f5f5f5" }} />

          <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
            <button
              type="submit"
              disabled={loadingSubmit}
              style={{ flex: 1, padding: "10px", background: "#198754", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "14px" }}
            >
              {loadingSubmit ? "Registering..." : "Register"}
            </button>

            <button
              type="button"
              onClick={onClose}
              style={{ flex: 1, padding: "10px", background: "#e0e0e0", color: "#333", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "14px" }}
            >
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}