import { useState, useEffect } from "react";
import { io } from "socket.io-client";

function getSeverityStyle(score) {
  if (score > 70) return { background: "#fef2f2", color: "#ef4444", border: "1px solid #fca5a5" };
  if (score > 40) return { background: "#fefce8", color: "#eab308", border: "1px solid #fde047" };
  return { background: "#f0fdf4", color: "#22c55e", border: "1px solid #86efac" };
}

function getStatusStyle(status) {
  if (status === "Resolved") return { background: "#f0fdf4", color: "#22c55e" };
  if (status === "Claimed") return { background: "#eff6ff", color: "#3b82f6" };
  return { background: "#fef2f2", color: "#ef4444" };
}

export default function Reports() {

  const [incidents, setIncidents] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");

  // 🔥 FETCH DATA FROM BACKEND
  const fetchIncidents = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/accidents");
      const data = await res.json();

      const formatted = data.map((inc) => ({
        id: inc.id,
        location: inc.location,
        timestamp: `${inc.time} ${inc.date}`,
        severity:
          inc.severity === "HIGH" ? 85 :
          inc.severity === "MEDIUM" ? 55 : 25,
        status:
          inc.status === "active" ? "Unclaimed" :
          inc.status === "claimed" ? "Claimed" :
          inc.status === "resolved" ? "Resolved" :
          inc.status,
        hospital: inc.hospital || "—",
        ambulance: inc.ambulanceId || "—",
      }));

      setIncidents(formatted);
    } catch (err) {
      console.error("Error fetching incidents:", err);
    }
  };

  useEffect(() => {
    fetchIncidents();

    const socket = io("http://localhost:5000", {
      reconnection: true,
      transports: ["websocket", "polling"]
    });

    socket.on("accident-alert", (newIncident) => {
      const formatted = {
        id: newIncident.id,
        location: newIncident.location,
        timestamp: `${newIncident.time} ${newIncident.date}`,
        severity:
          newIncident.severity === "HIGH" ? 85 :
          newIncident.severity === "MEDIUM" ? 55 : 25,
        status: "Unclaimed",
        hospital: "—",
        ambulance: "—",
      };

      setIncidents((prev) => [formatted, ...prev]);
    });

    socket.on("accident-updated", () => {
      fetchIncidents(); 
    });

    return () => socket.disconnect();
  }, []);

  const filtered = incidents.filter((inc) => {
    const matchSearch =
      inc.id.toLowerCase().includes(search.toLowerCase()) ||
      inc.location.toLowerCase().includes(search.toLowerCase()) ||
      inc.hospital.toLowerCase().includes(search.toLowerCase());

    const matchStatus = statusFilter === "All" || inc.status === statusFilter;

    const matchSeverity =
      severityFilter === "All" ||
      (severityFilter === "High" && inc.severity > 70) ||
      (severityFilter === "Medium" && inc.severity > 40 && inc.severity <= 70) ||
      (severityFilter === "Low" && inc.severity <= 40);

    return matchSearch && matchStatus && matchSeverity;
  });

  const total = incidents.length;
  const resolved = incidents.filter(i => i.status === "Resolved").length;
  const high = incidents.filter(i => i.severity > 70).length;
  const unclaimed = incidents.filter(i => i.status === "Unclaimed").length;

  const cardStyle = {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "1.2rem 1.5rem",
  };

  const inputStyle = {
    padding: "9px 14px",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    fontSize: "14px",
    color: "#0f172a",
    outline: "none",
    background: "#fff",
  };

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "10px 0" }}>

      <div style={{ marginBottom: "1.5rem" }}>
        <h4 style={{ color: "#0f172a", fontWeight: "700", margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
          <img src="/reporting-svgrepo-com.svg" alt="reports" style={{ width: "24px", height: "24px" }} />
          Incident Reports
        </h4>
        <p style={{ color: "#64748b", fontSize: "14px", margin: "4px 0 0" }}>
          Full history of all detected accident incidents and their response status.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "1.5rem" }}>

        <div style={{ ...cardStyle, borderTop: "3px solid #38bdf8" }}>
          <div style={{ fontSize: "12px", color: "#64748b" }}>TOTAL INCIDENTS</div>
          <div style={{ fontSize: "28px", fontWeight: "700" }}>{total}</div>
        </div>

        <div style={{ ...cardStyle, borderTop: "3px solid #22c55e" }}>
          <div style={{ fontSize: "12px", color: "#64748b" }}>RESOLVED</div>
          <div style={{ fontSize: "28px", fontWeight: "700", color: "#22c55e" }}>{resolved}</div>
        </div>

        <div style={{ ...cardStyle, borderTop: "3px solid #ef4444" }}>
          <div style={{ fontSize: "12px", color: "#64748b" }}>HIGH SEVERITY</div>
          <div style={{ fontSize: "28px", fontWeight: "700", color: "#ef4444" }}>{high}</div>
        </div>

        <div style={{ ...cardStyle, borderTop: "3px solid #eab308" }}>
          <div style={{ fontSize: "12px", color: "#64748b" }}>UNCLAIMED</div>
          <div style={{ fontSize: "28px", fontWeight: "700", color: "#eab308" }}>{unclaimed}</div>
        </div>

      </div>

      <div style={{ ...cardStyle, marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>

          <input
            type="text"
            placeholder="Search by ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ ...inputStyle, flex: 1, minWidth: "220px" }}
          />

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={inputStyle}>
            <option value="All">All Status</option>
            <option value="Unclaimed">Unclaimed</option>
            <option value="Claimed">Claimed</option>
            <option value="Resolved">Resolved</option>
          </select>

          <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} style={inputStyle}>
            <option value="All">All Severity</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

        </div>
      </div>

      <div style={{ ...cardStyle, padding: 0 }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#f8fafc" }}>
              {["ID","Location","Timestamp","Severity","Status","Hospital","Ambulance"].map(h=>(
                <th key={h} style={{ padding:"12px", textAlign:"left", fontSize:"12px" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((inc,i)=>(
              <tr key={inc.id}>
                <td style={{ padding:"12px" }}>{inc.id}</td>
                <td style={{ padding:"12px" }}>{inc.location}</td>
                <td style={{ padding:"12px" }}>{inc.timestamp}</td>
                <td style={{ padding:"12px" }}>
                  <span style={{ ...getSeverityStyle(inc.severity), padding:"4px 10px", borderRadius:"999px" }}>
                    {inc.severity}
                  </span>
                </td>
                <td style={{ padding:"12px" }}>
                  <span style={{ ...getStatusStyle(inc.status), padding:"4px 10px", borderRadius:"999px" }}>
                    {inc.status}
                  </span>
                </td>
                <td style={{ padding:"12px" }}>{inc.hospital}</td>
                <td style={{ padding:"12px" }}>{inc.ambulance}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}