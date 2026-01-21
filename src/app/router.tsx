import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppErrorBoundary } from "./AppErrorBoundary";

// OPS
import UasDashboardPage from "../features/uas/pages/UasDashboardPage";
import UasMapPage from "../pages/uas/UasMapPage";
import UasActivityPage from "../pages/uas/UasActivityPage";

// INTEL
import AlertsPage from "../pages/intel/AlertsPage";
import IncidentsPage from "../pages/intel/IncidentsPage";
import ReportsPage from "../pages/intel/ReportsPage";
import ReportDetailPage from "../pages/intel/ReportDetailPage";

// ADMIN
import DetectionRulesPage from "../pages/admin/DetectionRulesPage";
import SettingsPage from "../pages/admin/SettingsPage";

const BASENAME =
  import.meta.env.BASE_URL?.replace(/\/$/, "") || "/uas-dashboard";

export const router = createBrowserRouter(
  [
    {
      path: "/",
      element: <Navigate to="/uas" replace />,
      errorElement: <AppErrorBoundary />,
    },

    // OPS
    { path: "/uas", element: <UasDashboardPage /> },
    { path: "/uas/map", element: <UasMapPage /> },
    { path: "/uas/activity", element: <UasActivityPage /> },

    // INTEL
    { path: "/alerts", element: <AlertsPage /> },
    { path: "/incidents", element: <IncidentsPage /> },
    { path: "/reports", element: <ReportsPage /> },
    { path: "/reports/:id", element: <ReportDetailPage /> },

    // ADMIN
    { path: "/filters", element: <DetectionRulesPage /> },
    { path: "/settings", element: <SettingsPage /> },

    { path: "*", element: <Navigate to="/uas" replace /> },
  ],
  { basename: BASENAME },
);
