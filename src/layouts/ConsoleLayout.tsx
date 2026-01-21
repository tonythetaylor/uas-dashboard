import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { buildNavGroups } from "../nav/navConfig";
import { useMockUas } from "../mock/mockUas";
import { DashboardShell } from "../features/uas/components/DashboardShell";
import { LeftNav } from "../nav/LeftNav";

export function ConsoleLayout({
  title,
  subtitle,
  right,
  children,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  const navigate = useNavigate();
  const location = useLocation();

  // You can persist this to localStorage later
  const [navCollapsed, setNavCollapsed] = useState(false);

  // ✅ Defensive defaults so layout never crashes during refactors
  const mock = useMockUas?.();
  const alerts = mock?.alerts ?? [];
  const incidents = mock?.incidents ?? [];
  const stats = mock?.stats ?? { highCritical: 0 };

  const alertsCount = alerts.length;

  const openIncidentsCount = useMemo(() => {
    return incidents.filter((i) => i.status === "open" || i.status === "triage").length;
  }, [incidents]);

  const activeNav = useMemo(() => {
    const p = location.pathname;

    if (p.startsWith("/uas/activity")) return "activity";
    if (p.startsWith("/uas/map")) return "map";
    if (p.startsWith("/uas")) return "uas";

    if (p.startsWith("/incidents")) return "incidents";
    if (p.startsWith("/alerts")) return "alerts";
    if (p.startsWith("/reports")) return "reports";

    if (p.startsWith("/filters")) return "rules";
    if (p.startsWith("/settings")) return "settings";

    return "uas";
  }, [location.pathname]);

  const navGroups = useMemo(() => {
    return buildNavGroups({
      alertsCount,
      openIncidentsCount,
      highCriticalCount: stats.highCritical,
    });
  }, [alertsCount, openIncidentsCount, stats.highCritical]);

  return (
    <DashboardShell
      title={title}
      subtitle={subtitle}
      right={right}
      left={
        <LeftNav
          collapsed={navCollapsed}
          setCollapsed={setNavCollapsed}
          activeId={activeNav}
          groups={navGroups}
          onNavigate={(href) => navigate(href)}
        />
      }
    >
      {children}
    </DashboardShell>
  );
}