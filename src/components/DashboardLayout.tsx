import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { notificationsApi, appointmentsApi } from '../api/endpoints';
import toast from 'react-hot-toast';
import { onNotification } from '../lib/socket';
import {
  HeartPulse, LayoutDashboard, Activity, Calendar, FileText,
  Brain, Upload, Settings, Bell, LogOut, Menu, X,
  User, MessageCircle, Pill, Stethoscope, FileBarChart,
  Shield, Users, Server, TrendingUp, BarChart3, Building,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import ErrorBoundary from './ErrorBoundary';
import LanguageSwitcher from './LanguageSwitcher';

const patientNav = [
  { to: '/dashboard/patient', icon: LayoutDashboard, label: 'Overview' },
  { to: '/dashboard/patient/timeline', icon: Activity, label: 'Timeline' },
  { to: '/dashboard/patient/labs', icon: FileText, label: 'Lab Results' },
  { to: '/dashboard/patient/insights', icon: Brain, label: 'AI Insights' },
  { to: '/dashboard/patient/chat', icon: MessageCircle, label: 'AI Health Chat' },
  { to: '/dashboard/patient/documents', icon: Upload, label: 'Documents' },
  { to: '/dashboard/patient/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/dashboard/patient/medications', icon: Pill, label: 'Medications' },
  { to: '/dashboard/patient/symptoms', icon: Stethoscope, label: 'Symptoms' },
  { to: '/dashboard/patient/reports', icon: FileBarChart, label: 'Reports' },
  { to: '/dashboard/patient/notifications', icon: Bell, label: 'Notifications' },
  { to: '/dashboard/patient/settings', icon: Settings, label: 'Settings' },
];

const clinicianNav = [
  { to: '/dashboard/clinician', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/dashboard/clinician/patients', icon: Users, label: 'Patients' },
  { to: '/dashboard/clinician/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/dashboard/clinician/analytics', icon: TrendingUp, label: 'Analytics' },
  { to: '/dashboard/clinician/chat', icon: MessageCircle, label: 'AI Assistant' },
  { to: '/dashboard/clinician/notifications', icon: Bell, label: 'Notifications' },
  { to: '/dashboard/clinician/settings', icon: Settings, label: 'Settings' },
];

const adminNav = [
  { to: '/dashboard/admin', icon: Server, label: 'Dashboard' },
  { to: '/dashboard/admin/patients', icon: Users, label: 'Patients' },
  { to: '/dashboard/admin/users', icon: Shield, label: 'Users' },
  { to: '/dashboard/admin/clinicians', icon: Stethoscope, label: 'Clinicians' },
  { to: '/dashboard/admin/facilities', icon: Building, label: 'Facilities' },
  { to: '/dashboard/admin/medical-records', icon: FileText, label: 'Medical Records' },
  { to: '/dashboard/admin/lab-results', icon: BarChart3, label: 'Lab Results' },
  { to: '/dashboard/admin/documents', icon: Upload, label: 'Documents' },
  { to: '/dashboard/admin/insights', icon: Brain, label: 'AI Insights' },
  { to: '/dashboard/admin/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/dashboard/admin/chat-sessions', icon: MessageCircle, label: 'AI Chat Sessions' },
  { to: '/dashboard/admin/notifications', icon: Bell, label: 'Notifications' },
  { to: '/dashboard/admin/settings', icon: Settings, label: 'Settings' },
];

function getNavLinks(role: string) {
  if (role === 'patient') return patientNav;
  if (role === 'clinician') return clinicianNav;
  return adminNav;
}

export default function DashboardLayout({ children, role }: { children: React.ReactNode; role: 'patient' | 'clinician' | 'admin' }) {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pendingAppointments, setPendingAppointments] = useState(0);

  useEffect(() => {
    notificationsApi.unreadCount()
      .then((res) => {
        const value = typeof res.data === 'number' ? res.data : Number(res.data?.count || 0);
        setUnreadCount(Number.isFinite(value) ? value : 0);
      })
      .catch(() => setUnreadCount(0));
    if (role === 'clinician') {
      appointmentsApi.pendingCount()
        .then((res) => setPendingAppointments(Number(res.data?.count || 0)))
        .catch(() => setPendingAppointments(0));
    }
  }, [location.pathname, role]);

  useEffect(() => onNotification((notification) => {
    setUnreadCount((count) => count + 1);
    if (role === 'clinician' && /appointment/i.test(`${notification.title} ${notification.body || ''}`)) {
      appointmentsApi.pendingCount()
        .then((res) => setPendingAppointments(Number(res.data?.count || 0)))
        .catch(() => {});
    }
    toast(notification.title, { id: notification.id, icon: 'dY""' });
  }), [role]);

  const navLinks = getNavLinks(role);
  const portalName = t(role === 'patient' ? 'dashboardNav.patientPortal' : role === 'clinician' ? 'dashboardNav.clinicianPortal' : 'dashboardNav.adminPanel');
  const navLabelKeys: Record<string, string> = {
    Overview: 'dashboardNav.overview',
    Dashboard: 'dashboardNav.dashboard',
    'AI Health Chat': 'dashboardNav.aiHealthChat',
    Patients: 'dashboardNav.patients',
    Analytics: 'dashboardNav.analytics',
    Timeline: 'dashboardNav.timeline',
    'Lab Results': 'dashboardNav.labResults',
    'AI Insights': 'dashboardNav.aiInsights',
    'AI Assistant': 'dashboardNav.aiAssistant',
    Documents: 'dashboardNav.documents',
    Appointments: 'dashboardNav.appointments',
    Medications: 'dashboardNav.medications',
    Symptoms: 'dashboardNav.symptoms',
    Reports: 'dashboardNav.reports',
    Notifications: 'dashboardNav.notifications',
    Settings: 'dashboardNav.settings',
    Users: 'dashboardNav.users',
    Clinicians: 'dashboardNav.clinicians',
    Facilities: 'dashboardNav.facilities',
    'Medical Records': 'dashboardNav.medicalRecords',
    'AI Chat Sessions': 'dashboardNav.aiChatSessions',
  };

  // Derive display name
  const displayName =
    user?.patient?.fullName ||
    user?.clinician?.fullName ||
    user?.email?.split('@')[0] ||
    'User';

  const initial = displayName[0]?.toUpperCase() || 'U';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const notifLink = `/dashboard/${role}/notifications`;
  const chatLink = `/dashboard/${role}/chat`;

  return (
    <div className="min-h-screen bg-[#f6f9fc] flex">
      {/* ── Mobile overlay ── */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Sidebar ── */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-gray-200/80 shadow-[8px_0_30px_-28px_rgba(15,23,42,0.5)] flex flex-col shrink-0 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="h-[4.5rem] flex items-center px-6 border-b border-gray-100 shrink-0">
          <Link to="/" className="flex items-center gap-2 group" onClick={() => setSidebarOpen(false)}>
            <span className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center ring-1 ring-teal-100/80">
              <HeartPulse className="w-5 h-5 text-teal-700 group-hover:scale-110 transition-transform" />
            </span>
            <span className="text-lg font-bold tracking-tight">
              Health<span className="text-teal-600">Sphere</span>
            </span>
          </Link>
          <button
            className="lg:hidden ml-auto p-1 rounded-lg hover:bg-gray-100"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.to;
              const badge = role === 'clinician' && link.to === '/dashboard/clinician/appointments' ? pendingAppointments : 0;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-teal-50 to-white text-teal-800 shadow-sm ring-1 ring-teal-100'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <link.icon className="w-5 h-5 shrink-0" />
                  <span className="flex-1">{t(navLabelKeys[link.label] || link.label)}</span>
                  {badge > 0 && (
                    <span className="min-w-5 h-5 px-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
        </nav>

        {/* User footer */}
        <div className="p-4 border-t border-gray-100 bg-gradient-to-b from-white to-gray-50/70 shrink-0">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-teal-700 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0">
              {initial}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-gray-900 truncate">{displayName}</div>
              <div className="text-xs text-gray-500 capitalize">{role}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 transition-colors w-full"
          >
            <LogOut className="w-4 h-4" /> {t('dashboardNav.signOut')}
          </button>
        </div>
      </aside>

      {/* ── Main content area ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-[4.5rem] bg-white/85 backdrop-blur-xl border-b border-gray-200/80 shadow-[0_8px_24px_-24px_rgba(15,23,42,0.5)] flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 shrink-0">
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          <div className="hidden sm:flex items-center gap-2.5 text-sm font-medium text-gray-600">
            <span className="w-8 h-8 rounded-xl bg-teal-50 flex items-center justify-center">
              <Shield className="w-4 h-4 text-teal-700" />
            </span>
            {portalName}
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Link
              to={notifLink}
              className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
              title={t('dashboardNav.notifications')}
            >
              <Bell className="w-5 h-5 text-gray-500" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-4 h-4 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>
            <Link
              to={chatLink}
              className="p-2 rounded-lg hover:bg-teal-50 text-teal-600 transition-colors"
              title={t('dashboardNav.aiHealthChat')}
            >
              <MessageCircle className="w-5 h-5" />
            </Link>
          </div>
        </header>

        {/* Page content */}
        <motion.main
          className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <ErrorBoundary level="section">{children}</ErrorBoundary>
        </motion.main>
      </div>
    </div>
  );
}
