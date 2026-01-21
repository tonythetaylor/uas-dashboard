import {
  Radar,
  MapPinned,
  Activity,
  Siren,
  ShieldAlert,
  FileText,
  SlidersHorizontal,
  Settings,
} from "lucide-react";
import { NavGroup } from "./LeftNav";

export function buildNavGroups({
  alertsCount,
  openIncidentsCount,
  highCriticalCount,
}: {
  alertsCount: number;
  openIncidentsCount: number;
  highCriticalCount: number;
}): NavGroup[] {
  return [
    {
      id: "ops",
      label: "Ops",
      items: [
        {
          id: "uas",
          label: "UAS Ops",
          href: "/uas",
          icon: <Radar />,
          badge: highCriticalCount,
          hotkey: "U",
        },
        {
          id: "map",
          label: "Live Map",
          href: "/uas/map",
          icon: <MapPinned />,
          hotkey: "M",
        },
        {
          id: "activity",
          label: "Event Log",
          href: "/uas/activity",
          icon: <Activity />,
        },
      ],
    },
    {
      id: "intel",
      label: "Intel",
      items: [
        {
          id: "alerts",
          label: "Alerts",
          href: "/alerts",
          icon: <Siren />,
          badge: alertsCount,
          hotkey: "A",
        },
        {
          id: "incidents",
          label: "Incidents",
          href: "/incidents",
          icon: <ShieldAlert />,
          badge: openIncidentsCount,
        },
        {
          id: "reports",
          label: "Intel Reports",
          href: "/reports",
          icon: <FileText />,
        },
      ],
    },
    {
      id: "admin",
      label: "Admin",
      items: [
        {
          id: "rules",
          label: "Detection Rules",
          href: "/filters",
          icon: <SlidersHorizontal />,
        },
        {
          id: "settings",
          label: "Settings",
          href: "/settings",
          icon: <Settings />,
        },
      ],
    },
  ];
}