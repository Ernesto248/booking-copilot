export const dashboardSections = [
  "overview",
  "requests",
  "calendar",
  "finances",
  "clients",
  "templates",
  "settings",
] as const;

export type DashboardSection = (typeof dashboardSections)[number];

export function isDashboardSection(value: string): value is DashboardSection {
  return dashboardSections.includes(value as DashboardSection);
}

export function getDashboardHref(section: DashboardSection) {
  return section === "overview" ? "/dashboard" : `/dashboard/${section}`;
}
