import L from "leaflet";
import { AlertTriangle, ArrowUpRight, BarChart3, CheckCircle2, ClipboardList, ExternalLink, Filter, Layers3, MapPinned, ShieldCheck, TimerReset } from "lucide-react";
import { useMemo, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { authorityReports, dashboardStats, KARNATAKA_SOURCES, severityBreakdown, workflowSteps } from "../data/authorityData";
import StatusBadge from "../components/StatusBadge";

const markerIcons = {
  High: L.divIcon({ className: "authority-marker authority-marker--high", html: "<span></span>", iconSize: [22, 22], iconAnchor: [11, 11] }),
  Medium: L.divIcon({ className: "authority-marker authority-marker--medium", html: "<span></span>", iconSize: [22, 22], iconAnchor: [11, 11] }),
  Low: L.divIcon({ className: "authority-marker authority-marker--low", html: "<span></span>", iconSize: [22, 22], iconAnchor: [11, 11] }),
};

const statusTone = {
  Pending: "status-badge--pending",
  Assigned: "status-badge--assigned",
  "In Progress": "status-badge--in-progress",
  Resolved: "status-badge--resolved",
};

function StatCard({ item }) {
  return (
    <article className={`authority-stat authority-stat--${item.tone}`}>
      <span>{item.label}</span>
      <strong>{item.value}</strong>
      <small>{item.detail}</small>
    </article>
  );
}

export default function AuthorityPage() {
  const [severityFilter, setSeverityFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(authorityReports[0]?.id ?? "");
  const filteredReports = useMemo(
    () => severityFilter === "All" ? authorityReports : authorityReports.filter((report) => report.severity === severityFilter),
    [severityFilter],
  );
  const selectedReport = authorityReports.find((report) => report.id === selectedId) ?? authorityReports[0];
  const maxSeverity = Math.max(...severityBreakdown.map((item) => item.value), 1);

  return (
    <div className="authority-page">
      <div className="authority-shell">
        <aside className="authority-sidebar">
          <div>
            <div className="authority-kicker"><ShieldCheck size={15} /> Operations workspace</div>
            <h1>Karnataka<br /><em>Authority Portal</em></h1>
            <p className="authority-sidebar__copy">A focused control room for waste reports, jurisdiction review, and accountable field response.</p>
          </div>
          <nav className="authority-side-nav" aria-label="Authority portal navigation">
            <a className="is-active" href="#overview"><BarChart3 size={16} /> Overview</a>
            <a href="#queue"><ClipboardList size={16} /> Report queue <span>{authorityReports.length}</span></a>
            <a href="#map"><MapPinned size={16} /> Live map</a>
            <a href="#sources"><Layers3 size={16} /> Data sources</a>
            <a href="/authority/verification"><ShieldCheck size={16} /> Verify authorities</a>
            <a href="/authority/work"><ClipboardList size={16} /> Manage cleanup work</a>
          </nav>
          <div className="authority-sidebar__footer"><span className="authority-status-dot" /> Demo operations view<br /><small>Jurisdiction sync pending backend connection</small></div>
        </aside>

        <main className="authority-main">
          <header className="authority-topbar">
            <div><p className="eyebrow">Greater Bengaluru focus</p><h2>Good morning, Karnataka desk.</h2></div>
            <div className="authority-topbar__meta"><span><span className="live-dot" /> Data view refreshed just now</span><button className="button button--outline button--small" type="button"><TimerReset size={15} /> Review rules</button></div>
          </header>

          <section id="overview" className="authority-section authority-overview">
            <div className="authority-section-heading"><div><p className="eyebrow">Authority overview</p><h3>Make every report accountable.</h3></div><span className="source-badge">Karnataka pilot · Bengaluru</span></div>
            <div className="authority-stat-grid">{dashboardStats.map((item) => <StatCard key={item.label} item={item} />)}</div>
          </section>

          <section className="authority-grid authority-grid--top">
            <article className="authority-panel workflow-panel"><div className="panel-heading"><div><span className="panel-label">Response pipeline</span><h3>From signal to closure</h3></div><ArrowUpRight size={18} /></div><div className="workflow-list">{workflowSteps.map((step, index) => <div className="workflow-step" key={step.label}><span className={`workflow-step__number ${index === 0 ? "is-current" : ""}`}>{String(index + 1).padStart(2, "0")}</span><div><strong>{step.label}</strong><small>{step.count} cases</small></div>{index < workflowSteps.length - 1 ? <span className="workflow-line" /> : null}</div>)}</div></article>
            <article className="authority-panel severity-panel"><div className="panel-heading"><div><span className="panel-label">Transparent assessment</span><h3>Severity mix</h3></div><AlertTriangle size={18} /></div><div className="severity-bars">{severityBreakdown.map((item) => <div className="severity-bar" key={item.label}><div><span>{item.label}</span><strong>{item.value}</strong></div><div className="severity-bar__track"><span style={{ width: `${(item.value / maxSeverity) * 100}%`, background: item.color }} /></div></div>)}</div><p className="panel-note">Critical is reserved for verified hazardous exposure or urgent public-risk conditions. Proximity alone does not determine the level.</p></article>
          </section>

          <section id="map" className="authority-panel authority-map-panel"><div className="panel-heading"><div><span className="panel-label">Spatial operations</span><h3>Reports across Greater Bengaluru</h3></div><span className="map-legend"><i className="legend-dot legend-dot--high" /> High <i className="legend-dot legend-dot--medium" /> Medium <i className="legend-dot legend-dot--low" /> Low</span></div><div className="authority-map-wrap"><MapContainer center={[12.9716, 77.5946]} zoom={12} scrollWheelZoom className="authority-map"><TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />{authorityReports.map((report) => <Marker key={report.id} icon={markerIcons[report.severity] ?? markerIcons.Medium} position={[report.coordinates.lat, report.coordinates.lng]} eventHandlers={{ click: () => setSelectedId(report.id) }}><Popup><strong>{report.id} · {report.category}</strong><br />{report.jurisdiction.corporation}<br />{report.status} · {report.severity}</Popup></Marker>)}</MapContainer><div className="authority-map-callout"><MapPinned size={16} /><span><strong>{selectedReport?.id}</strong> selected</span><small>{selectedReport?.locationLabel}</small></div></div></section>

          <section id="queue" className="authority-panel queue-panel"><div className="panel-heading"><div><span className="panel-label">Action queue</span><h3>Reports requiring attention</h3></div><div className="queue-filter"><Filter size={15} /><select aria-label="Filter by severity" value={severityFilter} onChange={(event) => setSeverityFilter(event.target.value)}><option>All</option><option>High</option><option>Medium</option><option>Low</option></select></div></div><div className="authority-table-wrap"><table className="authority-table"><thead><tr><th>Case</th><th>Jurisdiction</th><th>Assessment</th><th>Response target</th><th>Status</th></tr></thead><tbody>{filteredReports.map((report) => <tr className={report.id === selectedId ? "is-selected" : ""} key={report.id} onClick={() => setSelectedId(report.id)}><td><strong>{report.id}</strong><small>{report.category}<br />{report.locationLabel}</small></td><td><strong>{report.jurisdiction.corporation}</strong><small>{report.jurisdiction.zone} zone · {report.jurisdiction.ward}</small></td><td><span className={`severity-chip severity-chip--${report.severity.toLowerCase()}`}>{report.severity}</span><small>{report.assessmentNote}</small></td><td><strong>{report.targetResponse}</strong><small>{report.proximity}</small></td><td><span className={`status-badge ${statusTone[report.status]}`}>{report.status}</span><small>{report.assignmentStatus}</small></td></tr>)}</tbody></table></div></section>

          <section id="sources" className="authority-panel sources-panel"><div className="panel-heading"><div><span className="panel-label">Source register</span><h3>Use verified Karnataka data</h3></div><ExternalLink size={18} /></div><p className="source-intro">The pilot keeps government and public reference sources visible. Officer contacts, ward matches, and work assignments remain unverified until a backend jurisdiction service is connected.</p><div className="source-grid">{KARNATAKA_SOURCES.map((source) => <a className="source-card" href={source.url} key={source.label} target="_blank" rel="noreferrer"><span className="source-card__status">{source.status}</span><strong>{source.label} <ExternalLink size={13} /></strong><small>{source.detail}</small></a>)}</div></section>
        </main>
      </div>
    </div>
  );
}
