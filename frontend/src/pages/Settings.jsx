import { useState } from "react";
import axiosClient from "../services/axiosClient";

export default function Settings() {
  const user = JSON.parse(localStorage.getItem("user")) || null;

  const [profile, setProfile] = useState({
    hospital_name: user?.hospital_name || "",
    email: user?.email || "",
    contact_number: user?.contact_number || "",
    city: user?.city || "",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [alerts, setAlerts] = useState({
    highSeverityAlert: true,
    ambulanceDispatch: true,
    incidentResolved: false,
    emailNotifications: true,
  });

  const [threshold, setThreshold] = useState(50);
  const [saving, setSaving] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);
  const [passwordMsg, setPasswordMsg] = useState(null);

  function handleProfileChange(e) {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  }

  function handlePasswordChange(e) {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  }

  function handleToggle(key) {
    setAlerts({ ...alerts, [key]: !alerts[key] });
  }

  function handleReset() {
    const u = JSON.parse(localStorage.getItem("user")) || {};
    setProfile({
      hospital_name: u?.hospital_name || "",
      email: u?.email || "",
      contact_number: u?.contact_number || "",
      city: u?.city || "",
    });
    setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setProfileMsg(null);
    setPasswordMsg(null);
  }

  async function handleSaveProfile() {
    setSaving(true);
    setProfileMsg(null);
    try {
      const response = await axiosClient.put(`/hospital/${user._id}`, profile);
      const updated = { ...user, ...profile };
      localStorage.setItem("user", JSON.stringify(updated));
      setProfileMsg({ type: "success", text: "Profile updated successfully!" });
    } catch (err) {
      console.error(err);
      setProfileMsg({ type: "error", text: err.response?.data?.error || "Failed to update profile." });
    } finally {
      setSaving(false);
    }
  }

  async function handleSavePassword() {
    setPasswordMsg(null);
    if (!passwords.currentPassword || !passwords.newPassword || !passwords.confirmPassword) {
      setPasswordMsg({ type: "error", text: "Please fill in all password fields." });
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordMsg({ type: "error", text: "New passwords do not match." });
      return;
    }
    if (passwords.newPassword.length < 6) {
      setPasswordMsg({ type: "error", text: "Password must be at least 6 characters." });
      return;
    }
    setSavingPassword(true);
    try {
      await axiosClient.put(`/hospital/${user._id}/password`, {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordMsg({ type: "success", text: "Password changed successfully!" });
    } catch (err) {
      console.error(err);
      setPasswordMsg({ type: "error", text: err.response?.data?.error || "Failed to change password." });
    } finally {
      setSavingPassword(false);
    }
  }

  const cardStyle = {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "1.5rem",
    marginBottom: "1.5rem",
  };

  const labelStyle = {
    fontSize: "13px",
    color: "#64748b",
    marginBottom: "6px",
    fontWeight: "500",
    display: "block",
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    fontSize: "14px",
    color: "#0f172a",
    boxSizing: "border-box",
    outline: "none",
  };

  const sectionTitle = {
    fontSize: "16px",
    fontWeight: "600",
    color: "#0f172a",
    marginBottom: "1.2rem",
    paddingBottom: "0.6rem",
    borderBottom: "1px solid #f1f5f9",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  };

  const msgStyle = (type) => ({
    padding: "10px 14px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "500",
    marginBottom: "1rem",
    background: type === "success" ? "#f0fdf4" : "#fef2f2",
    color: type === "success" ? "#16a34a" : "#ef4444",
    border: `1px solid ${type === "success" ? "#bbf7d0" : "#fecaca"}`,
  });

  return (
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "10px 0" }}>

      <div style={{ marginBottom: "1.5rem" }}>
        <h4 style={{ color: "#0f172a", fontWeight: "700", margin: 0 }}>Settings</h4>
        <p style={{ color: "#64748b", fontSize: "14px", margin: "4px 0 0" }}>
          Manage your hospital profile, alerts, and system preferences.
        </p>
      </div>

      <div style={cardStyle}>
        <div style={sectionTitle}>Hospital Profile</div>
        {profileMsg && <div style={msgStyle(profileMsg.type)}>{profileMsg.text}</div>}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div>
            <label style={labelStyle}>Hospital Name</label>
            <input
              name="hospital_name"
              value={profile.hospital_name}
              onChange={handleProfileChange}
              style={inputStyle}
              placeholder="Enter hospital name"
            />
          </div>
          <div>
            <label style={labelStyle}>City</label>
            <input
              name="city"
              value={profile.city}
              onChange={handleProfileChange}
              style={inputStyle}
              placeholder="Enter city"
            />
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input
              name="email"
              type="email"
              value={profile.email}
              onChange={handleProfileChange}
              style={inputStyle}
              placeholder="Enter email"
            />
          </div>
          <div>
            <label style={labelStyle}>Contact Number</label>
            <input
              name="contact_number"
              value={profile.contact_number}
              onChange={handleProfileChange}
              style={inputStyle}
              placeholder="Enter contact number"
            />
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem", gap: "10px" }}>
          <button
            onClick={handleReset}
            style={{ padding: "9px 20px", borderRadius: "8px", border: "1px solid #e2e8f0", background: "#fff", color: "#64748b", fontSize: "13px", cursor: "pointer", fontWeight: "500" }}
          >
            Reset
          </button>
          <button
            onClick={handleSaveProfile}
            disabled={saving}
            style={{ padding: "9px 20px", borderRadius: "8px", border: "none", background: saving ? "#94a3b8" : "#0d9488", color: "#fff", fontSize: "13px", cursor: saving ? "not-allowed" : "pointer", fontWeight: "500" }}
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </div>

      <div style={cardStyle}>
        <div style={sectionTitle}>Severity Threshold</div>
        <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "1rem" }}>
          Incidents with severity above this value will trigger emergency alerts and ambulance dispatch.
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <input
            type="range"
            min="1"
            max="100"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            style={{ flex: 1, accentColor: "#ef4444" }}
          />
          <div style={{
            minWidth: "64px",
            height: "44px",
            background: threshold > 70 ? "#fef2f2" : threshold > 40 ? "#fefce8" : "#f0fdf4",
            border: `2px solid ${threshold > 70 ? "#ef4444" : threshold > 40 ? "#eab308" : "#22c55e"}`,
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "700",
            fontSize: "18px",
            color: threshold > 70 ? "#ef4444" : threshold > 40 ? "#eab308" : "#22c55e",
          }}>
            {threshold}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px" }}>
          <span style={{ fontSize: "12px", color: "#22c55e", fontWeight: "500" }}>Low Risk</span>
          <span style={{ fontSize: "12px", color: "#eab308", fontWeight: "500" }}>Medium Risk</span>
          <span style={{ fontSize: "12px", color: "#ef4444", fontWeight: "500" }}>High Risk</span>
        </div>
      </div>

      <div style={cardStyle}>
        <div style={sectionTitle}>Alert Preferences</div>
        {[
          { key: "highSeverityAlert", label: "High Severity Alert", desc: "Notify when incident severity exceeds threshold" },
          { key: "ambulanceDispatch", label: "Ambulance Dispatch Alert", desc: "Notify when ambulance is auto-dispatched" },
          { key: "incidentResolved", label: "Incident Resolved Alert", desc: "Notify when an incident is marked resolved" },
          { key: "emailNotifications", label: "Email Notifications", desc: "Send alerts to registered hospital email" },
        ].map((item) => (
          <div key={item.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: "1px solid #f1f5f9" }}>
            <div>
              <div style={{ fontSize: "14px", fontWeight: "500", color: "#0f172a" }}>{item.label}</div>
              <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "2px" }}>{item.desc}</div>
            </div>
            <div
              onClick={() => handleToggle(item.key)}
              style={{ width: "48px", height: "26px", borderRadius: "999px", background: alerts[item.key] ? "#0d9488" : "#e2e8f0", cursor: "pointer", position: "relative", transition: "0.2s", flexShrink: 0 }}
            >
              <div style={{ position: "absolute", top: "3px", left: alerts[item.key] ? "25px" : "3px", width: "20px", height: "20px", borderRadius: "50%", background: "#fff", transition: "0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.2)" }} />
            </div>
          </div>
        ))}
      </div>

      <div style={cardStyle}>
        <div style={sectionTitle}>Change Password</div>
        {passwordMsg && <div style={msgStyle(passwordMsg.type)}>{passwordMsg.text}</div>}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
          <div>
            <label style={labelStyle}>Current Password</label>
            <input
              type="password"
              name="currentPassword"
              value={passwords.currentPassword}
              onChange={handlePasswordChange}
              style={inputStyle}
              placeholder="••••••••"
            />
          </div>
          <div>
            <label style={labelStyle}>New Password</label>
            <input
              type="password"
              name="newPassword"
              value={passwords.newPassword}
              onChange={handlePasswordChange}
              style={inputStyle}
              placeholder="••••••••"
            />
          </div>
          <div>
            <label style={labelStyle}>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={passwords.confirmPassword}
              onChange={handlePasswordChange}
              style={inputStyle}
              placeholder="••••••••"
            />
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
          <button
            onClick={handleSavePassword}
            disabled={savingPassword}
            style={{ padding: "9px 20px", borderRadius: "8px", border: "none", background: savingPassword ? "#94a3b8" : "#0d9488", color: "#fff", fontSize: "13px", cursor: savingPassword ? "not-allowed" : "pointer", fontWeight: "500" }}
          >
            {savingPassword ? "Saving..." : "Change Password"}
          </button>
        </div>
      </div>

    </div>
  );
}