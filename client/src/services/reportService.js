import { mockReports } from "../data/mockReports";

let submittedReports = [];
let reportSequence = 43;

const pause = (milliseconds) =>
  new Promise((resolve) => window.setTimeout(resolve, milliseconds));

export async function listReports() {
  await pause(350);
  return [...submittedReports, ...mockReports];
}

export async function submitReport(payload) {
  await pause(1050);

  if (payload.description.toLowerCase().includes("simulate failure")) {
    throw new Error("The mock service could not submit this report. Please try again.");
  }

  const report = {
    id: `SD-${String(reportSequence).padStart(4, "0")}`,
    category: payload.category,
    severity: payload.severity,
    status: "Pending",
    coordinates: payload.coordinates,
    locationLabel: `Pinned location · ${payload.coordinates.lat.toFixed(5)}, ${payload.coordinates.lng.toFixed(5)}`,
    description: payload.description,
    imageName: payload.image?.name ?? "Uploaded image",
    submittedAt: new Date().toISOString(),
  };

  reportSequence += 1;
  submittedReports = [report, ...submittedReports];
  return report;
}
