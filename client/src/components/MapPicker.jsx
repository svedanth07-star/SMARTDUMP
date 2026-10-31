/* Civic Fieldbook reminder: the map is evidence; coordinates and controls must remain explicit. */
import L from "leaflet";
import { Crosshair, MapPin } from "lucide-react";
import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { DEFAULT_COORDINATES } from "../data/reportOptions";
import { formatCoordinates } from "../utils/format";

const reportMarker = L.divIcon({
  className: "smartdump-marker-shell",
  html: '<span class="smartdump-marker"><span></span></span>',
  iconSize: [36, 36],
  iconAnchor: [18, 34],
});

function RecenterMap({ coordinates }) {
  const map = useMap();

  useEffect(() => {
    if (!coordinates) return;
    const nextZoom = Math.max(map.getZoom(), 15);
    const currentCenter = map.getCenter();
    const distance = currentCenter.distanceTo([coordinates.lat, coordinates.lng]);
    if (distance > 2) {
      map.flyTo([coordinates.lat, coordinates.lng], nextZoom, { duration: 0.55 });
    }
  }, [coordinates, map]);

  return null;
}

function MapClickHandler({ onChange }) {
  useMapEvents({
    click(event) {
      onChange({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });
  return null;
}

export default function MapPicker({ coordinates, onChange, onLocate, locating, error }) {
  const markerPosition = coordinates ?? DEFAULT_COORDINATES;

  return (
    <section className="map-section" aria-labelledby="location-title">
      <div className="section-heading section-heading--compact">
        <div>
          <p className="eyebrow">02 · Place</p>
          <h2 id="location-title">Pin the exact spot</h2>
        </div>
        <button className="button button--dark button--small" type="button" onClick={onLocate} disabled={locating}>
          <Crosshair size={16} />
          {locating ? "Finding you…" : "Use my location"}
        </button>
      </div>

      <p className="map-intro">Use your browser location, then drag the marker or click the map to refine the report position.</p>

      <div className={`coordinates-row${coordinates ? " coordinates-row--confirmed" : ""}`} aria-live="polite">
        <MapPin size={18} aria-hidden="true" />
        <span>{coordinates ? formatCoordinates(coordinates) : "No confirmed location yet"}</span>
        <span className="coordinate-note">{coordinates ? "Live report pin" : "Click the map or drag the pin to set the exact spot."}</span>
      </div>

      {error ? <p className="inline-error" role="alert">{error}</p> : null}

      <div className="map-frame">
        <MapContainer center={[markerPosition.lat, markerPosition.lng]} zoom={13} scrollWheelZoom className="report-map">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onChange={onChange} />
          {coordinates ? <RecenterMap coordinates={coordinates} /> : null}
          <Marker
            draggable
            icon={reportMarker}
            position={[markerPosition.lat, markerPosition.lng]}
            eventHandlers={{
              dragend: (event) => {
                const point = event.target.getLatLng();
                onChange({ lat: point.lat, lng: point.lng });
              },
            }}
          />
        </MapContainer>
        <div className="map-instruction">Drag or click to adjust</div>
      </div>
    </section>
  );
}
