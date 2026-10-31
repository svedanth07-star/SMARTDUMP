import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

type WorkflowStatus = "NEW" | "ACCEPTED" | "IN_PROGRESS" | "AWAITING_VERIFICATION" | "RESOLVED" | "RESOLUTION_DISPUTED";

type WorkflowRecord = {
  report: Record<string, unknown>;
  assignment: Record<string, unknown>;
  audit: Array<Record<string, unknown>>;
};

const dataDir = path.resolve(process.cwd(), ".data");
const dataFile = path.join(dataDir, "smartdump-workflow.json");

function ensureStore() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, JSON.stringify({ records: [] }, null, 2));
}

function readStore(): { records: WorkflowRecord[] } {
  ensureStore();
  try {
    const store = JSON.parse(fs.readFileSync(dataFile, "utf8")) as { records: WorkflowRecord[] };
    return { records: store.records.map((record) => ({ ...record, report: { workflowStatus: "NEW", citizenVerificationStatus: "NOT_REQUESTED", citizenId: "citizen-session", ...record.report } })) };
  } catch {
    return { records: [] };
  }
}

function writeStore(store: { records: WorkflowRecord[] }) {
  ensureStore();
  const tempFile = `${dataFile}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(store, null, 2));
  fs.renameSync(tempFile, dataFile);
}

function audit(action: string, actor: string, detail: string) {
  return { id: randomUUID(), action, actor, timestamp: new Date().toISOString(), detail };
}

export function listWorkflowRecords() {
  return readStore().records;
}

export function seedReport(report: Record<string, unknown>) {
  const store = readStore();
  const reportId = String(report.id);
  if (store.records.some((record) => record.report.id === reportId)) return store.records.find((record) => record.report.id === reportId);
  const createdAt = String(report.submittedAt ?? new Date().toISOString());
  const record: WorkflowRecord = {
    report: { ...report, workflowStatus: "NEW", originalImage: report.originalImage ?? null, citizenVerificationStatus: "NOT_REQUESTED", citizenId: report.citizenId ?? "citizen-session" },
    assignment: {
      assignmentId: `ASG-${reportId}`,
      reportId,
      authorityId: "dev-authority-001",
      authorityName: "Development Authority Account",
      department: "Solid Waste Management",
      assignedAt: createdAt,
      expectedResponse: report.severity === "High" ? "24 hours" : "72 hours",
    },
    audit: [audit("REPORT_CREATED", "citizen-session", "Report created and placed in the temporary assignment queue.")],
  };
  store.records.unshift(record);
  writeStore(store);
  return record;
}

export function seedMany(reports: Array<Record<string, unknown>>) {
  reports.forEach((report) => seedReport({ ...report, citizenId: report.citizenId ?? "citizen-session" }));
  return listWorkflowRecords();
}

export function getRecord(reportId: string) {
  return readStore().records.find((record) => record.report.id === reportId);
}

function mutate(reportId: string, actor: string, action: string, detail: string, changes: { report?: Record<string, unknown>; assignment?: Record<string, unknown> }) {
  const store = readStore();
  const index = store.records.findIndex((record) => record.report.id === reportId);
  if (index < 0) return undefined;
  const current = store.records[index];
  const next = { ...current, report: { ...current.report, ...(changes.report ?? {}) }, assignment: { ...current.assignment, ...(changes.assignment ?? {}) }, audit: [...current.audit, audit(action, actor, detail)] };
  store.records[index] = next;
  writeStore(store);
  return next;
}

export function acceptAssignment(reportId: string, actor: string) {
  const record = getRecord(reportId);
  if (!record || record.report.workflowStatus !== "NEW") return undefined;
  return mutate(reportId, actor, "ASSIGNMENT_ACCEPTED", "Authority accepted the assignment.", { report: { workflowStatus: "ACCEPTED" }, assignment: { acceptedBy: actor, acceptedAt: new Date().toISOString() } });
}

export function startCleanup(reportId: string, actor: string) {
  const record = getRecord(reportId);
  if (!record || !["ACCEPTED", "NEW"].includes(String(record.report.workflowStatus))) return undefined;
  return mutate(reportId, actor, "CLEANUP_STARTED", "Authority started cleanup work.", { report: { workflowStatus: "IN_PROGRESS" }, assignment: { startedBy: actor, startedAt: new Date().toISOString() } });
}

export function submitEvidence(reportId: string, actor: string, payload: { cleanupDescription: string; afterImages: Array<{ name: string; type: string; dataUrl: string }>; completionAt: string; remarks: string }) {
  const record = getRecord(reportId);
  if (!record || record.report.workflowStatus !== "IN_PROGRESS") return undefined;
  const cleanupEvidence = { cleanupDescription: payload.cleanupDescription, afterImages: payload.afterImages, completionAt: payload.completionAt, remarks: payload.remarks, uploadedBy: actor, uploadedAt: new Date().toISOString() };
  return mutate(reportId, actor, "EVIDENCE_SUBMITTED", "Cleanup evidence submitted; awaiting citizen verification.", { report: { workflowStatus: "AWAITING_VERIFICATION", cleanupEvidence, citizenVerificationStatus: "PENDING" }, assignment: { resolutionSubmittedAt: new Date().toISOString() } });
}

export function confirmCleanup(reportId: string, actor: string) {
  const record = getRecord(reportId);
  if (!record || record.report.workflowStatus !== "AWAITING_VERIFICATION") return undefined;
  return mutate(reportId, actor, "CITIZEN_CONFIRMED", "Citizen confirmed cleanup evidence.", { report: { workflowStatus: "RESOLVED", citizenVerificationStatus: "CONFIRMED", citizenConfirmedAt: new Date().toISOString() } });
}

export function disputeCleanup(reportId: string, actor: string, explanation: string, image?: { name: string; type: string; dataUrl: string }) {
  const record = getRecord(reportId);
  if (!record || record.report.workflowStatus !== "AWAITING_VERIFICATION") return undefined;
  return mutate(reportId, actor, "CITIZEN_DISPUTED", "Citizen disputed cleanup evidence.", { report: { workflowStatus: "RESOLUTION_DISPUTED", citizenVerificationStatus: "DISPUTED", dispute: { explanation, image: image ?? null, submittedAt: new Date().toISOString() } } });
}
