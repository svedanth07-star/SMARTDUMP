/* Civic Fieldbook reminder: report cards preserve public record clarity without dashboard clutter. */
import { Building2, MapPin, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import StatusBadge from "./StatusBadge";
import { formatCoordinates, formatDate } from "../utils/format";
import { citizenAction } from "../services/reportService";

export default function ReportCard({ report }) {
  const [disputeOpen, setDisputeOpen] = useState(false);
  const [disputeText, setDisputeText] = useState("");
  const [workflow, setWorkflow] = useState(report);
  const [notice, setNotice] = useState("");
  const assignment = workflow.authorityAssignment ?? workflow.assignment ?? {};
  const isVerified = assignment.verificationStatus === "Verified";

  useEffect(() => setWorkflow(report), [report]);

  async function verify(action) {
    try {
      const record = await citizenAction(report.id, action, action === "dispute" ? { explanation: disputeText } : undefined);
      setWorkflow({ ...workflow, ...record.report, assignment: record.assignment, cleanupEvidence: record.report.cleanupEvidence, workflowStatus: record.report.workflowStatus, citizenVerificationStatus: record.report.citizenVerificationStatus });
      setNotice(action === "confirm" ? "Cleanup confirmed." : "Dispute submitted for administrator review.");
      setDisputeOpen(false);
    } catch (error) { setNotice(error.message); }
  }

  const evidence = workflow.cleanupEvidence;

  return (
    <article className="report-card">
      <div className="report-card__topline">
        <span className="report-id">{report.id}</span>
        <StatusBadge value={workflow.workflowStatus ? (workflow.workflowStatus === "IN_PROGRESS" ? "In Progress" : workflow.workflowStatus.replaceAll("_", " ")) : report.status} />
      </div>
      <h3>{report.category}</h3>
      <p className="report-card__description">{report.description}</p>
      <div className="report-card__meta">
        <span><MapPin size={15} /> {report.locationLabel ?? formatCoordinates(report.coordinates)}</span>
        <span>{formatDate(report.submittedAt)}</span>
      </div>
      <div className="report-card__footer">
        <StatusBadge value={report.severity} kind="severity" />
      </div>
      <div className="public-assignment" aria-label="Authority assignment summary">
        <div className="public-assignment__heading"><ShieldCheck size={14} /><span>Authority assignment</span><b>{isVerified ? "Verified source" : "Manual review"}</b></div>
        <div className="public-assignment__grid">
          <span><small>Corporation</small><strong>{isVerified ? assignment.corporation : "Not yet verified"}</strong></span>
          <span><small>Department</small><strong>{isVerified ? assignment.department : "Authority review queue"}</strong></span>
          <span><small>Officer</small><strong>{isVerified && assignment.officerName ? assignment.officerName : "Not published"}</strong></span>
          <span><small>Official contact</small><strong>{isVerified && assignment.officeContact ? assignment.officeContact : "Not published"}</strong></span>
        </div>
        <div className="public-assignment__id"><Building2 size={13} /> Assignment ID: {assignment.assignmentId ?? "Not issued until verified"}</div>
      </div>
      {workflow.originalImage?.dataUrl || evidence ? <div className="before-after" aria-label="Cleanup evidence comparison"><div><span>Before</span>{workflow.originalImage?.dataUrl ? <img src={workflow.originalImage.dataUrl} alt="Original citizen report" /> : <div className="before-after__empty">Original image reference unavailable</div>}</div><div><span>After</span>{evidence?.afterImages?.[0]?.dataUrl ? <img src={evidence.afterImages[0].dataUrl} alt="Authority cleanup evidence" /> : <div className="before-after__empty">Awaiting cleanup evidence</div>}</div></div> : null}
      {evidence ? <div className="citizen-verification"><div><small>Authority remarks</small><strong>{evidence.remarks || "No additional remarks"}</strong><small>Submitted {new Date(evidence.uploadedAt).toLocaleString()}</small></div>{workflow.workflowStatus === "AWAITING_VERIFICATION" ? <div className="citizen-verification__actions"><button className="button button--signal button--small" onClick={() => verify("confirm")} type="button">Confirm cleanup</button><button className="button button--outline button--small" onClick={() => setDisputeOpen((current) => !current)} type="button">Report incomplete</button></div> : null}{disputeOpen ? <div className="citizen-dispute"><textarea value={disputeText} onChange={(event) => setDisputeText(event.target.value)} placeholder="Tell the authority what remains incomplete." /><button className="button button--danger button--small" onClick={() => verify("dispute")} type="button">Submit dispute</button></div> : null}{notice ? <p>{notice}</p> : null}</div> : null}
    </article>
  );
}
