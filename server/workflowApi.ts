import express from "express";
import { acceptAssignment, confirmCleanup, disputeCleanup, getRecord, listWorkflowRecords, seedMany, seedReport, startCleanup, submitEvidence } from "./workflowStore";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function actorFromRequest(req: express.Request) {
  return String(req.header("x-smartdump-actor") || "dev-authority-001");
}

function roleFromRequest(req: express.Request) {
  return String(req.header("x-smartdump-role") || "authority");
}

function requireRole(req: express.Request, res: express.Response, allowed: string[]) {
  const role = roleFromRequest(req);
  if (!allowed.includes(role)) {
    res.status(403).json({ error: "This action requires an authorised SmartDump account." });
    return false;
  }
  return true;
}

function canAccessRecord(req: express.Request, record: ReturnType<typeof getRecord>) {
  if (!record) return false;
  const role = roleFromRequest(req);
  return role === "admin" || (role === "citizen" && record.report.citizenId === actorFromRequest(req)) || (role === "authority" && record.assignment.authorityId === actorFromRequest(req));
}

function validateImages(images: unknown) {
  if (!Array.isArray(images) || images.length < 1 || images.length > 4) return "Upload between 1 and 4 cleanup photographs.";
  for (const image of images) {
    if (!image || typeof image !== "object") return "Each uploaded image is invalid.";
    const candidate = image as { type?: string; dataUrl?: string; name?: string };
    if (!ALLOWED_IMAGE_TYPES.has(String(candidate.type))) return "Only JPEG, PNG, and WebP cleanup photographs are accepted.";
    if (!String(candidate.dataUrl || "").startsWith("data:image/")) return "Cleanup photographs must be sent as image data.";
    if (Buffer.byteLength(String(candidate.dataUrl), "utf8") > MAX_IMAGE_BYTES * 1.4) return "Each cleanup photograph is too large for the temporary MVP.";
    if (!candidate.name) return "Each cleanup photograph needs a filename.";
  }
  return null;
}

export function createWorkflowRouter() {
  const router = express.Router();
  router.post("/workflow/reports", (req, res) => {
    if (!requireRole(req, res, ["citizen", "admin"])) return;
    const body = req.body as { category?: string; severity?: string; coordinates?: { lat: number; lng: number }; locationLabel?: string; description?: string; originalImage?: { name: string; type: string; dataUrl: string } | null };
    if (!body.category || !body.severity || !body.coordinates || !body.description?.trim()) return res.status(400).json({ error: "Category, severity, location, and description are required." });
    const reportId = `SD-${String(Date.now()).slice(-6)}`;
    const record = seedReport({ id: reportId, category: body.category, severity: body.severity, status: "Pending", workflowStatus: "NEW", coordinates: body.coordinates, locationLabel: body.locationLabel ?? `Pinned location · ${body.coordinates.lat.toFixed(5)}, ${body.coordinates.lng.toFixed(5)}`, description: body.description.trim(), originalImage: body.originalImage ?? null, submittedAt: new Date().toISOString() });
    res.status(201).json(record);
  });

  router.get("/workflow/reports", (req, res) => {
    if (!requireRole(req, res, ["authority", "admin", "citizen"])) return;
    const records = listWorkflowRecords();
    if (roleFromRequest(req) === "citizen") {
      res.json(records.filter((record) => record.report.citizenId === actorFromRequest(req)).map((record) => ({ ...record, audit: undefined })));
      return;
    }
    res.json(roleFromRequest(req) === "admin" ? records : records.filter((record) => record.assignment.authorityId === actorFromRequest(req)));
  });

  router.get("/workflow/reports/:reportId", (req, res) => {
    if (!requireRole(req, res, ["authority", "admin", "citizen"])) return;
    const record = getRecord(req.params.reportId);
    if (!record) return res.status(404).json({ error: "Report not found." });
    if (!canAccessRecord(req, record)) return res.status(403).json({ error: "This report is outside the authorised authority account scope." });
    res.json(roleFromRequest(req) === "citizen" ? { ...record, audit: undefined } : record);
  });

  router.post("/workflow/reports/:reportId/accept", (req, res) => {
    if (!requireRole(req, res, ["authority", "admin"])) return;
    if (!canAccessRecord(req, getRecord(req.params.reportId))) return res.status(403).json({ error: "This report is outside the authorised authority account scope." });
    const record = acceptAssignment(req.params.reportId, actorFromRequest(req));
    if (!record) return res.status(409).json({ error: "This assignment cannot be accepted from its current status." });
    res.json(record);
  });

  router.post("/workflow/reports/:reportId/start", (req, res) => {
    if (!requireRole(req, res, ["authority", "admin"])) return;
    if (!canAccessRecord(req, getRecord(req.params.reportId))) return res.status(403).json({ error: "This report is outside the authorised authority account scope." });
    const record = startCleanup(req.params.reportId, actorFromRequest(req));
    if (!record) return res.status(409).json({ error: "Accept the assignment before starting cleanup." });
    res.json(record);
  });

  router.post("/workflow/reports/:reportId/evidence", (req, res) => {
    if (!requireRole(req, res, ["authority", "admin"])) return;
    if (!canAccessRecord(req, getRecord(req.params.reportId))) return res.status(403).json({ error: "This report is outside the authorised authority account scope." });
    const body = req.body as { cleanupDescription?: string; afterImages?: unknown; completionAt?: string; remarks?: string };
    if (!body.cleanupDescription?.trim() || !body.completionAt?.trim()) return res.status(400).json({ error: "Cleanup description and completion date are required." });
    const imageError = validateImages(body.afterImages);
    if (imageError) return res.status(400).json({ error: imageError });
    const record = submitEvidence(req.params.reportId, actorFromRequest(req), { cleanupDescription: body.cleanupDescription.trim(), afterImages: body.afterImages as Array<{ name: string; type: string; dataUrl: string }>, completionAt: body.completionAt, remarks: String(body.remarks || "").trim() });
    if (!record) return res.status(409).json({ error: "Cleanup evidence can only be submitted for work in progress." });
    res.json(record);
  });

  router.post("/workflow/reports/:reportId/confirm", (req, res) => {
    if (!requireRole(req, res, ["citizen", "admin"])) return;
    if (!canAccessRecord(req, getRecord(req.params.reportId))) return res.status(403).json({ error: "This report is outside the citizen account scope." });
    const record = confirmCleanup(req.params.reportId, actorFromRequest(req));
    if (!record) return res.status(409).json({ error: "This report is not awaiting citizen verification." });
    res.json(record);
  });

  router.post("/workflow/reports/:reportId/dispute", (req, res) => {
    if (!requireRole(req, res, ["citizen", "admin"])) return;
    if (!canAccessRecord(req, getRecord(req.params.reportId))) return res.status(403).json({ error: "This report is outside the citizen account scope." });
    const body = req.body as { explanation?: string; image?: { name: string; type: string; dataUrl: string } };
    if (!body.explanation?.trim()) return res.status(400).json({ error: "Explain why the cleanup is incomplete." });
    if (body.image) {
      const imageError = validateImages([body.image]);
      if (imageError) return res.status(400).json({ error: imageError });
    }
    const record = disputeCleanup(req.params.reportId, actorFromRequest(req), body.explanation.trim(), body.image);
    if (!record) return res.status(409).json({ error: "This report is not awaiting citizen verification." });
    res.json(record);
  });

  router.post("/workflow/seed", (req, res) => {
    if (!requireRole(req, res, ["admin"])) return;
    const reports = Array.isArray(req.body?.reports) ? req.body.reports : [];
    res.json(seedMany(reports));
  });

  return router;
}
