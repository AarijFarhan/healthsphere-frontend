import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import ErrorBoundary, { RouteErrorBoundary } from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// ── Public pages ──
import LandingPage from './pages/public/LandingPage';
import FeaturesPage from './pages/public/FeaturesPage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';
import LoginPage from './pages/public/LoginPage';
import ForgotPasswordPage from './pages/public/ForgotPasswordPage';
import ResetPasswordPage from './pages/public/ResetPasswordPage';

// ── Patient pages ──
import PatientOverview from './pages/dashboard/PatientOverview';
import PatientTimeline from './pages/dashboard/PatientTimeline';
import PatientLabs from './pages/dashboard/PatientLabs';
import PatientInsights from './pages/dashboard/PatientInsights';
import PatientDocuments from './pages/dashboard/PatientDocuments';
import PatientAppointments from './pages/dashboard/PatientAppointments';
import PatientSettings from './pages/dashboard/PatientSettings';
import AIChatPage from './pages/dashboard/AIChatPage';
import MedicationsPage from './pages/dashboard/MedicationsPage';
import SymptomsPage from './pages/dashboard/SymptomsPage';
import ReportsPage from './pages/dashboard/ReportsPage';
import NotificationsPage from './pages/dashboard/NotificationsPage';

// ── Clinician pages ──
import ClinicianDashboard from './pages/dashboard/ClinicianDashboard';
import ClinicianPatients from './pages/dashboard/ClinicianPatients';
import ClinicianAnalytics from './pages/dashboard/ClinicianAnalytics';
import ClinicianAppointments from './pages/dashboard/ClinicianAppointments';

// ── Admin pages ──
import AdminDashboard from './pages/dashboard/AdminDashboard';
import AdminResourcePage from './pages/dashboard/AdminResourcePage';

// ── Layout wrapper for public pages ──
function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <ErrorBoundary level="section">{children}</ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <AuthProvider>
        <RouteErrorBoundary>
          <Routes>
            {/* ─── PUBLIC ROUTES ─── */}
            <Route path="/" element={<PublicLayout><LandingPage /></PublicLayout>} />
            <Route path="/features" element={<PublicLayout><FeaturesPage /></PublicLayout>} />
            <Route path="/how-it-works" element={<PublicLayout><HowItWorksPage /></PublicLayout>} />
            <Route path="/pricing" element={<PublicLayout><LandingPage /></PublicLayout>} />
            <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
            <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* ─── PATIENT DASHBOARD ─── */}
            <Route path="/dashboard/patient" element={<ProtectedRoute roles={['patient']}><PatientOverview /></ProtectedRoute>} />
            <Route path="/dashboard/patient/timeline" element={<ProtectedRoute roles={['patient']}><PatientTimeline /></ProtectedRoute>} />
            <Route path="/dashboard/patient/labs" element={<ProtectedRoute roles={['patient']}><PatientLabs /></ProtectedRoute>} />
            <Route path="/dashboard/patient/insights" element={<ProtectedRoute roles={['patient']}><PatientInsights /></ProtectedRoute>} />
            <Route path="/dashboard/patient/chat" element={<ProtectedRoute roles={['patient']}><AIChatPage /></ProtectedRoute>} />
            <Route path="/dashboard/patient/documents" element={<ProtectedRoute roles={['patient']}><PatientDocuments /></ProtectedRoute>} />
            <Route path="/dashboard/patient/appointments" element={<ProtectedRoute roles={['patient']}><PatientAppointments /></ProtectedRoute>} />
            <Route path="/dashboard/patient/medications" element={<ProtectedRoute roles={['patient']}><MedicationsPage /></ProtectedRoute>} />
            <Route path="/dashboard/patient/symptoms" element={<ProtectedRoute roles={['patient']}><SymptomsPage /></ProtectedRoute>} />
            <Route path="/dashboard/patient/reports" element={<ProtectedRoute roles={['patient']}><ReportsPage /></ProtectedRoute>} />
            <Route path="/dashboard/patient/notifications" element={<ProtectedRoute roles={['patient']}><NotificationsPage /></ProtectedRoute>} />
            <Route path="/dashboard/patient/settings" element={<ProtectedRoute roles={['patient']}><PatientSettings /></ProtectedRoute>} />

            {/* ─── CLINICIAN DASHBOARD ─── */}
            <Route path="/dashboard/clinician" element={<ProtectedRoute roles={['clinician']}><ClinicianDashboard /></ProtectedRoute>} />
            <Route path="/dashboard/clinician/patients" element={<ProtectedRoute roles={['clinician']}><ClinicianPatients /></ProtectedRoute>} />
            <Route path="/dashboard/clinician/appointments" element={<ProtectedRoute roles={['clinician']}><ClinicianAppointments /></ProtectedRoute>} />
            <Route path="/dashboard/clinician/analytics" element={<ProtectedRoute roles={['clinician']}><ClinicianAnalytics /></ProtectedRoute>} />
            <Route path="/dashboard/clinician/chat" element={<ProtectedRoute roles={['clinician']}><AIChatPage /></ProtectedRoute>} />
            <Route path="/dashboard/clinician/notifications" element={<ProtectedRoute roles={['clinician']}><NotificationsPage /></ProtectedRoute>} />
            <Route path="/dashboard/clinician/settings" element={<ProtectedRoute roles={['clinician']}><PatientSettings /></ProtectedRoute>} />

            {/* ─── ADMIN DASHBOARD ─── */}
            <Route path="/dashboard/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/dashboard/admin/patients" element={<ProtectedRoute roles={['admin']}><ClinicianPatients /></ProtectedRoute>} />
            <Route path="/dashboard/admin/users" element={<ProtectedRoute roles={['admin']}><AdminResourcePage resource="users" /></ProtectedRoute>} />
            <Route path="/dashboard/admin/clinicians" element={<ProtectedRoute roles={['admin']}><AdminResourcePage resource="clinicians" /></ProtectedRoute>} />
            <Route path="/dashboard/admin/facilities" element={<ProtectedRoute roles={['admin']}><AdminResourcePage resource="facilities" /></ProtectedRoute>} />
            <Route path="/dashboard/admin/medical-records" element={<ProtectedRoute roles={['admin']}><AdminResourcePage resource="medical-records" /></ProtectedRoute>} />
            <Route path="/dashboard/admin/lab-results" element={<ProtectedRoute roles={['admin']}><AdminResourcePage resource="lab-results" /></ProtectedRoute>} />
            <Route path="/dashboard/admin/documents" element={<ProtectedRoute roles={['admin']}><AdminResourcePage resource="documents" /></ProtectedRoute>} />
            <Route path="/dashboard/admin/insights" element={<ProtectedRoute roles={['admin']}><AdminResourcePage resource="insights" /></ProtectedRoute>} />
            <Route path="/dashboard/admin/appointments" element={<ProtectedRoute roles={['admin']}><AdminResourcePage resource="appointments" /></ProtectedRoute>} />
            <Route path="/dashboard/admin/chat-sessions" element={<ProtectedRoute roles={['admin']}><AdminResourcePage resource="chat-sessions" /></ProtectedRoute>} />
            <Route path="/dashboard/admin/notifications" element={<ProtectedRoute roles={['admin']}><NotificationsPage /></ProtectedRoute>} />
            <Route path="/dashboard/admin/settings" element={<ProtectedRoute roles={['admin']}><PatientSettings /></ProtectedRoute>} />

            {/* ─── CATCH-ALL ─── */}
            <Route path="*" element={<PublicLayout><LandingPage /></PublicLayout>} />
          </Routes>
        </RouteErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  );
}
