/* Civic Fieldbook reminder: explain public value first, then make the reporting action unmistakable. */
import { ArrowRight, ClipboardCheck, ImagePlus, MapPinned, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

const steps = [
  { number: "01", title: "Add the evidence", copy: "Choose a clear photo from your device and add a short description of what needs attention.", icon: ImagePlus },
  { number: "02", title: "Pin the location", copy: "Use your device location, then place the marker exactly where it belongs.", icon: MapPinned },
  { number: "03", title: "Create a usable case", copy: "Your report is recorded with a reference number and routed for follow-up.", icon: ClipboardCheck },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero__art" aria-hidden="true" />
        <div className="hero__contours" aria-hidden="true" />
        <div className="hero__inner">
          <div className="hero__content">
            <p className="eyebrow">Civic waste reporting</p>
            <h1>Turn a dumping site into a report that can be acted on.</h1>
            <p className="hero__lede">
              SmartDump helps residents document waste concerns with a photo, an exact location, and the details that make follow-up easier.
            </p>
            <div className="hero-actions">
              <Link className="button button--signal" to="/report"><ImagePlus size={18} /> Report garbage</Link>
              <Link className="button button--outline" to="/reports">View reports <ArrowRight size={17} /></Link>
            </div>
            <p className="hero__note"><ShieldCheck size={17} /> A public report begins with a photo, a place, and a clear record.</p>
          </div>
        </div>
        <div className="hero-stats" aria-label="SmartDump report benefits">
          <div className="hero-stat"><strong>Photo</strong><span>Visual evidence</span></div>
          <div className="hero-stat"><strong>Pin</strong><span>Exact location</span></div>
          <div className="hero-stat"><strong>Case</strong><span>Trackable reference</span></div>
        </div>
      </section>

      <section className="how-it-works page-wrap" aria-labelledby="how-it-works-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">How it works</p>
            <h2 id="how-it-works-title">A clearer route from concern to action.</h2>
          </div>
          <p>Designed to collect useful public reports without asking residents to navigate a complex system.</p>
        </div>
        <div className="steps-grid">
          {steps.map(({ number, title, copy, icon: Icon }) => (
            <article className="step-card" key={number}>
              <span className="step-number">{number}</span>
              <Icon size={25} strokeWidth={1.6} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
        <div className="proof-strip">
          <div className="proof-strip__image" role="img" aria-label="Illustrative roadside waste report" />
          <div className="proof-strip__copy">
            <p className="eyebrow">Built for neighborhoods</p>
            <h2>Evidence that respects the place it comes from.</h2>
            <p>SmartDump is structured for everyday observations: a visible issue, a precise location, and a concise report that can later connect to municipal teams and AI-assisted analysis.</p>
            <Link className="button button--dark" to="/report">Start a report <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
