/* Civic Fieldbook reminder: each field is evidence. Keep validation local, useful, and easy to recover from. */
import { AlertCircle, ImagePlus, LoaderCircle, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MapPicker from "../components/MapPicker";
import { CATEGORIES, SEVERITIES } from "../data/reportOptions";
import { submitReport } from "../services/reportService";

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ReportPage() {
  const navigate = useNavigate();
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [coordinates, setCoordinates] = useState(null);
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [severity, setSeverity] = useState("Medium");
  const [errors, setErrors] = useState({});
  const [locationError, setLocationError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [locating, setLocating] = useState(false);

  useEffect(() => () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  function setSelectedImage(file) {
    setSubmissionError("");
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setErrors((current) => ({ ...current, image: "Use a JPG, PNG, or WEBP image." }));
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setErrors((current) => ({ ...current, image: "Choose an image smaller than 8 MB." }));
      return;
    }

    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
    setErrors((current) => ({ ...current, image: undefined }));
  }

  function handleImageChange(event) {
    setSelectedImage(event.target.files?.[0]);
  }

  function handleLocation() {
    setLocationError("");
    setSubmissionError("");
    if (!navigator.geolocation) {
      setLocationError("This browser does not support location capture. Click the map to place the report instead.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({ lat: position.coords.latitude, lng: position.coords.longitude });
        setErrors((current) => ({ ...current, location: undefined }));
        setLocating(false);
      },
      (error) => {
        const messages = {
          1: "Location permission was denied. You can still click the map to place the marker.",
          2: "Your location is currently unavailable. Try again or place the marker on the map.",
          3: "Location capture timed out. Try again or place the marker on the map.",
        };
        setLocationError(messages[error.code] ?? "We could not capture your location. Click the map to place the marker.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }

  function handleMapChange(nextCoordinates) {
    setCoordinates(nextCoordinates);
    setLocationError("");
    setErrors((current) => ({ ...current, location: undefined }));
  }

  function validate() {
    const nextErrors = {};
    if (!image) nextErrors.image = "Add a photo so the concern can be documented.";
    if (!coordinates) nextErrors.location = "Capture or place a location for this report.";
    if (!description.trim()) nextErrors.description = "Describe what needs attention.";
    if (!category) nextErrors.category = "Choose the waste category that fits best.";
    if (!severity) nextErrors.severity = "Choose a severity preview.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmissionError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const imageDataUrl = await fileToDataUrl(image);
      const report = await submitReport({ image, imageDataUrl, coordinates, description: description.trim(), category, severity });
      navigate("/confirmation", { state: { report } });
    } catch (error) {
      setSubmissionError(error.message || "Your report could not be submitted. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="report-page">
      <div className="page-wrap">
        <div className="report-layout">
          <aside className="report-rail" aria-label="Report steps">
            <p className="eyebrow">New field report</p>
            <h1 className="report-rail__title">Make the issue clear.</h1>
            <ol className="rail-steps">
              <li className="active"><span>01</span> Evidence</li>
              <li className={coordinates ? "active" : ""}><span>02</span> Place</li>
              <li className={description && category ? "active" : ""}><span>03</span> Detail</li>
            </ol>
          </aside>

          <form className="report-content" onSubmit={handleSubmit} noValidate>
            <section className="form-section" aria-labelledby="evidence-title">
              <p className="eyebrow">01 · Evidence</p>
              <h2 id="evidence-title">Add a clear photo</h2>
              <p className="form-intro">Choose a clear photo from your device. JPG, PNG and WEBP files up to 8 MB are accepted.</p>
              <div className="upload-grid">
                <label className="upload-area">
                  <input accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} type="file" />
                  <span className="upload-area__icon"><ImagePlus size={22} /></span>
                  <strong>{image ? "Replace selected photo" : "Choose a photo"}</strong>
                  <span>JPG, PNG or WEBP · maximum 8 MB</span>
                </label>
                <div className="image-preview">
                  {imagePreview ? <img src={imagePreview} alt="Selected waste report preview" /> : <div className="image-preview__empty">Your selected photo will appear here.</div>}
                </div>
              </div>
              {errors.image ? <p className="field-error" role="alert">{errors.image}</p> : null}
            </section>

            <MapPicker
              coordinates={coordinates}
              error={errors.location || locationError}
              locating={locating}
              onChange={handleMapChange}
              onLocate={handleLocation}
            />

            <section className="form-section" aria-labelledby="details-title">
              <p className="eyebrow">03 · Detail</p>
              <h2 id="details-title">Describe what you found</h2>
              <p className="form-intro">Give enough information for a future review team to understand the issue without returning to the site.</p>
              <div className="form-grid">
                <div className="field field--full">
                  <label htmlFor="description">What needs attention?</label>
                  <textarea
                    id="description"
                    maxLength={600}
                    onChange={(event) => { setDescription(event.target.value); setErrors((current) => ({ ...current, description: undefined })); }}
                    placeholder="For example: several bags and loose plastic have been left beside the footpath, blocking the drainage edge."
                    value={description}
                  />
                  {errors.description ? <p className="field-error" role="alert">{errors.description}</p> : null}
                </div>
                <div className="field">
                  <label htmlFor="category">Waste category</label>
                  <select id="category" onChange={(event) => { setCategory(event.target.value); setErrors((current) => ({ ...current, category: undefined })); }} value={category}>
                    <option value="">Choose category</option>
                    {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                  {errors.category ? <p className="field-error" role="alert">{errors.category}</p> : null}
                </div>
                <div className="field">
                  <span className="fieldset-label" id="severity-label">Severity preview</span>
                  <div aria-labelledby="severity-label" className="severity-options" role="radiogroup">
                    {SEVERITIES.map((item) => (
                      <label key={item}>
                        <input checked={severity === item} name="severity" onChange={() => { setSeverity(item); setErrors((current) => ({ ...current, severity: undefined })); }} type="radio" value={item} />
                        <span>{item}</span>
                      </label>
                    ))}
                  </div>
                  {errors.severity ? <p className="field-error" role="alert">{errors.severity}</p> : null}
                </div>
              </div>
              <p className="ai-note"><Sparkles size={17} /> This is your severity preview. A future AI-assisted review may help assess severity, but it will never treat this client-side choice as authoritative.</p>
              {submissionError ? <p className="inline-error" role="alert"><AlertCircle size={15} /> {submissionError}</p> : null}
              <div className="submit-row">
                <p>This preview keeps the report record in your browser while civic-service connections are prepared.</p>
                <button className="button button--signal" disabled={submitting} type="submit">
                  {submitting ? <><LoaderCircle className="spin" size={17} /> Submitting report…</> : "Submit report"}
                </button>
              </div>
            </section>
          </form>
        </div>
      </div>
    </div>
  );
}
