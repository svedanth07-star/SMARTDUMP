/* Civic Fieldbook reminder: report cards preserve public record clarity without dashboard clutter. */
import { MapPin } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatCoordinates, formatDate } from "../utils/format";

export default function ReportCard({ report }) {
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
    </article>
  );
}
