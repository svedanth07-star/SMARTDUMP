/* Civic Fieldbook reminder: the mark is a strong spatial signal, never a decorative afterthought. */
import { Link } from "react-router-dom";

export default function Brand({ inverse = false }) {
  return (
    <Link className={`brand ${inverse ? "brand--inverse" : ""}`} to="/" aria-label="SmartDump home">
      <img src="/manus-storage/smartdump-logo_1d9d303e.png" alt="" />
      <span className="brand__wordmark">SmartDump</span>
    </Link>
  );
}
