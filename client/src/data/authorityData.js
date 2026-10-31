import { mockReports } from "./mockReports";

export const KARNATAKA_SOURCES = [
  {
    label: "GBA portal",
    detail: "Primary authority reference · live sync pending",
    url: "https://gba.karnataka.gov.in/home",
    status: "Pending verification",
  },
  {
    label: "Bengaluru GIS / KSRSAC",
    detail: "Boundary and spatial-layer reference",
    url: "https://kgis.ksrsac.in/bengalurugis/",
    status: "Public source",
  },
  {
    label: "BSWML",
    detail: "Solid-waste operations and public-service context",
    url: "https://bswml.karnataka.gov.in/en",
    status: "Public source",
  },
  {
    label: "GBA ward dataset",
    detail: "2025 final ward map · 5 corporations · 369 wards",
    url: "https://data.opencity.in/dataset/gba-wards-delimitation-2025",
    status: "Reference dataset",
  },
];

const demoJurisdictions = [
  { corporation: "Bengaluru Central Corporation", zone: "Central", ward: "Boundary lookup pending" },
  { corporation: "Bengaluru East Corporation", zone: "East", ward: "Boundary lookup pending" },
  { corporation: "Bengaluru South Corporation", zone: "South", ward: "Boundary lookup pending" },
  { corporation: "Bengaluru West Corporation", zone: "West", ward: "Boundary lookup pending" },
];

export const authorityReports = mockReports.map((report, index) => ({
  ...report,
  jurisdiction: demoJurisdictions[index % demoJurisdictions.length],
  assignmentStatus: report.status === "Pending" ? "Manual review" : "Demo assignment",
  department: "Solid Waste Management",
  targetResponse: report.severity === "High" ? "24 hours" : report.severity === "Medium" ? "72 hours" : "5 days",
  proximity: report.severity === "High" ? "Public crossing nearby" : report.severity === "Medium" ? "Roadside exposure" : "No sensitive site flagged",
  assessmentNote: report.severity === "High" ? "High public exposure; inspect first." : report.severity === "Medium" ? "Moderate accumulation near a public route." : "Small isolated accumulation; routine response.",
}));

export const dashboardStats = [
  { label: "Total reports", value: authorityReports.length, detail: "Citizen cases in current view", tone: "ink" },
  { label: "Needs review", value: authorityReports.filter((report) => report.status === "Pending").length, detail: "Awaiting authority action", tone: "signal" },
  { label: "In progress", value: authorityReports.filter((report) => report.status === "In Progress").length, detail: "Assigned field work", tone: "violet" },
  { label: "Resolved", value: authorityReports.filter((report) => report.status === "Resolved").length, detail: "Closed citizen cases", tone: "green" },
];

export const severityBreakdown = [
  { label: "Critical", value: 0, color: "#8f2b1c" },
  { label: "High", value: authorityReports.filter((report) => report.severity === "High").length, color: "#e7552c" },
  { label: "Medium", value: authorityReports.filter((report) => report.severity === "Medium").length, color: "#a76d1b" },
  { label: "Low", value: authorityReports.filter((report) => report.severity === "Low").length, color: "#3c7755" },
];

export const workflowSteps = [
  { label: "New report", count: authorityReports.filter((report) => report.status === "Pending").length },
  { label: "Location analysis", count: 0 },
  { label: "Authority review", count: authorityReports.filter((report) => report.status === "Assigned").length },
  { label: "In progress", count: authorityReports.filter((report) => report.status === "In Progress").length },
  { label: "Completed", count: authorityReports.filter((report) => report.status === "Resolved").length },
];
