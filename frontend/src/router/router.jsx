import { createBrowserRouter } from "react-router-dom";

import DashboardLayout from "../layout/DashboardLayout";

import Dashboard from "../pages/Dashboard";
import Hospitals from "../pages/Hospitals";
import Patients from "../pages/Patients";
import Analytics from "../pages/Analytics";
import IncidentDetails from "../pages/IncidentDetails";
import Settings from "../pages/Settings";
import Reports from "../pages/Reports";

const router = createBrowserRouter([
  {
    path: "/",
    element: <DashboardLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "hospitals", element: <Hospitals /> },
      { path: "patients", element: <Patients /> },
      { path: "analytics", element: <Analytics /> },
      { path: "reports", element: <Reports />},
      { path: "incident/:id", element: <IncidentDetails /> },
      { path: "settings", element: <Settings /> },
    ],
  },
]);

export default router;