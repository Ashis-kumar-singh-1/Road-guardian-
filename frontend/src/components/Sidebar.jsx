import { Link, useLocation } from "react-router-dom";
import { useState } from "react";

function Sidebar() {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const menu = [
    { name: "Dashboard", path: "/", icon: "/home.svg" },
    { name: "Hospitals", path: "/hospitals", icon: "/catholic-hospital-building-svgrepo-com.svg" },
    { name: "Patients", path: "/patients", icon: "/patient-svgrepo-com.svg" },
    { name: "Analytics", path: "/analytics", icon: "/analytics-svgrepo-com.svg" },
    { name: "Reports", path: "/reports", icon: "/credit-card-svgrepo-com.svg" },
    { name: "Settings", path: "/settings", icon: "/settings-svgrepo-com.svg" },
  ];

  return (
    <div
      style={{
        width: collapsed ? "70px" : "220px",
        background: "#d6d8db",
        color: "#1e293b",
        minHeight: "100vh",
        height: "100vh",
        position: "sticky",
        top: 0,
        transition: "0.3s",
        borderRight: "1px solid #e2e8f0",
        boxShadow: "2px 0 8px rgba(0,0,0,0.04)",
        flexShrink: 0,
      }}
    >
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center p-3">
        {!collapsed && (
          <div className="d-flex align-items-center gap-2">
            <div style={{
              width: "32px",
              height: "32px",
              background: "#0d9488",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              <img
                src="/map-hospital-svgrepo-com.svg"
                alt="logo"
                style={{ width: "20px", height: "20px", filter: "invert(1)" }}
              />
            </div>
            <span style={{ fontWeight: 600, fontSize: "15px", color: "#0f172a", letterSpacing: "0.3px" }}>
              ROAD GUARDIAN
            </span>
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            background: "transparent",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            color: "#64748b",
            width: "34px",
            height: "34px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontSize: "16px",
            transition: "0.2s",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "#e2e8f0"}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
        >
          ☰
        </button>
      </div>

      {/* MENU */}
      <ul className="nav flex-column px-2 mt-1">
        {menu.map((item) => {
          const isActive = pathname === item.path;

          return (
            <li key={item.path} className="mb-1">
              <Link
                to={item.path}
                className="nav-link d-flex align-items-center position-relative"
                style={{
                  background: isActive ? "#0d9488" : "transparent",
                  color: isActive ? "#ffffff" : "#475569",
                  borderRadius: "8px",
                  padding: "10px 12px",
                  transition: "0.2s",
                  fontWeight: isActive ? 500 : 400,
                  fontSize: "14px",
                }}
                onMouseEnter={e => {
                  if (!isActive) e.currentTarget.style.background = "#e2e8f0";
                }}
                onMouseLeave={e => {
                  if (!isActive) e.currentTarget.style.background = "transparent";
                }}
              >
                <img
                  src={item.icon}
                  alt={item.name}
                  style={{
                    width: "20px",
                    height: "20px",
                    filter: isActive
                      ? "invert(1)"
                      : "invert(30%) sepia(10%) saturate(500%) hue-rotate(180deg)",
                  }}
                />

                {!collapsed && (
                  <span className="ms-2">{item.name}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default Sidebar;