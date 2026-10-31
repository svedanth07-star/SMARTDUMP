import { AlertCircle, ArrowLeft, CheckCircle2, ClipboardList, ImagePlus, LoaderCircle, MapPinned, ShieldCheck, Timer, Upload, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { authorityAction, listAuthorityWork } from "../services/reportService";

const statusLabels = { NEW: "New assignment", ACCEPTED: "Accepted", IN_PROGRESS: "Work in progress", AWAITING_VERIFICATION: "Awaiting citizen verification", RESOLVED: "Completed", RESOLUTION_DISPUTED: "Resolution disputed" };
const statusClass = { NEW: "status-badge--pending", ACCEPTED: "status-badge--assigned", IN_PROGRESS: "status-badge--in-progress", AWAITING_VERIFICATION: "status-badge--pending", RESOLVED: "status-badge--resolved", RESOLUTION_DISPUTED: "status-badge--severity" };
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function fileToDataUrl(file) { return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(file); }); }

function Metric({ label, count, tone }) { return <article className={`authority-stat authority-stat--${tone}`}><span>{label}</span><strong>{count}</strong><small>Persistent workflow records</small></article>; }

export default function AuthorityWorkPage() {
  const [records, setRecords] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [cleanupDescription, setCleanupDescription] = useState("");
  const [remarks, setRemarks] = useState("");
  const [completionAt, setCompletionAt] = useState("");
  const [evidenceFiles, setEvidenceFiles] = useState([]);

  async function refresh() {
    setLoading(true);
    try { const nextRecords = await listAuthorityWork(); setRecords(nextRecords); setSelectedId((current) => current || nextRecords[0]?.report.id || ""); } catch (error) { setActionError(error.message); } finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, []);

  const filteredRecords = useMemo(() => records.filter((record) => (statusFilter === "All" || record.report.workflowStatus === statusFilter) && (severityFilter === "All" || record.report.severity === severityFilter)), [records, statusFilter, severityFilter]);
  const selected = records.find((record) => record.report.id === selectedId) ?? filteredRecords[0];
  const count = (status) => records.filter((record) => record.report.workflowStatus === status).length;

  async function runAction(action, body) {
    setActionError(""); setActionNotice("");
    try { const updated = await authorityAction(selected.report.id, action, body); setRecords((current) => current.map((record) => record.report.id === updated.report.id ? updated : record)); setActionNotice(`${selected.report.id} updated to ${statusLabels[updated.report.workflowStatus]}. Citizen view is now synchronized.`); } catch (error) { setActionError(error.message); }
  }

  async function handleEvidence(event) {
    event.preventDefault();
    if (!cleanupDescription.trim() || !completionAt || !evidenceFiles.length) { setActionError("Add a cleanup description, completion date, and at least one after photograph."); return; }
    await runAction("evidence", { cleanupDescription, completionAt, remarks, afterImages: evidenceFiles });
    setCleanupDescription(""); setCompletionAt(""); setRemarks(""); setEvidenceFiles([]);
  }

  async function chooseEvidence(event) {
    const selectedFiles = Array.from(event.target.files ?? []);
    const invalid = selectedFiles.find((file) => !allowedTypes.has(file.type) || file.size > 8 * 1024 * 1024);
    if (invalid) { setActionError("Use JPEG, PNG, or WebP images smaller than 8 MB each."); return; }
    const converted = await Promise.all(selectedFiles.slice(0, 4).map(async (file) => ({ name: file.name, type: file.type, dataUrl: await fileToDataUrl(file) })));
    setEvidenceFiles(converted);
    setActionError("");
  }

  return <div className="authority-page"><div className="authority-shell"><aside className="authority-sidebar"><div><div className="authority-kicker"><ShieldCheck size={15} /> Authority work portal</div><h1>Cleanup<br /><em>operations</em></h1><p className="authority-sidebar__copy">Work only the assignments routed to this development authority account.</p></div><nav className="authority-side-nav"><a href="/authority"><ShieldCheck size={16} /> Authority dashboard</a><a className="is-active" href="/authority/work"><ClipboardList size={16} /> Assigned work <span>{records.length}</span></a><a href="/authority/verification"><CheckCircle2 size={16} /> Verification centre</a></nav><div className="authority-sidebar__footer"><span className="authority-status-dot" /> Development account<br /><small>Persistent JSON store · RBAC headers enabled</small></div></aside>
    <main className="authority-main"><header className="authority-topbar"><div><p className="eyebrow">Municipal work management</p><h2>Assigned report queue</h2></div><div className="authority-topbar__meta"><span><span className="live-dot" /> API-backed workflow</span><a className="button button--outline button--small" href="/authority">Back to dashboard</a></div></header>
      <section className="authority-section"><div className="authority-section-heading"><div><p className="eyebrow">Account scope</p><h3>Move cleanup forward, with evidence.</h3></div><span className="source-badge">Development authority · assigned jurisdiction only</span></div><div className="authority-stat-grid"><Metric label="New assignments" count={count("NEW")} tone="signal" /><Metric label="Accepted" count={count("ACCEPTED")} tone="ink" /><Metric label="In progress" count={count("IN_PROGRESS")} tone="violet" /><Metric label="Awaiting verification" count={count("AWAITING_VERIFICATION")} tone="green" /><Metric label="Completed" count={count("RESOLVED")} tone="green" /><Metric label="Disputed" count={count("RESOLUTION_DISPUTED")} tone="signal" /></div></section>
      <section className="authority-panel queue-panel work-queue-panel"><div className="panel-heading"><div><span className="panel-label">Assigned reports</span><h3>Authority work queue</h3></div><div className="queue-filter"><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by workflow status"><option value="All">All statuses</option>{Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select><select value={severityFilter} onChange={(event) => setSeverityFilter(event.target.value)} aria-label="Filter by severity"><option>All</option><option>High</option><option>Medium</option><option>Low</option></select></div></div>{loading ? <div className="loading-state"><LoaderCircle className="spin" /> Loading assigned work…</div> : <div className="authority-table-wrap"><table className="authority-table work-table"><thead><tr><th>Report</th><th>Location</th><th>Severity</th><th>Submission</th><th>Status</th><th>Action</th></tr></thead><tbody>{filteredRecords.map((record) => <tr className={record.report.id === selected?.report.id ? "is-selected" : ""} key={record.report.id} onClick={() => setSelectedId(record.report.id)}><td><strong>{record.report.id}</strong><small>{record.report.category}<br />{record.report.originalImage?.name ?? "Original photo on record"}</small></td><td><strong>{record.report.locationLabel}</strong><small>{record.assignment.department}</small></td><td><span className={`severity-chip severity-chip--${String(record.report.severity).toLowerCase()}`}>{record.report.severity}</span></td><td><small>{new Date(record.report.submittedAt).toLocaleString()}</small><small>Assignment {new Date(record.assignment.assignedAt).toLocaleString()}</small></td><td><span className={`status-badge ${statusClass[record.report.workflowStatus]}`}>{statusLabels[record.report.workflowStatus]}</span></td><td><button type="button" className="button button--outline button--small" onClick={(event) => { event.stopPropagation(); setSelectedId(record.report.id); }}>View details</button></td></tr>)}</tbody></table></div>}</section>
      {selected ? <section className="authority-panel work-detail-panel"><div className="work-detail-heading"><div><a className="back-link" href="#queue"><ArrowLeft size={14} /> Back to queue</a><span className={`status-badge ${statusClass[selected.report.workflowStatus]}`}>{statusLabels[selected.report.workflowStatus]}</span><h3>{selected.report.id} · {selected.report.category}</h3><p>{selected.report.description}</p></div><div className="work-detail-id"><MapPinned size={15} /> {selected.report.locationLabel}<small>{selected.report.coordinates.lat.toFixed(5)}, {selected.report.coordinates.lng.toFixed(5)}</small></div></div><div className="work-detail-grid"><div><span className="panel-label">Citizen report</span>{selected.report.originalImage?.dataUrl ? <img className="work-original-image" src={selected.report.originalImage.dataUrl} alt="Original citizen report" /> : <div className="work-image-placeholder"><ImagePlus size={20} /> Original photograph reference: {selected.report.originalImage?.name ?? "not available in seed record"}</div>}<div className="work-facts"><span><small>Submitted</small><strong>{new Date(selected.report.submittedAt).toLocaleString()}</strong></span><span><small>Assignment ID</small><strong>{selected.assignment.assignmentId}</strong></span><span><small>Department</small><strong>{selected.assignment.department}</strong></span><span><small>Expected response</small><strong>{selected.assignment.expectedResponse}</strong></span></div></div><div><span className="panel-label">Authority actions</span><div className="work-action-row">{selected.report.workflowStatus === "NEW" ? <button className="button button--signal button--small" onClick={() => runAction("accept")} type="button">Accept assignment</button> : null}{["NEW", "ACCEPTED"].includes(selected.report.workflowStatus) ? <button className="button button--outline button--small" onClick={() => runAction("start")} type="button">Start cleanup</button> : null}</div>{selected.report.workflowStatus === "IN_PROGRESS" ? <form className="evidence-form" onSubmit={handleEvidence}><span className="panel-label">Cleanup evidence</span><label>Cleanup description<textarea value={cleanupDescription} onChange={(event) => setCleanupDescription(event.target.value)} placeholder="Describe what was cleaned and how the site changed." /></label><label>After photographs<input accept="image/jpeg,image/png,image/webp" multiple onChange={chooseEvidence} type="file" /></label>{evidenceFiles.length ? <div className="evidence-preview-grid">{evidenceFiles.map((file) => <div key={file.name}><img src={file.dataUrl} alt={`Cleanup preview ${file.name}`} /><button onClick={() => setEvidenceFiles((current) => current.filter((item) => item.name !== file.name))} type="button" aria-label={`Remove ${file.name}`}><X size={13} /></button></div>)}</div> : <div className="work-upload-empty"><Upload size={16} /> Choose one or more JPEG, PNG, or WebP photos</div>}<label>Completion date and time<input value={completionAt} onChange={(event) => setCompletionAt(event.target.value)} type="datetime-local" /></label><label>Additional remarks<textarea value={remarks} onChange={(event) => setRemarks(event.target.value)} placeholder="Optional context for the citizen and administrator." /></label><button className="button button--signal" type="submit"><Upload size={16} /> Submit resolution for verification</button></form> : null}{selected.report.workflowStatus === "AWAITING_VERIFICATION" ? <div className="awaiting-box"><Timer size={18} /><strong>Awaiting citizen verification</strong><p>Evidence is stored, but this report is not officially resolved until the citizen confirms cleanup.</p></div> : null}{selected.report.workflowStatus === "RESOLUTION_DISPUTED" ? <div className="awaiting-box awaiting-box--disputed"><AlertCircle size={18} /><strong>Resolution disputed</strong><p>{selected.report.dispute?.explanation ?? "Citizen has asked for administrator review."}</p></div> : null}</div></div></section> : null}
      {actionError ? <p className="verification-notice verification-notice--error" role="alert"><AlertCircle size={16} /> {actionError}</p> : null}{actionNotice ? <p className="verification-notice" role="status"><CheckCircle2 size={16} /> {actionNotice}</p> : null}
    </main></div></div>;
}
