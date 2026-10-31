/* Civic Fieldbook reminder: report cards preserve public record clarity without dashboard clutter. */
import { Building2, MapPin, ShieldCheck } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatCoordinates, formatDate } from "../utils/format";

export default function ReportCard({ report }) {
  const assignment = report.authorityAssignment ?? {};
  const isVerified = assignment.verificationStatus === "Verified";

  return (
    <article className="report-card">
      <div className="report-card__topline">
        <span className="report-id">{report.id}</span>
        <StatusBadge value={report.status} />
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
    </article>
  );
}
