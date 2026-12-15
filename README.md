SmartDump
SmartDump is an AI-ready civic waste reporting platform for documenting illegal dumping, locating reports precisely, and coordinating cleanup between citizens and municipal authorities.
The current release is an integrated frontend and temporary backend MVP focused on Karnataka, with Greater Bengaluru and BSWML-oriented authority workflows. It supports the full report lifecycle from citizen submission to authority cleanup evidence and citizen confirmation or dispute.
What the MVP includes
Citizen portal
Submit a waste report with a photo selected from the device.
Choose a waste category and severity.
Pin the exact location on an interactive Leaflet map.
Use browser geolocation to recenter the map.
Click the map or drag the marker to refine the position.
View submitted reports and assignment progress.
Review cleanup evidence and confirm or dispute a resolution.
Authority portal
View a Karnataka-focused operations dashboard.
See report metrics, response pipeline status, severity distribution, and map-based cases.
Review the assigned authority work queue.
Accept assignments and start cleanup work.
Upload one or more JPEG, PNG, or WebP cleanup photographs.
Submit cleanup descriptions, completion dates, and remarks.
Track work awaiting citizen verification.
Authority Verification Centre
Maintain structured authority records for corporations, departments, officers, contacts, wards, and zones.
Track verification states such as Unverified, Pending Verification, Verified, Outdated, and Rejected.
Keep source URLs, source labels, verification dates, and audit history with each record.
Prevent incomplete authority records from becoming eligible for automatic assignment.
Keep manual review as the fallback when verified jurisdiction data is unavailable.
The authority register is designed for traceable government sources. Demo or seed records must not be treated as production-approved officer information until an authorised administrator verifies them against an official source.
User workflow
text

Citizen submits report
        |
        v
Temporary assignment queue
        |
        v
Authority accepts assignment
        |
        v
Authority starts cleanup
        |
        v
Authority uploads after-cleanup evidence
        |
        v
Citizen confirms or disputes resolution
        |
        v
Resolved or resolution disputed
Technology stack
React 19
Vite 7
React Router
Express
TypeScript for the server and project checks
JavaScript/JSX for the client
Leaflet and React Leaflet
OpenStreetMap-compatible map tiles
Lucide React icons
File-backed JSON persistence for the temporary MVP
pnpm
