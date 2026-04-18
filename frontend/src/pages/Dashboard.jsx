import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const mapStatus = (status) => {
  if (status === "active" || status === undefined || status === null) return "Unclaimed"
  if (status === "claimed") return "Claimed"
  if (status === "resolved") return "Resolved"
  return status
}

function getSeverityColor(s) {
  if (s === "HIGH") return { color: "#ef4444", bg: "#fef2f2" };
  if (s === "MEDIUM") return { color: "#f59e0b", bg: "#fffbeb" };
  return { color: "#22c55e", bg: "#f0fdf4" };
}

function getStatusStyle(s) {
  if (s === "Unclaimed") return { background: "#0d9488", color: "#fff", border: "none" };
  if (s === "Claimed") return { background: "transparent", color: "#0d9488", border: "1px solid #0d9488" };
  return { background: "transparent", color: "#94a3b8", border: "1px solid #e2e8f0" };
}

export default function Dashboard() {
  const [incidents, setIncidents] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [connected, setConnected] = useState(false);
  const [claimingId, setClaimingId] = useState(null);
  const [mapCenter, setMapCenter] = useState([20.296, 85.824]);
  const [mapZoom, setMapZoom] = useState(7);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const navigate = useNavigate();

  const fetchIncidents = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/accidents");
      const data = await response.json();
      setIncidents(data);
    } catch (error) {
      console.error("Error fetching incidents:", error);
    }
  };

  useEffect(() => {
    const socket = io("http://localhost:5000", {
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      transports: ["websocket", "polling"]
    });

    fetchIncidents();

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", () => setConnected(false));

    socket.on("accident-alert", (newIncident) => {
      setIncidents((prev) => {
        if (prev.some(inc => inc.id === newIncident.id)) return prev;
        return [newIncident, ...prev];
      });
      if (newIncident.lat && newIncident.lng) {
        setMapCenter([newIncident.lat, newIncident.lng]);
        setMapZoom(13);
      }
    });

    socket.on("accident-updated", (updated) => {
      setIncidents((prev) =>
        prev.map((inc) =>
          inc.mongoId === updated.mongoId
            ? { ...inc, status: updated.updatedFields?.status ? mapStatus(updated.updatedFields.status) : inc.status }
            : inc
        )
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleClaim = (incidentId, e) => {
    e.stopPropagation();
    if (!incidentId) return;
    const incident = incidents.find(inc => inc.mongoId === incidentId);
    setSelectedIncident(incident);
    setShowDetailModal(true);
  };

  const confirmClaim = async () => {
    if (!selectedIncident) return;
    setClaimingId(selectedIncident.mongoId);
    try {
      const response = await fetch(`http://localhost:5000/api/accidents/claim/${selectedIncident.mongoId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "Claimed",
          claimedAt: new Date().toISOString(),
          ambulanceId: "AMB-00" + Math.floor(Math.random() * 5 + 1)
        })
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to claim incident");
      }
      const updatedIncident = await response.json();
      setIncidents(prev => prev.map(inc =>
        inc.mongoId === selectedIncident.mongoId ? updatedIncident : inc
      ));
      setShowDetailModal(false);
      setSelectedIncident(null);
    } catch (error) {
      alert("Failed to claim incident: " + error.message);
    } finally {
      setClaimingId(null);
    }
  };

  const filtered = incidents.filter((inc) => {
    const matchFilter = filter === "All" || inc.severity === filter;
    const matchSearch =
      inc.id?.toLowerCase().includes(search.toLowerCase()) ||
      inc.location?.toLowerCase().includes(search.toLowerCase()) ||
      inc.name?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const activeCount = incidents.filter((i) => i.status !== "Resolved").length;
  const ambulances = incidents.filter((i) => i.status === "Claimed").length;

  const getMarkerIcon = (severity) => {
    let color = "#22c55e";
    if (severity === "HIGH") color = "#ef4444";
    if (severity === "MEDIUM") color = "#f59e0b";
    return L.divIcon({
      className: "custom-div-icon",
      html: `<div style="background-color:${color};width:12px;height:12px;border-radius:50%;border:2px solid #fff;box-shadow:0 2px 4px rgba(0,0,0,0.2);"></div>`,
      iconSize: [12, 12],
      popupAnchor: [0, -6]
    });
  };

  return (
    <div style={{ padding: "0", fontFamily: "sans-serif" }}>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.2rem" }}>
        <h4 style={{ fontWeight: "700", color: "#0f172a", margin: 0 }}>Dashboard</h4>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 9, height: 9, borderRadius: "50%", display: "inline-block", background: connected ? "#22c55e" : "#ef4444" }} />
          <span style={{ fontSize: 13, color: "#64748b" }}>{connected ? "Live" : "Disconnected"}</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: "20px", marginBottom: "20px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.2rem 1.4rem" }}>
            <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "4px" }}>Active Incidents</div>
            <div style={{ fontSize: "36px", fontWeight: "700", color: "#0d9488" }}>{activeCount}</div>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.2rem 1.4rem" }}>
            <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "4px" }}>Ambulances Dispatched</div>
            <div style={{ fontSize: "36px", fontWeight: "700", color: "#0d9488" }}>{ambulances}</div>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.2rem 1.4rem" }}>
            <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "4px" }}>Avg. Response Time</div>
            <div style={{ fontSize: "36px", fontWeight: "700", color: "#0d9488" }}>00:05</div>
          </div>
        </div>

        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", overflow: "hidden", minHeight: "400px" }}>
          <MapContainer
            center={mapCenter}
            zoom={mapZoom}
            style={{ height: "100%", minHeight: "400px", width: "100%" }}
            scrollWheelZoom={true}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            {incidents.map((inc) => (
              inc.lat && inc.lng && (
                <Marker
                  key={inc.mongoId || inc.id}
                  position={[inc.lat, inc.lng]}
                  icon={getMarkerIcon(inc.severity)}
                >
                  <Popup>
                    <div style={{ minWidth: "200px" }}>
                      <strong style={{ fontSize: "14px" }}>Incident: {inc.id}</strong><br />
                      <strong>Name:</strong> {inc.name || "—"}<br />
                      <strong>Vehicle:</strong> {inc.vehicle_number || "—"}<br />
                      <strong>Phone:</strong> {inc.phone_number || "—"}<br />
                      <strong>Location:</strong> {inc.location}<br />
                      <strong>Severity:</strong>
                      <span style={{ color: inc.severity === "HIGH" ? "#ef4444" : inc.severity === "MEDIUM" ? "#f59e0b" : "#22c55e", fontWeight: "bold", marginLeft: "5px" }}>
                        {inc.severity}
                      </span><br />
                      <strong>Status:</strong>
                      <span style={{ color: inc.status === "Claimed" ? "#0d9488" : "#f59e0b", fontWeight: "bold", marginLeft: "5px" }}>
                        {inc.status}
                      </span><br />
                      <strong>Time:</strong> {inc.time} {inc.date}<br />
                      {inc.status === "Unclaimed" && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleClaim(inc.mongoId, e); }}
                          style={{ marginTop: "10px", padding: "5px 15px", background: "#0d9488", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer", width: "100%" }}
                        >
                          🚑 Claim Incident
                        </button>
                      )}
                      {inc.status === "Claimed" && (
                        <div style={{ marginTop: "10px", padding: "5px", background: "#f0fdfa", borderRadius: "5px", fontSize: "12px", textAlign: "center" }}>
                          ✓ Ambulance Dispatched
                        </div>
                      )}
                    </div>
                  </Popup>
                </Marker>
              )
            ))}
          </MapContainer>
        </div>
      </div>

      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid #f1f5f9" }}>
          <h6 style={{ margin: 0, fontWeight: "700", color: "#0f172a", fontSize: "16px" }}>
            Active Incidents
            {incidents.length > 0 && (
              <span style={{ marginLeft: 8, background: "#0d9488", color: "#fff", borderRadius: 999, padding: "2px 9px", fontSize: 12 }}>
                {incidents.length}
              </span>
            )}
          </h6>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: "7px 12px", border: "1px solid #e2e8f0", borderRadius: "8px", fontSize: "13px", outline: "none", width: "180px" }}
            />
            {["All", "HIGH", "MEDIUM", "LOW"].map((f) => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: "6px 14px", borderRadius: "999px", border: "1px solid #e2e8f0",
                fontSize: "13px", cursor: "pointer", fontWeight: "500",
                background: filter === f ? "#0d9488" : "#fff",
                color: filter === f ? "#fff" : "#64748b",
              }}>
                {f === "All" ? "All" : f.charAt(0) + f.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
          <thead>
            <tr style={{ background: "#f8fafc" }}>
              {["ID", "Name", "Vehicle", "Reported At", "Location", "Severity", "Status", "Action"].map((h) => (
                <th key={h} style={{ padding: "12px 20px", textAlign: "left", fontSize: "12px", fontWeight: "600", color: "#64748b", borderBottom: "1px solid #f1f5f9" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: "40px 20px", textAlign: "center", color: "#94a3b8", fontSize: 14 }}>
                  {connected ? "No accidents detected yet — monitoring live 🟢" : "⚠️ Not connected to server"}
                </td>
              </tr>
            ) : filtered.map((inc) => {
              const sev = getSeverityColor(inc.severity);
              return (
                <tr
                  key={inc.mongoId || inc.id}
                  style={{ borderBottom: "1px solid #f1f5f9", cursor: "pointer" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                  onMouseLeave={e => e.currentTarget.style.background = "#fff"}
                  onClick={() => navigate(`/incident/${inc.mongoId}`)}
                >
                  <td style={{ padding: "14px 20px", fontWeight: "700", color: "#0f172a" }}>{inc.id}</td>
                  <td style={{ padding: "14px 20px", color: "#0f172a", fontWeight: 500 }}>{inc.name || "—"}</td>
                  <td style={{ padding: "14px 20px", color: "#475569", fontFamily: "monospace", fontSize: 13 }}>{inc.vehicle_number || "—"}</td>
                  <td style={{ padding: "14px 20px" }}>
                    <div style={{ fontWeight: "500", color: "#0f172a" }}>{inc.time}</div>
                    <div style={{ fontSize: "12px", color: "#94a3b8" }}>{inc.date}</div>
                  </td>
                  <td style={{ padding: "14px 20px", color: "#475569" }}>
                    <div>{inc.location}</div>
                    <div style={{ fontSize: "12px", color: "#94a3b8" }}>Distance: {inc.distance}</div>
                  </td>
                  <td style={{ padding: "14px 20px" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 12px", borderRadius: "999px", background: sev.bg, color: sev.color, fontSize: "12px", fontWeight: "700" }}>
                      <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: sev.color, display: "inline-block" }} />
                      {inc.severity}
                    </span>
                  </td>
                  <td style={{ padding: "14px 20px" }}>
                    <button style={{ ...getStatusStyle(inc.status), padding: "6px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>
                      {inc.status}
                    </button>
                  </td>
                  <td style={{ padding: "14px 20px" }}>
                    {inc.status === "Unclaimed" ? (
                      <button
                        onClick={(e) => handleClaim(inc.mongoId, e)}
                        disabled={claimingId === inc.mongoId}
                        style={{ padding: "6px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: "600", cursor: "pointer", background: "#0d9488", color: "#fff", border: "none", opacity: claimingId === inc.mongoId ? 0.6 : 1 }}
                      >
                        {claimingId === inc.mongoId ? "Claiming..." : "Claim"}
                      </button>
                    ) : inc.status === "Claimed" ? (
                      <button style={{ padding: "6px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: "600", background: "#22c55e", color: "#fff", border: "none", cursor: "default" }}>
                        ✓ Claimed
                      </button>
                    ) : (
                      <button style={{ padding: "6px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: "600", background: "#94a3b8", color: "#fff", border: "none", cursor: "default" }}>
                        Resolved
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", padding: "12px 20px", borderTop: "1px solid #f1f5f9" }}>
          <span style={{ fontSize: "13px", color: "#94a3b8" }}>
            Showing {filtered.length} of {incidents.length} incidents
          </span>
        </div>
      </div>

      {showDetailModal && selectedIncident && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}
          onClick={() => setShowDetailModal(false)}
        >
          <div
            style={{ background: "#fff", borderRadius: 16, width: 440, overflow: "hidden" }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: "20px 24px", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#0f172a" }}>Incident Details</div>
                <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>ID: {selectedIncident.id}</div>
              </div>
              <button onClick={() => setShowDetailModal(false)} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#94a3b8" }}>×</button>
            </div>

            <div style={{ padding: "20px 24px" }}>
              <div style={{ display: "flex", gap: 12, padding: "14px 16px", background: "#f8fafc", borderRadius: 10, marginBottom: 16 }}>
                <div style={{ width: 42, height: 42, borderRadius: "50%", background: "#f0fdfa", color: "#0d9488", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 15, flexShrink: 0 }}>
                  {selectedIncident.name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "?"}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15, color: "#0f172a" }}>{selectedIncident.name || "Unknown"}</div>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>Accident Victim</div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column" }}>
                {[
                  { label: "Vehicle Number", value: selectedIncident.vehicle_number || "—" },
                  { label: "Phone Number", value: selectedIncident.phone_number || "—" },
                  { label: "Location", value: selectedIncident.location },
                  { label: "Reported At", value: `${selectedIncident.time}, ${selectedIncident.date}` },
                  { label: "Probability", value: selectedIncident.probability ? `${(selectedIncident.probability * 100).toFixed(1)}%` : "—" },
                ].map(({ label, value }) => (
                  <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "11px 0", borderBottom: "1px solid #f1f5f9" }}>
                    <span style={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}>{label}</span>
                    <span style={{ fontSize: 13, color: "#0f172a", fontWeight: 600 }}>{value}</span>
                  </div>
                ))}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "11px 0" }}>
                  <span style={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}>Severity</span>
                  <span style={{
                    padding: "4px 12px", borderRadius: 999, fontSize: 12, fontWeight: 700,
                    background: selectedIncident.severity === "HIGH" ? "#fef2f2" : selectedIncident.severity === "MEDIUM" ? "#fffbeb" : "#f0fdf4",
                    color: selectedIncident.severity === "HIGH" ? "#ef4444" : selectedIncident.severity === "MEDIUM" ? "#f59e0b" : "#22c55e"
                  }}>
                    {selectedIncident.severity}
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                <button
                  onClick={() => setShowDetailModal(false)}
                  style={{ flex: 1, padding: "10px 0", borderRadius: 8, border: "1px solid #e2e8f0", background: "#fff", color: "#64748b", fontWeight: 600, fontSize: 14, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  onClick={confirmClaim}
                  disabled={claimingId === selectedIncident.mongoId}
                  style={{ flex: 1, padding: "10px 0", borderRadius: 8, border: "none", background: "#0d9488", color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", opacity: claimingId === selectedIncident.mongoId ? 0.6 : 1 }}
                >
                  {claimingId === selectedIncident.mongoId ? "Claiming..." : "Confirm & Dispatch"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}