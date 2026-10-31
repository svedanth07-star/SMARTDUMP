/* Civic Fieldbook reminder: success is a public-record receipt—concise, calm, and traceable. */
import { Check, ClipboardCheck } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import StatusBadge from "../components/StatusBadge";
import { formatCoordinates, formatDate } from "../utils/format";

export default function ConfirmationPage() {
  const { state } = useLocation();
  const report = state?.report;

  if (!report) {
    return (
      <section className="confirmation confirmation--empty">
        <div className="confirmation__side">
          <div>
            <span className="confirmation__stamp"><ClipboardCheck size={26} /></span>
            <p className="eyebrow">Case receipt</p>
            <h1>Every public report deserves a clear record.</h1>
          </div>
          <p>A receipt appears here when a report is submitted during this browser session.</p>
        </div>
        <div className="confirmation__panel">
          <div className="confirmation-card confirmation-card--empty">
            <p className="confirmation-card__status"><ClipboardCheck size={16} /> Field record</p>
            <h2>No receipt is currently open.</h2>
            <p className="confirmation-card__copy">Begin a public report to create a case reference, pin a precise location, and keep the field details together.</p>
            <div className="confirmation-register" aria-label="Receipt requirements">
              <span>01 · Evidence</span>
              <span>02 · Place</span>
              <span>03 · Case</span>
            </div>
            <Link className="button button--dark" to="/report">Create a report</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="confirmation">
      <div className="confirmation__side">
        <div>
          <span className="confirmation__stamp"><Check size={26} /></span>
          <p className="eyebrow">Report received</p>
          <h1>Thank you for making the issue visible.</h1>
        </div>
        <p>This receipt holds the case details in your browser while connected civic workflows are prepared.</p>
      </div>
      <div className="confirmation__panel">
        <div className="confirmation-card">
          <p className="confirmation-card__status"><ClipboardCheck size={16} /> Submission receipt</p>
          <h2>Your reference is {report.id}.</h2>
          <ul className="confirmation-detail-list">
            <li><span>Status</span><strong><StatusBadge value={report.status} /></strong></li>
            <li><span>Category</span><strong>{report.category}</strong></li>
            <li><span>Severity preview</span><strong>{report.severity}</strong></li>
            <li><span>Location</span><strong>{formatCoordinates(report.coordinates)}</strong></li>
            <li><span>Submitted</span><strong>{formatDate(report.submittedAt, true)}</strong></li>
          </ul>
          <Link className="button button--dark" to="/">Return to home</Link>
        </div>
      </div>
    </section>
  );
}
