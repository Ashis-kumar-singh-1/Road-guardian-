import { useEffect, useState, useRef } from "react";
import axiosClient from "../services/axiosClient";

// ── tiny Chart.js loader ──────────────────────────────────────────────────────
function useChartJs(cb, deps) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return;
    let chart;
    if (window.Chart) {
      chart = cb(ref.current);
    } else {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js";
      s.onload = () => { chart = cb(ref.current); };
      document.head.appendChild(s);
    }
    return () => chart?.destroy();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

export default function Analytics() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCity, setFilterCity] = useState("All");

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await axiosClient.get("/hospitals");
        setHospitals(res.data || []);
      } catch {
        setHospitals([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── derived data ──────────────────────────────────────────────────────────
  const cities = ["All", ...new Set(hospitals.map(h => h.city).filter(Boolean))];
  const filtered = hospitals.filter(h => {
    const q = search.toLowerCase();
    const matchQ = !q || h.hospital_name?.toLowerCase().includes(q) ||
      h.city?.toLowerCase().includes(q) || h.email?.toLowerCase().includes(q);
    const matchCity = filterCity === "All" || h.city === filterCity;
    return matchQ && matchCity;
  });

  const totalHospitals = hospitals.length;
  const activeCount = hospitals.filter(h => h.isActive !== false).length;
  const inactiveCount = totalHospitals - activeCount;
  const cityCount = new Set(hospitals.map(h => h.city).filter(Boolean)).size;
  const coverageRate = totalHospitals ? Math.round((activeCount / totalHospitals) * 100) : 0;

  // city distribution for bar chart
  const cityMap = {};
  hospitals.forEach(h => { if (h.city) cityMap[h.city] = (cityMap[h.city] || 0) + 1; });
  const cityLabels = Object.keys(cityMap);
  const cityData = Object.values(cityMap);

  // monthly registrations
  const monthMap = {};
  hospitals.forEach(h => {
    if (h.createdAt) {
      const d = new Date(h.createdAt);
      const key = d.toLocaleString("en-US", { month: "short", year: "2-digit" });
      monthMap[key] = (monthMap[key] || 0) + 1;
    }
  });
  const monthLabels = Object.keys(monthMap);
  const monthData = Object.values(monthMap);

  // ── charts ────────────────────────────────────────────────────────────────
  const barRef = useChartJs(canvas => {
    return new window.Chart(canvas, {
      type: "bar",
      data: {
        labels: cityLabels.length ? cityLabels : ["No data"],
        datasets: [{
          label: "Hospitals",
          data: cityData.length ? cityData : [0],
          backgroundColor: "#0ea5e9",
          borderRadius: 6,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: v => ` ${v.raw} hospital${v.raw !== 1 ? "s" : ""}` } } },
        scales: {
          x: { grid: { display: false }, ticks: { color: "#94a3b8", font: { size: 12 } }, border: { display: false } },
          y: { grid: { color: "#f1f5f9" }, ticks: { color: "#94a3b8", font: { size: 12 }, stepSize: 1 }, border: { display: false } },
        },
      },
    });
  }, [hospitals]);

  const lineRef = useChartJs(canvas => {
    return new window.Chart(canvas, {
      type: "line",
      data: {
        labels: monthLabels.length ? monthLabels : ["No data"],
        datasets: [{
          label: "Registrations",
          data: monthData.length ? monthData : [0],
          borderColor: "#6366f1",
          backgroundColor: "rgba(99,102,241,0.08)",
          tension: 0.4,
          fill: true,
          pointBackgroundColor: "#6366f1",
          pointRadius: 5,
          pointHoverRadius: 7,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: "#94a3b8", font: { size: 12 } }, border: { display: false } },
          y: { grid: { color: "#f1f5f9" }, ticks: { color: "#94a3b8", font: { size: 12 }, stepSize: 1 }, border: { display: false } },
        },
      },
    });
  }, [hospitals]);

  const doughnutRef = useChartJs(canvas => {
    return new window.Chart(canvas, {
      type: "doughnut",
      data: {
        labels: ["Active", "Inactive"],
        datasets: [{
          data: [activeCount || 0, inactiveCount || 0],
          backgroundColor: ["#10b981", "#e2e8f0"],
          borderWidth: 0,
          hoverOffset: 4,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: "72%",
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: v => ` ${v.raw} ${v.label}` } } },
      },
    });
  }, [hospitals]);

  // ── render ────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

        .an * { box-sizing: border-box; margin: 0; padding: 0; }
        .an {
          font-family: 'Sora', sans-serif;
          background: #f0f4f8;
          min-height: 100vh;
          padding: 28px 32px;
          color: #0f172a;
        }

        /* ── page header ── */
        .an-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 28px;
          flex-wrap: wrap;
          gap: 12px;
        }
        .an-title { font-size: 26px; font-weight: 700; letter-spacing: -.5px; color: #0f172a; }
        .an-sub { font-size: 13px; color: #64748b; margin-top: 4px; font-weight: 400; }
        .an-badge {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 6px 14px; background: #fff; border: 1px solid #e2e8f0;
          border-radius: 99px; font-size: 13px; font-weight: 500; color: #334155;
        }
        .an-badge-dot { width: 7px; height: 7px; background: #10b981; border-radius: 50%; }

        /* ── stat cards ── */
        .an-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }
        .an-stat {
          background: #fff;
          border: 1px solid #e8edf3;
          border-radius: 16px;
          padding: 20px 22px;
          position: relative;
          overflow: hidden;
          transition: box-shadow .2s, transform .2s;
        }
        .an-stat:hover { box-shadow: 0 8px 24px rgba(0,0,0,.07); transform: translateY(-2px); }
        .an-stat-icon {
          width: 44px; height: 44px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 14px;
        }
        .an-stat-label { font-size: 11px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: .8px; margin-bottom: 6px; }
        .an-stat-val { font-size: 30px; font-weight: 700; font-family: 'JetBrains Mono', monospace; color: #0f172a; line-height: 1; }
        .an-stat-bar {
          position: absolute; bottom: 0; left: 0; right: 0; height: 3px; border-radius: 0 0 16px 16px;
        }

        /* ── charts row ── */
        .an-charts {
          display: grid;
          grid-template-columns: 1fr 1fr 280px;
          gap: 16px;
          margin-bottom: 24px;
        }
        .an-card {
          background: #fff;
          border: 1px solid #e8edf3;
          border-radius: 16px;
          padding: 20px 22px;
        }
        .an-card-title {
          font-size: 14px; font-weight: 600; color: #0f172a; margin-bottom: 4px;
        }
        .an-card-sub {
          font-size: 12px; color: #94a3b8; margin-bottom: 16px;
        }
        .an-chart-wrap { position: relative; height: 180px; }

        /* doughnut center */
        .an-donut-wrap {
          position: relative; height: 160px; margin-bottom: 12px;
        }
        .an-donut-center {
          position: absolute; inset: 0;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          pointer-events: none;
        }
        .an-donut-pct { font-size: 22px; font-weight: 700; font-family: 'JetBrains Mono', monospace; color: #0f172a; }
        .an-donut-lbl { font-size: 10px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: .6px; }
        .an-legend { display: flex; gap: 16px; flex-wrap: wrap; }
        .an-legend-item { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #64748b; }
        .an-legend-dot { width: 9px; height: 9px; border-radius: 3px; flex-shrink: 0; }

        /* ── controls ── */
        .an-controls {
          display: flex; align-items: center; gap: 12px; margin-bottom: 16px; flex-wrap: wrap;
        }
        .an-search-wrap {
          flex: 1; min-width: 200px; max-width: 340px; position: relative;
        }
        .an-search-ico {
          position: absolute; left: 12px; top: 50%; transform: translateY(-50%);
          color: #94a3b8; pointer-events: none; width: 15px; height: 15px;
        }
        .an-search {
          width: 100%; padding: 9px 14px 9px 36px;
          border: 1px solid #e2e8f0; border-radius: 10px;
          font-size: 13px; font-family: 'Sora', sans-serif;
          outline: none; background: #fff; color: #0f172a;
          transition: border-color .2s, box-shadow .2s;
        }
        .an-search:focus { border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99,102,241,.12); }
        .an-filters { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
        .an-filter-lbl { font-size: 12px; color: #94a3b8; font-weight: 500; }
        .an-chip {
          padding: 5px 13px; border-radius: 8px; border: 1px solid #e2e8f0;
          font-size: 12px; font-weight: 500; cursor: pointer; background: #fff;
          color: #64748b; transition: all .15s; font-family: 'Sora', sans-serif;
        }
        .an-chip:hover { background: #f8fafc; }
        .an-chip.on { background: #6366f1; color: #fff; border-color: #6366f1; }

        /* ── table ── */
        .an-table-card {
          background: #fff; border: 1px solid #e8edf3;
          border-radius: 16px; overflow: hidden;
        }
        .an-table { width: 100%; border-collapse: collapse; }
        .an-table thead { background: #f8fafc; }
        .an-table th {
          padding: 13px 20px; text-align: left;
          font-size: 11px; font-weight: 600; color: #94a3b8;
          text-transform: uppercase; letter-spacing: .6px;
          border-bottom: 1px solid #f1f5f9;
        }
        .an-table td { padding: 14px 20px; border-bottom: 1px solid #f8fafc; font-size: 13px; color: #334155; }
        .an-table tbody tr { transition: background .12s; cursor: default; }
        .an-table tbody tr:hover { background: #fafbff; }
        .an-table tbody tr:last-child td { border-bottom: none; }

        .an-hosp-row { display: flex; align-items: center; gap: 11px; }
        .an-avatar {
          width: 38px; height: 38px; border-radius: 10px;
          background: linear-gradient(135deg,#6366f1,#4f46e5);
          color: #fff; display: flex; align-items: center; justify-content: center;
          font-size: 13px; font-weight: 700; flex-shrink: 0;
        }
        .an-hname { font-weight: 600; color: #0f172a; font-size: 13px; margin-bottom: 2px; }
        .an-hemail { font-size: 11px; color: #94a3b8; }

        .an-city-pill {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 4px 10px; background: #f1f5f9; border-radius: 6px;
          font-size: 12px; color: #475569;
        }
        .an-mono { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #64748b; }
        .an-badge-status {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 4px 11px; border-radius: 7px; font-size: 12px; font-weight: 600;
        }
        .an-badge-status.active { background: #f0fdf4; color: #15803d; }
        .an-badge-status.inactive { background: #f8fafc; color: #94a3b8; }
        .an-status-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }

        /* ── footer ── */
        .an-footer {
          margin-top: 14px; padding: 11px 18px;
          background: #fff; border: 1px solid #e8edf3; border-radius: 12px;
          display: flex; justify-content: space-between; align-items: center;
          font-size: 12px; color: #94a3b8;
        }

        /* ── loading / empty ── */
        .an-loading { display: flex; align-items: center; justify-content: center; padding: 60px; }
        .an-spinner {
          width: 36px; height: 36px; border: 3px solid #e2e8f0;
          border-top-color: #6366f1; border-radius: 50%;
          animation: spin .75s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .an-empty { text-align: center; padding: 56px 20px; color: #94a3b8; }
        .an-empty-icon { font-size: 42px; margin-bottom: 12px; }
        .an-empty p { font-size: 14px; }
        .an-empty small { font-size: 12px; margin-top: 6px; display: block; }

        /* ── responsive ── */
        @media (max-width: 1024px) {
          .an-charts { grid-template-columns: 1fr 1fr; }
          .an-charts > :last-child { grid-column: 1 / -1; max-width: 340px; }
        }
        @media (max-width: 768px) {
          .an { padding: 16px; }
          .an-stats { grid-template-columns: repeat(2, 1fr); }
          .an-charts { grid-template-columns: 1fr; }
          .an-charts > :last-child { max-width: 100%; }
          .an-table th:nth-child(4), .an-table td:nth-child(4) { display: none; }
        }
      `}</style>

      <div className="an">
        {/* ── Header ── */}
        <div className="an-header">
          <div>
            <h1 className="an-title">Hospital Analytics</h1>
            <p className="an-sub">Real-time overview of all registered healthcare facilities</p>
          </div>
          <div className="an-badge">
            <span className="an-badge-dot" />
            {loading ? "Loading…" : `${totalHospitals} Hospitals`}
          </div>
        </div>

        {/* ── Stat Cards ── */}
        <div className="an-stats">
          {[
            { label: "Total Hospitals", val: totalHospitals, color: "#0ea5e9", bg: "#e0f2fe", icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 21h18M6 21V7l6-4 6 4v14"/><path d="M10 21v-4h4v4"/><path d="M10 11h1m2 0h1m-4-3h1m2 0h1"/>
              </svg>
            )},
            { label: "Active Facilities", val: activeCount, color: "#10b981", bg: "#dcfce7", icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
            )},
            { label: "Cities Covered", val: cityCount, color: "#f59e0b", bg: "#fef3c7", icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
              </svg>
            )},
            { label: "Coverage Rate", val: coverageRate + "%", color: "#6366f1", bg: "#ede9fe", icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 20V10M12 20V4M6 20v-6"/>
              </svg>
            )},
          ].map(({ label, val, color, bg, icon }) => (
            <div className="an-stat" key={label}>
              <div className="an-stat-icon" style={{ background: bg, color }}>{icon}</div>
              <div className="an-stat-label">{label}</div>
              <div className="an-stat-val">{val}</div>
              <div className="an-stat-bar" style={{ background: color }} />
            </div>
          ))}
        </div>

        {/* ── Charts ── */}
        <div className="an-charts">
          <div className="an-card">
            <div className="an-card-title">Hospitals by City</div>
            <div className="an-card-sub">Distribution across regions</div>
            <div className="an-chart-wrap">
              <canvas ref={barRef} role="img" aria-label="Bar chart showing hospital count by city" />
            </div>
          </div>

          <div className="an-card">
            <div className="an-card-title">Registration Trend</div>
            <div className="an-card-sub">New hospitals over time</div>
            <div className="an-chart-wrap">
              <canvas ref={lineRef} role="img" aria-label="Line chart showing hospital registrations by month" />
            </div>
          </div>

          <div className="an-card">
            <div className="an-card-title">Status Split</div>
            <div className="an-card-sub">Active vs inactive</div>
            <div className="an-donut-wrap">
              <canvas ref={doughnutRef} role="img" aria-label={`Doughnut chart: ${activeCount} active, ${inactiveCount} inactive`} />
              <div className="an-donut-center">
                <span className="an-donut-pct">{coverageRate}%</span>
                <span className="an-donut-lbl">Active</span>
              </div>
            </div>
            <div className="an-legend">
              <div className="an-legend-item"><span className="an-legend-dot" style={{ background: "#10b981" }} />Active ({activeCount})</div>
              <div className="an-legend-item"><span className="an-legend-dot" style={{ background: "#e2e8f0" }} />Inactive ({inactiveCount})</div>
            </div>
          </div>
        </div>

        {/* ── Controls ── */}
        <div className="an-controls">
          <div className="an-search-wrap">
            <svg className="an-search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              className="an-search"
              placeholder="Search by name, city, or email…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="an-filters">
            <span className="an-filter-lbl">City:</span>
            {cities.map(c => (
              <button key={c} className={`an-chip${filterCity === c ? " on" : ""}`} onClick={() => setFilterCity(c)}>{c}</button>
            ))}
          </div>
        </div>

        {/* ── Table ── */}
        <div className="an-table-card">
          {loading ? (
            <div className="an-loading"><div className="an-spinner" /></div>
          ) : filtered.length === 0 ? (
            <div className="an-empty">
              <div className="an-empty-icon">🏥</div>
              <p>No hospitals found</p>
              <small>Try adjusting your search or filters</small>
            </div>
          ) : (
            <table className="an-table">
              <thead>
                <tr>
                  <th>Hospital</th>
                  <th>Location</th>
                  <th>Contact</th>
                  <th>Coordinates</th>
                  <th>Status</th>
                  <th>Registered</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(h => {
                  const initials = (h.hospital_name || "H")
                    .split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
                  const isActive = h.isActive !== false;
                  const date = new Date(h.createdAt).toLocaleDateString("en-US", {
                    year: "numeric", month: "short", day: "numeric",
                  });
                  return (
                    <tr key={h._id}>
                      <td>
                        <div className="an-hosp-row">
                          <div className="an-avatar">{initials}</div>
                          <div>
                            <div className="an-hname">{h.hospital_name}</div>
                            <div className="an-hemail">{h.email || "—"}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className="an-city-pill">📍 {h.city || "N/A"}</span></td>
                      <td><span className="an-mono">📞 {h.contact_number || "—"}</span></td>
                      <td>
                        {h.latitude && h.longitude
                          ? <span className="an-mono">{h.latitude.toFixed(4)}°, {h.longitude.toFixed(4)}°</span>
                          : <span style={{ color: "#cbd5e1", fontSize: 12 }}>Not set</span>}
                      </td>
                      <td>
                        <span className={`an-badge-status ${isActive ? "active" : "inactive"}`}>
                          <span className="an-status-dot" />
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td><span className="an-mono">{date}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* ── Footer ── */}
        {!loading && filtered.length > 0 && (
          <div className="an-footer">
            <span>Showing <strong style={{ color: "#0f172a" }}>{filtered.length}</strong> of {hospitals.length} hospitals</span>
            <span>Updated {new Date().toLocaleTimeString()}</span>
          </div>
        )}
      </div>
    </>
  );
}