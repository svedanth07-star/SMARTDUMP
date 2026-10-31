/* Civic Fieldbook reminder: public report history is filtered and legible, never overloaded. */
import { AlertCircle, Filter, LoaderCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ReportCard from "../components/ReportCard";
import { CATEGORIES, STATUS_OPTIONS } from "../data/reportOptions";
import { listReports } from "../services/reportService";

export default function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [categoryFilter, setCategoryFilter] = useState("All categories");

  useEffect(() => {
    let active = true;
    const loadReports = () => listReports()
      .then((items) => { if (active) setReports(items); })
      .catch(() => { if (active) setError("The mock report list could not be loaded. Please refresh and try again."); })
      .finally(() => { if (active) setLoading(false); });
    loadReports();
    const syncTimer = window.setInterval(loadReports, 5000);
    return () => { active = false; window.clearInterval(syncTimer); };
  }, []);

  const filteredReports = useMemo(() => reports.filter((report) => (
    (statusFilter === "All statuses" || report.status === statusFilter)
    && (categoryFilter === "All categories" || report.category === categoryFilter)
  )), [reports, statusFilter, categoryFilter]);

  return (
    <div className="reports-page">
      <div className="page-wrap">
      <header className="page-header">
        <div>
          <p className="eyebrow">Community record</p>
          <h1 className="page-title">Recent reports</h1>
          <p className="page-subtitle">A civic case ledger that keeps report references, places, urgency, and progress in one readable public record.</p>
        </div>
        <Link className="button button--signal" to="/report">Report garbage</Link>
      </header>

      <section className="ledger-register" aria-label="Community case ledger summary">
        <div><span>Register</span><strong>Mapped public cases</strong></div>
        <div><span>Reference</span><strong>12.9° N · 77.5° E</strong></div>
        <div><span>Record state</span><strong>{reports.length || "—"} cases in view</strong></div>
      </section>

      <div className="reports-controls" aria-label="Report filters">
        <div className="filter-field"><Filter size={16} />
          <label htmlFor="status-filter">Status</label>
          <select id="status-filter" onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
            <option>All statuses</option>
            {STATUS_OPTIONS.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div className="filter-field">
          <label htmlFor="category-filter">Category</label>
          <select id="category-filter" onChange={(event) => setCategoryFilter(event.target.value)} value={categoryFilter}>
            <option>All categories</option>
            {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
      </div>

      {loading ? <div className="loading-state"><LoaderCircle className="spin" size={28} /> Loading report history…</div> : null}
      {error ? <div className="empty-state"><div><AlertCircle size={28} /><h2>Unable to load reports</h2><p>{error}</p></div></div> : null}
      {!loading && !error && filteredReports.length ? <div className="reports-grid">{filteredReports.map((report) => <ReportCard key={report.id} report={report} />)}</div> : null}
      {!loading && !error && !filteredReports.length ? <div className="empty-state"><div><h2>No matching reports</h2><p>Try removing one of the filters or submit a report with another category.</p><button className="button button--outline" onClick={() => { setStatusFilter("All statuses"); setCategoryFilter("All categories"); }} type="button">Clear filters</button></div></div> : null}
      </div>
    </div>
  );
}
