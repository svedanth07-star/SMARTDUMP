import { AlertCircle, Check, ExternalLink, FileCheck2, History, ShieldCheck, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { VERIFICATION_STATUSES } from "../data/authorityVerificationData";
import { canApproveAuthorityRecord, canUseForAutomaticAssignment, listAuthorityRecords, updateAuthorityRecord } from "../services/authorityVerificationService";

const statusClass = {
  Unverified: "verification-status--unverified",
  "Pending Verification": "verification-status--pending",
  Verified: "verification-status--verified",
  Outdated: "verification-status--outdated",
  Rejected: "verification-status--rejected",
};

function Field({ label, value }) {
  return <div className="verification-field"><span>{label}</span><strong>{value || "Not provided"}</strong></div>;
}

function getReviewState(record) {
  if (!record?.lastVerifiedDate) return { label: "Never verified", tone: "review-due" };
  if (!record.nextReviewDate) return { label: "Review date not set", tone: "review-due" };
  const daysUntil = Math.ceil((new Date(record.nextReviewDate) - new Date("2026-10-31")) / 86400000);
  if (daysUntil <= 0) return { label: "Review due", tone: "review-due" };
  if (daysUntil <= 60) return { label: `Review in ${daysUntil} days`, tone: "review-soon" };
  return { label: `Review in ${daysUntil} days`, tone: "review-ok" };
}

export default function AuthorityVerificationPage() {
  const [records, setRecords] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [draft, setDraft] = useState({});

  useEffect(() => {
    listAuthorityRecords().then((nextRecords) => {
      setRecords(nextRecords);
      setSelectedId(nextRecords[0]?.id ?? "");
      setLoading(false);
    });
  }, []);

  const filteredRecords = useMemo(() => statusFilter === "All" ? records : records.filter((record) => record.verificationStatus === statusFilter), [records, statusFilter]);
  const selectedRecord = records.find((record) => record.id === selectedId) ?? filteredRecords[0];
  const counts = VERIFICATION_STATUSES.reduce((summary, status) => ({ ...summary, [status]: records.filter((record) => record.verificationStatus === status).length }), {});

  useEffect(() => {
    if (selectedRecord) setDraft({ officerName: selectedRecord.officerName, designation: selectedRecord.designation, officialEmail: selectedRecord.officialEmail, officeContact: selectedRecord.officeContact, officeAddress: selectedRecord.officeAddress ?? "", wardJurisdiction: selectedRecord.wardJurisdiction, sourceType: selectedRecord.sourceType, sourceUrl: selectedRecord.sourceUrl });
  }, [selectedId, records]);

  async function reviewRecord(nextStatus) {
    if (!selectedRecord) return;
    const isApproval = nextStatus === "Verified";
    if (isApproval && !canApproveAuthorityRecord(selectedRecord)) {
      setNotice(`${selectedRecord.id} cannot be verified yet: add a traceable department contact and an approved ward/zone jurisdiction first.`);
      return;
    }
    const nextReviewDate = isApproval ? "2026-11-30" : selectedRecord.nextReviewDate;
    const updated = await updateAuthorityRecord(selectedRecord.id, { verificationStatus: nextStatus, lastVerifiedDate: isApproval ? "2026-10-31" : selectedRecord.lastVerifiedDate, nextReviewDate }, { action: nextStatus === "Verified" ? "Record verified" : `Record marked ${nextStatus.toLowerCase()}`, detail: isApproval ? "Approval recorded by the current administrator. Confirmed source and jurisdiction must be retained in the backend audit log." : "Administrative review action recorded; automatic assignment remains disabled unless status is Verified." });
    setRecords((current) => current.map((record) => record.id === updated.id ? updated : record));
    setNotice(`${selectedRecord.id} is now ${nextStatus}. This demo action is not a substitute for backend authentication.`);
  }

  async function saveDraft() {
    if (!selectedRecord) return;
    const updated = await updateAuthorityRecord(selectedRecord.id, draft, { action: "Authority details updated", detail: "Administrator-edited authority fields were saved. Verification status was not elevated by this edit." });
    setRecords((current) => current.map((record) => record.id === updated.id ? updated : record));
    setNotice(`${selectedRecord.id} updated. The record remains ${updated.verificationStatus} until a separate verification decision is approved.`);
  }

  const approvalReady = canApproveAuthorityRecord(selectedRecord);

  return (
    <div className="authority-page">
      <div className="authority-shell">
        <aside className="authority-sidebar">
          <div><div className="authority-kicker"><ShieldCheck size={15} /> Admin controls</div><h1>Authority<br /><em>Verification</em></h1><p className="authority-sidebar__copy">Review the provenance of every corporation, department, officer, and contact used by SmartDump.</p></div>
          <nav className="authority-side-nav" aria-label="Verification centre navigation"><a href="/authority"><ShieldCheck size={16} /> Authority dashboard</a><a className="is-active" href="#records"><FileCheck2 size={16} /> Verification queue <span>{records.length}</span></a><a href="#audit"><History size={16} /> Audit history</a></nav>
          <div className="authority-sidebar__footer"><span className="authority-status-dot" /> Safe assignment mode<br /><small>Only Verified records may be used automatically.</small></div>
        </aside>

        <main className="authority-main">
          <header className="authority-topbar"><div><p className="eyebrow">Karnataka authority register</p><h2>Authority Verification Centre</h2></div><div className="authority-topbar__meta"><span><span className="live-dot" /> Human review required</span><a className="button button--outline button--small" href="/authority">Back to dashboard</a></div></header>

          <section className="authority-section verification-intro"><div className="verification-warning"><AlertCircle size={18} /><div><strong>No fictional authority details are used.</strong><p>Officer names, emails, phone numbers, and ward matches remain blank until an authorised administrator verifies them against a traceable government source. Search results and AI suggestions cannot approve a record.</p></div></div></section>

          <section id="records" className="authority-panel verification-workspace"><div className="panel-heading"><div><span className="panel-label">Authority database</span><h3>Review the register</h3></div><div className="verification-summary"><strong>{counts.Verified ?? 0}</strong> verified of {records.length}</div></div><div className="verification-status-tabs"><button className={statusFilter === "All" ? "is-active" : ""} onClick={() => setStatusFilter("All")} type="button">All <span>{records.length}</span></button>{VERIFICATION_STATUSES.map((status) => <button className={statusFilter === status ? "is-active" : ""} key={status} onClick={() => setStatusFilter(status)} type="button">{status} <span>{counts[status] ?? 0}</span></button>)}</div><div className="verification-layout"><div className="verification-record-list">{loading ? <div className="loading-state">Loading authority records…</div> : filteredRecords.map((record) => <button className={`verification-record ${record.id === selectedRecord?.id ? "is-selected" : ""}`} key={record.id} onClick={() => setSelectedId(record.id)} type="button"><span className={`verification-status ${statusClass[record.verificationStatus]}`}>{record.verificationStatus}</span><strong>{record.corporationName}</strong><small>{record.departmentName} · {record.zone} zone</small><em>{record.id}</em></button>)}</div>{selectedRecord ? <article className="verification-detail"><div className="verification-detail__head"><div><span className={`verification-status ${statusClass[selectedRecord.verificationStatus]}`}>{selectedRecord.verificationStatus}</span><h4>{selectedRecord.corporationName}</h4><p>{selectedRecord.id} · {selectedRecord.departmentName}</p></div><div className={`review-due ${getReviewState(selectedRecord).tone}`}>{getReviewState(selectedRecord).label}</div></div><div className="verification-fields"><Field label="Zone" value={selectedRecord.zone} /><Field label="Ward jurisdiction" value={selectedRecord.wardJurisdiction} /><Field label="Officer" value={selectedRecord.officerName} /><Field label="Designation" value={selectedRecord.designation} /><Field label="Official email" value={selectedRecord.officialEmail} /><Field label="Published office contact" value={selectedRecord.officeContact} /><Field label="Office address" value={selectedRecord.officeAddress} /><Field label="Assignment eligibility" value={canUseForAutomaticAssignment(selectedRecord) ? "Eligible for automatic assignment" : "Manual review only"} /></div><div className="verification-source"><div><span className="panel-label">Traceable source</span><strong>{selectedRecord.sourceType}</strong><small>{selectedRecord.sourceUrl}</small></div><a className="button button--outline button--small" href={selectedRecord.sourceUrl} target="_blank" rel="noreferrer">Inspect source <ExternalLink size={14} /></a></div><div className="verification-edit"><span className="panel-label">Administrator edit</span><div className="verification-edit-grid"><label>Officer name<input value={draft.officerName ?? ""} onChange={(event) => setDraft({ ...draft, officerName: event.target.value })} placeholder="Leave blank if not published" /></label><label>Designation<input value={draft.designation ?? ""} onChange={(event) => setDraft({ ...draft, designation: event.target.value })} placeholder="Official designation" /></label><label>Official email<input value={draft.officialEmail ?? ""} onChange={(event) => setDraft({ ...draft, officialEmail: event.target.value })} placeholder="Published government email" /></label><label>Office contact<input value={draft.officeContact ?? ""} onChange={(event) => setDraft({ ...draft, officeContact: event.target.value })} placeholder="Published office number" /></label><label>Office address<input value={draft.officeAddress ?? ""} onChange={(event) => setDraft({ ...draft, officeAddress: event.target.value })} placeholder="Published office address" /></label><label>Approved ward / zone match<input value={draft.wardJurisdiction ?? ""} onChange={(event) => setDraft({ ...draft, wardJurisdiction: event.target.value })} placeholder="Only after boundary review" /></label><label>Source type<input value={draft.sourceType ?? ""} onChange={(event) => setDraft({ ...draft, sourceType: event.target.value })} placeholder="Official directory, PDF, etc." /></label><label>Source URL<input value={draft.sourceUrl ?? ""} onChange={(event) => setDraft({ ...draft, sourceUrl: event.target.value })} placeholder="https://..." /></label></div><button className="button button--outline button--small" onClick={saveDraft} type="button">Save changes to review queue</button></div><p className="verification-notes">{selectedRecord.notes}</p><div className="verification-actions"><button className="button button--signal button--small" disabled={!approvalReady} onClick={() => reviewRecord("Verified")} title={approvalReady ? "Approval requires an authorised administrator" : "Add an approved jurisdiction and traceable department contact first"} type="button"><Check size={15} /> {approvalReady ? "Approve as verified" : "Approval evidence incomplete"}</button><button className="button button--outline button--small" onClick={() => reviewRecord("Outdated")} type="button">Mark outdated</button><button className="button button--danger button--small" onClick={() => reviewRecord("Rejected")} type="button"><X size={15} /> Reject</button></div></article> : <div className="empty-state">No authority records match this filter.</div>}</div></section>

          {notice ? <p className="verification-notice" role="status"><Check size={16} /> {notice}</p> : null}

          <section id="audit" className="authority-panel audit-panel"><div className="panel-heading"><div><span className="panel-label">Immutable history target</span><h3>Audit trail</h3></div><History size={18} /></div><p className="source-intro">Every create, verify, reject, outdated, source change, jurisdiction change, and officer update must be persisted by the backend with the acting administrator identity. The current frontend preview shows the same audit shape without claiming durable storage.</p><div className="audit-list">{selectedRecord?.auditLog.map((entry) => <div className="audit-entry" key={`${entry.action}-${entry.date}`}><span className="audit-entry__dot" /><div><strong>{entry.action}</strong><small>{entry.date} · {entry.actor}</small><p>{entry.detail}</p></div></div>)}</div></section>

          <section className="authority-panel assignment-policy-panel"><div><span className="panel-label">Assignment guardrail</span><h3>Never route from unverified data.</h3><p>If an approved officer and approved jurisdiction exist, assign to the officer. Otherwise use the verified department. If neither exists, keep the case in manual review. This rule must be enforced again by the backend, not only by the client.</p></div><div className="policy-steps"><span>1 <b>Verified officer + boundary</b></span><span>2 <b>Verified department + boundary</b></span><span>3 <b>Manual assignment queue</b></span></div></section>
        </main>
      </div>
    </div>
  );
}
