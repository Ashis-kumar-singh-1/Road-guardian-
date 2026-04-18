import { useEffect, useState } from "react";
import axiosClient from "../services/axiosClient";

function Patients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPatients() {
      try {
        const res = await axiosClient.get("/patients");
        setPatients(res.data);
      } catch (err) {
        console.error(err);
        setPatients([]);
      } finally {
        setLoading(false);
      }
    }
    fetchPatients();
  }, []);

  const filtered = patients.filter((p) => {
    const matchSearch =
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.hospital?.name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const recovered = patients.filter((p) => p.status === "recovered").length;
  const critical = patients.filter((p) => p.severity > 50).length;
  const inTreatment = patients.filter((p) => p.status === "treatment").length;

  return (
    <>
      <style>{`
        .pt-wrap * { box-sizing: border-box; }
        .pt-wrap { font-family: sans-serif; color: #0f172a; }
        .pt-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 24px; }
        .pt-stat { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px 20px; position: relative; overflow: hidden; }
        .pt-stat-icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 17px; margin-bottom: 12px; }
        .pt-stat-label { font-size: 12px; color: #94a3b8; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px; }
        .pt-stat-value { font-size: 30px; font-weight: 700; line-height: 1; color: #0f172a; }
        .pt-stat-accent { position: absolute; top: 0; right: 0; width: 60px; height: 60px; border-radius: 0 14px 0 60px; opacity: 0.08; }
        .pt-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden; }
        .pt-card-header { display: flex; align-items: center; justify-content: space-between; padding: 18px 22px; border-bottom: 1px solid #f1f5f9; flex-wrap: wrap; gap: 12px; }
        .pt-card-title { font-size: 15px; font-weight: 700; margin: 0; }
        .pt-controls { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .pt-search { padding: 7px 14px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 13px; outline: none; width: 200px; color: #0f172a; }
        .pt-search:focus { border-color: #0d9488; }
        .pt-filter-btn { padding: 6px 14px; border-radius: 999px; border: 1px solid #e2e8f0; font-size: 12px; font-weight: 600; cursor: pointer; background: #fff; color: #64748b; }
        .pt-filter-btn.active { background: #0d9488; color: #fff; border-color: #0d9488; }
        .pt-table { width: 100%; border-collapse: collapse; font-size: 14px; }
        .pt-table thead tr { background: #f8fafc; }
        .pt-table th { padding: 11px 20px; text-align: left; font-size: 11px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.6px; border-bottom: 1px solid #f1f5f9; }
        .pt-table tbody tr { border-bottom: 1px solid #f8fafc; }
        .pt-table tbody tr:hover { background: #f8fafc; }
        .pt-table td { padding: 14px 20px; color: #334155; vertical-align: middle; }
        .pt-name { font-weight: 600; color: #0f172a; display: flex; align-items: center; gap: 10px; }
        .pt-avatar { width: 34px; height: 34px; border-radius: 50%; background: #f0fdfa; color: #0d9488; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; flex-shrink: 0; }
        .pt-sev-bar { display: flex; align-items: center; gap: 8px; }
        .pt-sev-bg { flex: 1; height: 6px; background: #f1f5f9; border-radius: 99px; overflow: hidden; min-width: 60px; }
        .pt-sev-fill { height: 100%; border-radius: 99px; }
        .pt-sev-val { font-size: 12px; color: #475569; width: 28px; text-align: right; flex-shrink: 0; }
        .pt-badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; }
        .pt-badge-dot { width: 6px; height: 6px; border-radius: 50%; }
        .badge-recovered { background: #f0fdf4; color: #16a34a; }
        .badge-recovered .pt-badge-dot { background: #16a34a; }
        .badge-critical { background: #fef2f2; color: #ef4444; }
        .badge-critical .pt-badge-dot { background: #ef4444; }
        .badge-treatment { background: #fffbeb; color: #f59e0b; }
        .badge-treatment .pt-badge-dot { background: #f59e0b; }
        .pt-footer { display: flex; justify-content: space-between; align-items: center; padding: 14px 22px; border-top: 1px solid #f1f5f9; font-size: 13px; color: #94a3b8; }
        .pt-empty { text-align: center; padding: 60px 20px; color: #94a3b8; font-size: 14px; }
        .claim-btn { background: #0d9488; color: #fff; border: none; padding: 5px 12px; border-radius: 6px; font-size: 11px; font-weight: 600; cursor: pointer; }
        .claim-btn:hover { opacity: 0.8; }
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.45); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .modal-content { background: #fff; border-radius: 16px; max-width: 480px; width: 90%; overflow: hidden; }
        .modal-header { padding: 20px 24px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; }
        .modal-header h3 { margin: 0; font-size: 18px; font-weight: 700; color: #0f172a; }
        .modal-close { background: none; border: none; font-size: 24px; cursor: pointer; color: #94a3b8; }
        .modal-body { padding: 24px; }
        .detail-row { display: flex; justify-content: space-between; align-items: center; padding: 11px 0; border-bottom: 1px solid #f1f5f9; }
        .detail-label { font-size: 13px; color: #64748b; font-weight: 500; }
        .detail-value { font-size: 13px; color: #0f172a; font-weight: 600; }
      `}</style>

      <div className="pt-wrap">
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 26, fontWeight: 700, margin: 0 }}>Patients</h3>
          <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 2 }}>{patients.length} patients across all facilities</div>
        </div>

 <div className="pt-stats">

  <div className="pt-stat">
    <div className="pt-stat-icon" style={{ background: "#f0fdfa" }}>
      <img src="/user (1).svg" alt="patients" style={{ width: "20px" }} />
    </div>
    <div className="pt-stat-label">Total Patients</div>
    <div className="pt-stat-value">{patients.length}</div>
    <div className="pt-stat-accent" style={{ background: "#0d9488" }} />
  </div>

  <div className="pt-stat">
    <div className="pt-stat-icon" style={{ background: "#f0fdf4" }}>
      <img src="/recovery-svgrepo-com.svg" alt="recovered" style={{ width: "20px" }} />
    </div>
    <div className="pt-stat-label">Recovered</div>
    <div className="pt-stat-value" style={{ color: "#16a34a" }}>{recovered}</div>
    <div className="pt-stat-accent" style={{ background: "#16a34a" }} />
  </div>

  <div className="pt-stat">
    <div className="pt-stat-icon" style={{ background: "#fef2f2" }}>
      <img src="/critical-svgrepo-com.svg" alt="critical" style={{ width: "20px" }} />
    </div>
    <div className="pt-stat-label">Critical</div>
    <div className="pt-stat-value" style={{ color: "#ef4444" }}>{critical}</div>
    <div className="pt-stat-accent" style={{ background: "#ef4444" }} />
  </div>

  <div className="pt-stat">
    <div className="pt-stat-icon" style={{ background: "#fffbeb" }}>
      <img src="/catholic-hospital-building-svgrepo-com.svg" alt="treatment" style={{ width: "20px" }} />
    </div>
    <div className="pt-stat-label">In Treatment</div>
    <div className="pt-stat-value" style={{ color: "#f59e0b" }}>{inTreatment}</div>
    <div className="pt-stat-accent" style={{ background: "#f59e0b" }} />
  </div>

