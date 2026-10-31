export function formatCoordinates(coordinates) {
  if (!coordinates) return "Location not captured";
  return `${coordinates.lat.toFixed(5)}°, ${coordinates.lng.toFixed(5)}°`;
}

export function formatDate(value, includeTime = false) {
  const options = includeTime
    ? { dateStyle: "medium", timeStyle: "short" }
    : { day: "2-digit", month: "short", year: "numeric" };
  return new Intl.DateTimeFormat("en-GB", options).format(new Date(value));
}
