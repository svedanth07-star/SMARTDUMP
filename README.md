# SmartDump
### Turning Waste Reports into Verified Action.

**An AI-ready civic waste reporting and municipal cleanup coordination platform.**

SmartDump is a civic technology platform designed to help citizens report illegal waste dumping, identify exact dumping locations, and coordinate cleanup operations with municipal authorities.

The platform connects citizens and municipal authorities through a structured reporting and resolution workflow, improving visibility, accountability, and coordination in waste management.

Initially focused on Karnataka, with a Greater Bengaluru pilot context, SmartDump aims to support smarter and more transparent civic waste management.

---

## 🌍 Problem Statement

Illegal waste dumping is a persistent urban challenge. Reporting mechanisms can lack precise location information, transparent progress tracking, and effective coordination between citizens and responsible authorities.

SmartDump addresses these challenges through a centralized platform that connects waste reporting, authority assignment, cleanup operations, and citizen verification.

## ✨ Key Features

### 👤 Citizen Portal
- Submit illegal waste dumping reports with photographs.
- Categorize waste and specify severity.
- Pinpoint dumping locations using an interactive map.
- Use browser geolocation to identify current coordinates.
- Track submitted reports and assignment progress.
- Review cleanup evidence.
- Confirm or dispute completed cleanup operations.

### 🏛️ Municipal Authority Portal
- Karnataka-focused operations dashboard.
- Monitor report metrics and severity distribution.
- View cases through an interactive map.
- Manage assigned cleanup requests.
- Accept assignments and initiate cleanup operations.
- Upload before/after cleanup evidence.
- Record completion dates, descriptions, and remarks.
- Track cases awaiting citizen verification.

### 🔎 Authority Verification Centre
- Maintain structured records of municipal corporations, departments, officers, contacts, wards, and zones.
- Track authority verification statuses.
- Maintain source URLs and verification history.
- Prevent incomplete authority records from being automatically assigned.
- Support manual review when verified jurisdiction information is unavailable.

### 📍 Interactive Mapping
- Leaflet-based interactive maps.
- OpenStreetMap-compatible map tiles.
- Browser geolocation.
- Click-to-pin location selection.
- Draggable location markers.
- Live latitude and longitude display.

### 🔄 End-to-End Report Lifecycle

1. Citizen submits a waste dumping report.
2. Report enters the temporary assignment queue.
3. Authority accepts the assignment.
4. Authority begins cleanup operations.
5. Cleanup evidence is uploaded.
6. Citizen reviews the submitted evidence.
7. Citizen confirms or disputes the resolution.

---

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 19 |
| Build Tool | Vite 7 |
| Routing | React Router |
| Backend | Express |
| Server Language | TypeScript |
| Client Language | JavaScript / JSX |
| Mapping | Leaflet, React Leaflet |
| Map Data | OpenStreetMap-compatible tiles |
| Icons | Lucide React |
| Persistence | File-backed JSON |
| Package Manager | pnpm |

## 🏗️ System Architecture

SmartDump follows a frontend and backend architecture.

- **Client:** Handles citizen reporting, authority dashboards, maps, and workflow interfaces.
- **Server:** Provides Express API endpoints for report management and workflow transitions.
- **Workflow Store:** Maintains report records, assignments, evidence, citizen decisions, and audit entries.
- **Mapping Layer:** Provides geographical location selection and visualization.


## 📂 Project Structure

```text
smartdump-frontend/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── data/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
│
├── server/
│   ├── index.ts
│   ├── workflowApi.ts
│   └── workflowStore.ts
│
├── shared/
│
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
└── vite.config.ts
```



## 🔐 Security and Data Handling

The current MVP includes:
- Role-based workflow checks.
- Citizen report ownership and authority-scope checks.
- Structured authority verification records.
- Audit entries for workflow activities.
- Local runtime data separation through Git-ignored storage.

**Current limitations:**

- Authentication currently uses development request headers rather than production authentication.
- Workflow records use JSON file-backed persistence.
- Production-grade database and private object storage are not yet implemented.

The application is a development MVP and should not be deployed as a production government service without the necessary security and infrastructure improvements.

## 🛣️ Future Development

Potential future improvements include:

- AI-assisted waste classification from uploaded photographs.
- Automated geographical authority assignment.
- Integration with verified municipal jurisdiction boundaries.
- Production authentication and authorization.
- PostgreSQL-backed data persistence.
- Secure cloud storage for report and cleanup photographs.
- Automated notifications and resolution reminders.
- Advanced civic waste analytics and reporting dashboards.

These are planned improvements, not claims about existing functionality.


## 🌱 Project Focus

SmartDump is initially designed around Karnataka's municipal and solid-waste-management context, with a Greater Bengaluru pilot focus.

The project explores how technology can improve civic participation, municipal coordination, and accountability in urban waste management.

**SmartDump — From Reporting Waste to Verifying Change.**

---

📸 Screenshots
<img width="1686" height="933" alt="faf027f2-b119-4e35-a9c5-64f786f5b259" src="https://github.com/user-attachments/assets/5dcb794a-0a98-4e66-b5b0-f44c73ec2267" />
<img width="1065" height="1476" alt="5581d8b9-5f62-4c34-b151-f4e25e58058b" src="https://github.com/user-attachments/assets/1efca900-46e0-40e1-a6fa-8a57a3058273" />
<img width="1801" height="873" alt="811c66a0-6c1a-4ec5-b43c-30026af49c9e" src="https://github.com/user-attachments/assets/ed39cfc4-79d1-4d29-8c4d-d12ce327d67e" />
<img width="1628" height="966" alt="e8b26eef-3e38-462e-b06f-e52a53d41797" src="https://github.com/user-attachments/assets/a9be35e4-0331-4e30-8ecb-bb3333c51cfe" />

