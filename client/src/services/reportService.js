const API_HEADERS = { "Content-Type": "application/json" };
import { mockReports } from "../data/mockReports";

async function apiRequest(path, options = {}) {
  const response = await fetch(path, { ...options, headers: { ...API_HEADERS, ...(options.headers ?? {}) } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "SmartDump workflow API request failed.");
  return body;
}

function toPublicReport(record) {
  return {
    ...record.report,
    authorityAssignment: record.assignment?.verificationStatus === "Verified" ? record.assignment : undefined,
    workflowStatus: record.report.workflowStatus,
    assignment: record.assignment,
    cleanupEvidence: record.report.cleanupEvidence,
    citizenVerificationStatus: record.report.citizenVerificationStatus,
  };
}

export async function listReports() {
  let records = await apiRequest("/api/workflow/reports", { headers: { "x-smartdump-role": "citizen", "x-smartdump-actor": "citizen-session" } });
  if (!records.length) {
    await apiRequest("/api/workflow/seed", { method: "POST", headers: { "x-smartdump-role": "admin", "x-smartdump-actor": "dev-admin" }, body: JSON.stringify({ reports: mockReports }) });
    records = await apiRequest("/api/workflow/reports", { headers: { "x-smartdump-role": "citizen", "x-smartdump-actor": "citizen-session" } });
  }
  return records.map(toPublicReport);
}

export async function submitReport(payload) {
  const record = await apiRequest("/api/workflow/reports", {
    method: "POST",
    headers: { "x-smartdump-role": "citizen", "x-smartdump-actor": "citizen-session" },
    body: JSON.stringify({ ...payload, originalImage: payload.imageDataUrl ? { name: payload.image?.name ?? "report-image", type: payload.image?.type ?? "image/jpeg", dataUrl: payload.imageDataUrl } : null }),
  });
  return toPublicReport(record);
}

export async function listAuthorityWork() {
  let records = await apiRequest("/api/workflow/reports", { headers: { "x-smartdump-role": "authority", "x-smartdump-actor": "dev-authority-001" } });
  if (!records.length) {
    records = await apiRequest("/api/workflow/seed", { method: "POST", headers: { "x-smartdump-role": "admin", "x-smartdump-actor": "dev-admin" }, body: JSON.stringify({ reports: mockReports }) });
  }
  return records;
}

export async function authorityAction(reportId, action, body) {
  const record = await apiRequest(`/api/workflow/reports/${reportId}/${action}`, { method: "POST", headers: { "x-smartdump-role": "authority", "x-smartdump-actor": "dev-authority-001" }, body: body ? JSON.stringify(body) : undefined });
  return record;
}

export async function citizenAction(reportId, action, body) {
  const record = await apiRequest(`/api/workflow/reports/${reportId}/${action}`, { method: "POST", headers: { "x-smartdump-role": "citizen", "x-smartdump-actor": "citizen-session" }, body: body ? JSON.stringify(body) : undefined });
  return record;
}
