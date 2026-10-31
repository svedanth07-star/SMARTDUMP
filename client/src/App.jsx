/* Civic Fieldbook reminder: use clear routes, calm civic authority, and explicit escape paths. */
import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell";
import ConfirmationPage from "./pages/ConfirmationPage";
import AuthorityPage from "./pages/AuthorityPage";
import AuthorityVerificationPage from "./pages/AuthorityVerificationPage";
import AuthorityWorkPage from "./pages/AuthorityWorkPage";
import HomePage from "./pages/HomePage";
import ReportPage from "./pages/ReportPage";
import ReportsPage from "./pages/ReportsPage";

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/report" element={<ReportPage />} />
        <Route path="/confirmation" element={<ConfirmationPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/authority" element={<AuthorityPage />} />
        <Route path="/authority/verification" element={<AuthorityVerificationPage />} />
        <Route path="/authority/work" element={<AuthorityWorkPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
