import { useEffect, useState } from "react";
import axiosClient from "../services/axiosClient";

function Hospitals() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCity, setFilterCity] = useState("All");

  async function getHospitals() {
    try {
      setLoading(true);
      const res = await axiosClient.get("/hospitals");
      setHospitals(res.data);
    } catch (err) {
      console.log(err);
      setHospitals([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getHospitals();
  }, []);

  // Get unique cities for filter
  const cities = ["All", ...new Set(hospitals.map(h => h.city).filter(Boolean))];

  // Filter hospitals based on search and city
  const filteredHospitals = hospitals.filter(h => {
    const matchSearch = h.hospital_name?.toLowerCase().includes(search.toLowerCase()) ||
                       h.city?.toLowerCase().includes(search.toLowerCase()) ||
                       h.email?.toLowerCase().includes(search.toLowerCase());
    const matchCity = filterCity === "All" || h.city === filterCity;
    return matchSearch && matchCity;
  });

  // Calculate statistics
  const totalHospitals = hospitals.length;
  const activeHospitals = hospitals.filter(h => h.isActive !== false).length;
  const totalCities = [...new Set(hospitals.map(h => h.city).filter(Boolean))].length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        
        .hosp-wrap * {
          box-sizing: border-box;
        }
        
        .hosp-wrap {
          font-family: 'DM Sans', sans-serif;
          color: #0f172a;
          background: #f8fafc;
          min-height: 100vh;
          padding: 24px;
        }
        
        /* Header Styles */
        .hosp-header {
          margin-bottom: 28px;
        }
        
        .hosp-title {
          font-size: 28px;
          font-weight: 700;
          letter-spacing: -0.5px;
          margin: 0 0 6px 0;
          color: #0f172a;
        }
        
        .hosp-subtitle {
          font-size: 14px;
          color: #64748b;
          margin: 0;
        }
        
        /* Stats Grid */
        .hosp-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-bottom: 28px;
        }
        
        .hosp-stat-card {
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 20px 24px;
          transition: all 0.2s ease;
          position: relative;
          overflow: hidden;
        }
        
        .hosp-stat-card:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          transform: translateY(-2px);
        }
        
        .hosp-stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          margin-bottom: 16px;
        }
        
        .hosp-stat-label {
          font-size: 13px;
          color: #64748b;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
        }
        
        .hosp-stat-value {
          font-size: 32px;
          font-weight: 700;
          font-family: 'DM Mono', monospace;
          color: #0f172a;
          line-height: 1;
        }
        
        .hosp-stat-accent {
          position: absolute;
          top: 0;
          right: 0;
          width: 80px;
          height: 80px;
          border-radius: 0 16px 0 80px;
          opacity: 0.08;
        }
        
        /* Controls */
        .hosp-controls {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }
        
        .hosp-search {
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
          max-width: 400px;
        }
        
        .hosp-search-input {
          flex: 1;
          padding: 10px 16px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          outline: none;
          transition: all 0.2s;
          background: #fff;
        }
        
        .hosp-search-input:focus {
          border-color: #0d9488;
          box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.1);
        }
        
        .hosp-filter {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        
        .hosp-filter-label {
          font-size: 13px;
          color: #64748b;
          font-weight: 500;
        }
        
        .hosp-filter-btn {
          padding: 6px 14px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          background: #fff;
          color: #64748b;
          transition: all 0.2s;
        }
        
        .hosp-filter-btn:hover {
          background: #f1f5f9;
        }
        
        .hosp-filter-btn.active {
          background: #0d9488;
          color: #fff;
          border-color: #0d9488;
        }
        
        /* Table Styles */
        .hosp-table-container {
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
        }
        
        .hosp-table {
          width: 100%;
          border-collapse: collapse;
        }
        
        .hosp-table thead {
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
        }
        
        .hosp-table th {
          padding: 16px 20px;
          text-align: left;
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .hosp-table td {
          padding: 16px 20px;
          border-bottom: 1px solid #f1f5f9;
          font-size: 14px;
          color: #334155;
        }
        
        .hosp-table tbody tr {
          transition: background 0.15s;
          cursor: pointer;
        }
        
        .hosp-table tbody tr:hover {
          background: #f8fafc;
        }
        
        .hosp-table tbody tr:last-child td {
          border-bottom: none;
        }
        
        /* Hospital Info */
        .hosp-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        
        .hosp-avatar {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          font-weight: 600;
          flex-shrink: 0;
        }
        
        .hosp-details {
          display: flex;
          flex-direction: column;
        }
        
        .hosp-name {
          font-weight: 600;
          color: #0f172a;
          margin-bottom: 4px;
        }
        
        .hosp-email {
          font-size: 12px;
          color: #94a3b8;
        }
        
        /* Badge Styles */
        .badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
        }
        
        .badge-active {
          background: #f0fdf4;
          color: #16a34a;
        }
        
        .badge-active::before {
          content: "●";
          font-size: 8px;
        }
        
        .badge-inactive {
          background: #f1f5f9;
          color: #64748b;
        }
        
        .badge-inactive::before {
          content: "●";
          font-size: 8px;
        }
        
        /* Location Chip */
        .location-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          background: #f1f5f9;
          border-radius: 6px;
          font-size: 12px;
          color: #475569;
        }
        
        /* Loading State */
        .hosp-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 60px;
          text-align: center;
        }
        
        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #e2e8f0;
          border-top-color: #0d9488;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        /* Empty State */
        .hosp-empty {
          text-align: center;
          padding: 60px 20px;
          color: #94a3b8;
        }
        
        .hosp-empty-icon {
          font-size: 48px;
          margin-bottom: 16px;
        }
        
        /* Responsive */
        @media (max-width: 768px) {
          .hosp-stats {
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
          }
          
          .hosp-table th,
          .hosp-table td {
            padding: 12px 16px;
          }
          
          .hosp-info {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>

      <div className="hosp-wrap">
        {/* Header */}
        <div className="hosp-header">
          <h1 className="hosp-title">Healthcare Facilities</h1>
          <p className="hosp-subtitle">Manage and monitor all registered hospitals in the network</p>
        </div>

        {/* Statistics Cards */}
<div className="hosp-stats">
  <div className="hosp-stat-card">
    <div className="hosp-stat-icon" style={{ background: "#e0f2fe", color: "#0284c7" }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21h18M6 21V7l6-4 6 4v14"/>
        <path d="M10 21v-4h4v4"/>
        <path d="M10 11h1m2 0h1m-4-3h1m2 0h1"/>
      </svg>
    </div>
    <div className="hosp-stat-label">Total Hospitals</div>
    <div className="hosp-stat-value">{totalHospitals}</div>
    <div className="hosp-stat-accent" style={{ background: "#0284c7" }} />
  </div>

  <div className="hosp-stat-card">
    <div className="hosp-stat-icon" style={{ background: "#dcfce7", color: "#16a34a" }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
        <polyline points="16 7 22 7 22 13"/>
      </svg>
    </div>
    <div className="hosp-stat-label">Active Facilities</div>
    <div className="hosp-stat-value">{activeHospitals}</div>
    <div className="hosp-stat-accent" style={{ background: "#16a34a" }} />
  </div>

  <div className="hosp-stat-card">
    <div className="hosp-stat-icon" style={{ background: "#fef3c7", color: "#d97706" }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21h18"/>
        <rect x="5" y="14" width="4" height="7"/>
        <rect x="10" y="10" width="4" height="11"/>
        <rect x="15" y="5" width="4" height="16"/>
      </svg>
    </div>
    <div className="hosp-stat-label">Cities Covered</div>
    <div className="hosp-stat-value">{totalCities}</div>
    <div className="hosp-stat-accent" style={{ background: "#d97706" }} />
  </div>

  <div className="hosp-stat-card">
    <div className="hosp-stat-icon" style={{ background: "#f1f5f9", color: "#475569" }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9"/>
        <path d="M12 3v9l5 3"/>
      </svg>
    </div>
    <div className="hosp-stat-label">Coverage Rate</div>
    <div className="hosp-stat-value">{Math.round((activeHospitals / totalHospitals) * 100)}%</div>
    <div className="hosp-stat-accent" style={{ background: "#475569" }} />
  </div>
</div>

        {/* Search and Filter Controls */}
        <div className="hosp-controls">
          <div className="hosp-search">
            <input
              type="text"
              className="hosp-search-input"
              placeholder=" Search by name, city, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="hosp-filter">
            <span className="hosp-filter-label">Filter by city:</span>
            {cities.map(city => (
              <button
                key={city}
                className={`hosp-filter-btn ${filterCity === city ? "active" : ""}`}
                onClick={() => setFilterCity(city)}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        {/* Hospitals Table */}
        <div className="hosp-table-container">
          {loading ? (
            <div className="hosp-loading">
              <div className="spinner" />
            </div>
          ) : filteredHospitals.length === 0 ? (
            <div className="hosp-empty">
              <div className="hosp-empty-icon"></div>
              <p>No hospitals found matching your criteria</p>
              <p style={{ fontSize: "13px", marginTop: "8px" }}>
                Try adjusting your search or filter settings
              </p>
            </div>
          ) : (
            <table className="hosp-table">
              <thead>
                <tr>
                  <th>Hospital</th>
                  <th>Location</th>
                  <th>Contact</th>
                  <th>Coordinates</th>
                  <th>Status</th>
                  <th>Registered On</th>
                </tr>
              </thead>
              <tbody>
                {filteredHospitals.map((hospital) => {
                  const initials = hospital.hospital_name
                    ?.split(" ")
                    .map(word => word[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase() || "H";
                  
                  const registeredDate = new Date(hospital.createdAt);
                  const isActive = hospital.isActive !== false;
                  
                  return (
                    <tr key={hospital._id}>
                      <td>
                        <div className="hosp-info">
                          <div className="hosp-avatar">
                            {initials}
                          </div>
                          <div className="hosp-details">
                            <div className="hosp-name">{hospital.hospital_name}</div>
                            <div className="hosp-email">{hospital.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="location-chip">
                           {hospital.city || "N/A"}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: "13px" }}>
                           {hospital.contact_number || "N/A"}
                        </div>
                      </td>
                      <td>
                        {hospital.latitude && hospital.longitude ? (
                          <div style={{ fontSize: "12px", fontFamily: "monospace" }}>
                            {hospital.latitude.toFixed(4)}°, {hospital.longitude.toFixed(4)}°
                          </div>
                        ) : (
                          <span style={{ color: "#94a3b8", fontSize: "12px" }}>Not set</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${isActive ? "badge-active" : "badge-inactive"}`}>
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontSize: "13px" }}>
                          {registeredDate.toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric"
                          })}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer with info */}
        {!loading && filteredHospitals.length > 0 && (
          <div style={{
            marginTop: "16px",
            padding: "12px 20px",
            background: "#fff",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "13px",
            color: "#64748b"
          }}>
            <span>
              Showing {filteredHospitals.length} of {hospitals.length} hospitals
            </span>
            <span>
              Last updated: {new Date().toLocaleTimeString()}
            </span>
          </div>
        )}
      </div>
    </>
  );
}

export default Hospitals;