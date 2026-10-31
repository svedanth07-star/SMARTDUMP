/* Civic Fieldbook reminder: compact bordered stamps create a calm, readable status language. */
const slugify = (value) => value.toLowerCase().replaceAll(" ", "-");

export default function StatusBadge({ value, kind = "status" }) {
  return <span className={`status-badge status-badge--${kind} status-badge--${slugify(value)}`}>{value}</span>;
}