</div>

        <div className="pt-card">
          <div className="pt-card-header">
            <h5 className="pt-card-title">
              Patient List
              {patients.length > 0 && (
                <span style={{ marginLeft: 8, background: "#0d9488", color: "#fff", borderRadius: 999, padding: "2px 9px", fontSize: 12 }}>
                  {patients.length}
                </span>
              )}
            </h5>
            <div className="pt-controls">
              <input
                className="pt-search"
                type="text"
                placeholder="Search name or hospital..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {["All", "recovered", "critical", "treatment"].map((f) => (
                <button
                  key={f}
                  className={`pt-filter-btn ${filterStatus === f ? "active" : ""}`}
                  onClick={() => setFilterStatus(f)}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <table className="pt-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Age</th>
                <th>Severity</th>
                <th>Hospital</th>
                <th>Status</th>
                <th>Claim Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6}><div className="pt-empty">Loading patients...</div></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6}><div className="pt-empty">No patients found</div></td></tr>
              ) : filtered.map((p) => {
                const sevColor = p.severity > 70 ? "#ef4444" : p.severity > 40 ? "#f59e0b" : "#22c55e";
                const badgeClass = p.status === "recovered" ? "badge-recovered" : p.severity > 50 ? "badge-critical" : "badge-treatment";
                const initials = p.name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "?";
                return (
                  <tr key={p._id}>
                    <td>
                      <div className="pt-name">
                        <div className="pt-avatar">{initials}</div>
                        {p.name}
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: "#475569" }}>{p.age ? `${p.age} yrs` : "—"}</td>
                    <td>
                      <div className="pt-sev-bar">
                        <div className="pt-sev-bg">
                          <div className="pt-sev-fill" style={{ width: `${p.severity}%`, background: sevColor }} />
                        </div>
                        <span className="pt-sev-val">{p.severity}</span>
                      </div>
                    </td>
                    <td style={{ color: "#475569" }}> {p.hospital?.name ?? "—"}</td>
                    <td>
                      <span className={`pt-badge ${badgeClass}`}>
                        <span className="pt-badge-dot" />
                        {p.status}
                      </span>
                    </td>
                    <td>
                      {p.accidentId ? (
                        <button
                          className="claim-btn"
                          onClick={() => { setSelectedClaim(p); setShowClaimModal(true); }}
                        >
                          View Claim
                        </button>
                      ) : (
                        <span style={{ color: "#94a3b8", fontSize: 12 }}>No claim</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="pt-footer">
            <span>Showing {filtered.length} of {patients.length} patients</span>
            <span style={{ color: "#0d9488", fontWeight: 600, fontSize: 12 }}>
              ✅ {recovered} Recovered · 🚨 {critical} Critical
            </span>
          </div>
        </div>
      </div>

      {showClaimModal && selectedClaim && (
        <div className="modal-overlay" onClick={() => setShowClaimModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Patient Details</h3>
              <button className="modal-close" onClick={() => setShowClaimModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div style={{ display: "flex", gap: 12, padding: "14px 16px", background: "#f8fafc", borderRadius: 10, marginBottom: 16 }}>
                <div style={{ width: 42, height: 42, borderRadius: "50%", background: "#f0fdfa", color: "#0d9488", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 15, flexShrink: 0 }}>
                  {selectedClaim.name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "?"}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15, color: "#0f172a" }}>{selectedClaim.name}</div>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>Accident Victim</div>
                </div>
              </div>

              {[
                { label: "Vehicle Number", value: selectedClaim.vehicle_number || "—" },
                { label: "Phone Number", value: selectedClaim.phone_number || "—" },
                { label: "Location", value: selectedClaim.location || "—" },
                { label: "Incident ID", value: selectedClaim.accidentId || "—" },
                { label: "Ambulance ID", value: selectedClaim.ambulanceId || "—" },
                { label: "Claimed At", value: selectedClaim.claimedAt ? new Date(selectedClaim.claimedAt).toLocaleString() : "—" },
                { label: "Response Time", value: selectedClaim.responseTime || "—" },
                { label: "Hospital Arrival", value: selectedClaim.hospitalArrival ? new Date(selectedClaim.hospitalArrival).toLocaleString() : "—" },
                { label: "Hospital", value: selectedClaim.hospital?.name || "—" },
              ].map(({ label, value }) => (
                <div key={label} className="detail-row">
                  <span className="detail-label">{label}</span>
                  <span className="detail-value">{value}</span>
                </div>
              ))}

              <div style={{ marginTop: 4 }} className="detail-row">
                <span className="detail-label">Status</span>
                <span className={`pt-badge ${selectedClaim.status === "recovered" ? "badge-recovered" : selectedClaim.severity > 50 ? "badge-critical" : "badge-treatment"}`}>
                  <span className="pt-badge-dot" />
                  {selectedClaim.status}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Patients;