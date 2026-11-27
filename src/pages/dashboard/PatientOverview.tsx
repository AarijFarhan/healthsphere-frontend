import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import {
  Activity, AlertTriangle, Calendar, Brain, ChevronRight, ArrowUpRight,
  Clock, Pill, TrendingDown, TrendingUp, Minus, HeartPulse
} from 'lucide-react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTranslation } from 'react-i18next';
import ErrorBoundary from '../../components/ErrorBoundary';

// ── Rich mock data matching the seed ──
const MOCK_PATIENT = {
  fullName: 'Ahmed Khan',
  dob: '1985-03-15',
  gender: 'Male',
  bloodType: 'B+',
  phone: '+92-300-1234567',
  address: '123 Main St, Karachi',
  allergies: ['Penicillin', 'Dust'],
  chronicConditions: ['Hypertension', 'Type 2 Diabetes'],
  medications: ['Lisinopril 10mg', 'Metformin 500mg', 'Amlodipine 5mg'],
};

const MOCK_INSIGHTS = [
  { id: '1', insightText: 'Fasting blood glucose dropped 22.6% from 155 to 120 mg/dL over 12 months. Your diabetes management is working.', metric: 'Fasting Blood Glucose', trendDirection: 'down', severity: 'positive', category: 'metabolic' },
  { id: '2', insightText: 'HbA1c improved from 7.8% to 6.5% — a 1.3 point drop. Significantly improved glycemic control.', metric: 'HbA1c', trendDirection: 'down', severity: 'positive', category: 'metabolic' },
  { id: '3', insightText: 'Systolic BP improved 13.5% from 148 to 128 mmHg. Approaching target of <130/85.', metric: 'Systolic BP', trendDirection: 'down', severity: 'positive', category: 'cardiovascular' },
  { id: '4', insightText: 'Total cholesterol decreased 19% from 220 to 178 mg/dL — now within healthy range.', metric: 'Total Cholesterol', trendDirection: 'down', severity: 'positive', category: 'lipid' },
];

const MOCK_APPOINTMENTS = [
  { id: '1', reason: 'Quarterly Cardiology Follow-Up', scheduledAt: '2025-01-15T10:00:00', status: 'confirmed', clinician: { fullName: 'Dr. Sarah Williams' } },
  { id: '2', reason: 'Diabetes Management Review', scheduledAt: '2025-01-20T14:00:00', status: 'requested', clinician: { fullName: 'Dr. James Smith' } },
  { id: '3', reason: '6-Month Cardiology Review', scheduledAt: '2025-04-10T10:00:00', status: 'confirmed', clinician: { fullName: 'Dr. Sarah Williams' } },
];

const BP_TREND = [
  { date: 'Jan 15', Systolic: 148, Diastolic: 92 },
  { date: 'Feb 15', Systolic: 146, Diastolic: 90 },
  { date: 'Mar 15', Systolic: 143, Diastolic: 89 },
  { date: 'Apr 15', Systolic: 141, Diastolic: 88 },
  { date: 'May 15', Systolic: 140, Diastolic: 87 },
  { date: 'Jun 15', Systolic: 138, Diastolic: 86 },
  { date: 'Jul 15', Systolic: 136, Diastolic: 85 },
  { date: 'Aug 15', Systolic: 134, Diastolic: 84 },
  { date: 'Sep 15', Systolic: 132, Diastolic: 83 },
  { date: 'Oct 15', Systolic: 130, Diastolic: 83 },
  { date: 'Nov 15', Systolic: 129, Diastolic: 82 },
  { date: 'Dec 15', Systolic: 128, Diastolic: 82 },
];

export default function PatientOverview() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const patient = MOCK_PATIENT;
  const displayName = user?.patient?.fullName || patient.fullName;
  const translatedBpTrend = BP_TREND.map((item, index) => ({
    ...item,
    date: `${t(`coverage.admin.months.${index}`)} 15`,
  }));

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.35 } }),
  };

  return (
    <DashboardLayout role="patient">
      <div className="max-w-7xl space-y-6">
        {/* ── Welcome card ── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden bg-gradient-to-r from-teal-600 to-teal-700 rounded-2xl shadow-lg p-6 text-white"
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-16 translate-x-16" />
          <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-white/5 rounded-full translate-y-20" />
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold shrink-0 border-2 border-white/30">
              {displayName[0]}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{t('pages.patientOverview.welcome', { name: displayName.split(' ')[0] })}</h1>
              <div className="flex flex-wrap gap-2 mt-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 text-xs"><Clock className="w-3 h-3" /> {t('coverage.clinicianExtras.dob')} {new Date(patient.dob).toLocaleDateString(i18n.language.startsWith('ur') ? 'ur-PK' : 'en-US')}</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 text-xs">{t('coverage.patientOverview.genderMale')}</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-400/30 text-xs"><AlertTriangle className="w-3 h-3" /> {patient.bloodType}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── KPI cards ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: t('pages.patientOverview.conditions'), value: patient.chronicConditions.length, icon: Activity, color: 'text-orange-600 bg-orange-50', link: null },
            { label: t('pages.patientOverview.allergies'), value: patient.allergies.length, icon: AlertTriangle, color: 'text-red-600 bg-red-50', link: null },
            { label: t('pages.patientOverview.appointments'), value: MOCK_APPOINTMENTS.filter((a) => a.status === 'confirmed').length, icon: Calendar, color: 'text-blue-600 bg-blue-50', link: '/dashboard/patient/appointments' },
            { label: t('pages.patientOverview.aiInsights'), value: MOCK_INSIGHTS.length, icon: Brain, color: 'text-purple-600 bg-purple-50', link: '/dashboard/patient/insights' },
          ].map((stat, i) => (
            <motion.div key={i} custom={i} variants={cardVariants} initial="hidden" animate="visible" whileHover={{ y: -2 }} className="card">
              {stat.link ? (
                <Link to={stat.link} className="block">
                  <div className={`w-8 h-8 ${stat.color} rounded-lg flex items-center justify-center mb-2`}><stat.icon className="w-4 h-4" /></div>
                  <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                  <div className="text-xs text-gray-500 flex items-center gap-1">{stat.label} <ArrowUpRight className="w-3 h-3" /></div>
                </Link>
              ) : (
                <>
                  <div className={`w-8 h-8 ${stat.color} rounded-lg flex items-center justify-center mb-2`}><stat.icon className="w-4 h-4" /></div>
                  <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                  <div className="text-xs text-gray-500">{stat.label}</div>
                </>
              )}
            </motion.div>
          ))}
        </div>

        {/* ── Chart + Insights ── */}
        <div className="grid lg:grid-cols-3 gap-6">
          <ErrorBoundary level="widget">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="lg:col-span-2 card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2"><Activity className="w-5 h-5 text-teal-600" /> {t('pages.patientOverview.bpTrend')}</h2>
              <Link to="/dashboard/patient/labs" className="text-xs text-teal-600 hover:underline">{t('pages.patientOverview.viewLabs')}</Link>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={translatedBpTrend}>
                <defs>
                  <linearGradient id="sysGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0F8B8D" stopOpacity={0.3} /><stop offset="95%" stopColor="#0F8B8D" stopOpacity={0} /></linearGradient>
                  <linearGradient id="diaGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[70, 160]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="Systolic" stroke="#0F8B8D" strokeWidth={2} fill="url(#sysGrad)" name={t('coverage.patientOverview.systolic')} />
                <Area type="monotone" dataKey="Diastolic" stroke="#6366f1" strokeWidth={2} fill="url(#diaGrad)" name={t('coverage.patientOverview.diastolic')} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
          </ErrorBoundary>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2"><Brain className="w-5 h-5 text-purple-600" /> {t('pages.patientOverview.aiInsights')}</h2>
              <Link to="/dashboard/patient/insights" className="text-xs text-teal-600 hover:underline">{t('common.all')} ({MOCK_INSIGHTS.length})</Link>
            </div>
            <div className="space-y-2">
              {MOCK_INSIGHTS.map((ins, i) => (
                <div key={i} className="bg-gray-50 rounded-xl p-3 hover:bg-teal-50 transition-colors cursor-pointer">
                  <div className="flex items-start gap-2">
                    {ins.trendDirection === 'down' && ins.severity === 'positive' ? <TrendingDown className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    : ins.trendDirection === 'up' && ins.severity === 'warning' ? <TrendingUp className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" />
                    : <Minus className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />}
                    <p className="text-xs text-gray-700 leading-relaxed line-clamp-2">{t(`coverage.patientOverview.insights.${i}`)}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* ── Conditions & Quick Actions ── */}
        <div className="grid sm:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="card">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><Activity className="w-5 h-5 text-orange-600" /> {t('pages.patientOverview.conditionsAllergies')}</h2>
            <div className="space-y-3">
              <div>
                <div className="text-xs text-gray-500 mb-1">{t('pages.patientOverview.chronicConditions')}</div>
                <div className="flex flex-wrap gap-1.5">
                  {patient.chronicConditions.map((_: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 bg-orange-50 text-orange-700 rounded-full text-xs font-medium">{t(`coverage.patientOverview.conditions.${i}`)}</span>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">{t('pages.patientOverview.allergies')}</div>
                <div className="flex flex-wrap gap-1.5">
                  {patient.allergies.map((_: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 bg-red-50 text-red-700 rounded-full text-xs font-medium">{t(`coverage.patientOverview.allergies.${i}`)}</span>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">{t('pages.patientOverview.activeMedications')}</div>
                <div className="flex flex-wrap gap-1.5">
                  {patient.medications.map((m: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 bg-teal-50 text-teal-700 rounded-full text-xs font-medium">{m}</span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="card">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><Pill className="w-5 h-5 text-teal-600" /> {t('pages.patientOverview.quickActions')}</h2>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: t('dashboardNav.aiHealthChat'), link: '/dashboard/patient/chat', color: 'bg-purple-50 text-purple-700 hover:bg-purple-100' },
                { label: t('pages.patientOverview.bookAppointment'), link: '/dashboard/patient/appointments', color: 'bg-blue-50 text-blue-700 hover:bg-blue-100' },
                { label: t('pages.patientOverview.logSymptoms'), link: '/dashboard/patient/symptoms', color: 'bg-orange-50 text-orange-700 hover:bg-orange-100' },
                { label: t('pages.patientOverview.generateReport'), link: '/dashboard/patient/reports', color: 'bg-green-50 text-green-700 hover:bg-green-100' },
                { label: t('pages.patientOverview.viewLabTrends'), link: '/dashboard/patient/labs', color: 'bg-teal-50 text-teal-700 hover:bg-teal-100' },
                { label: t('pages.patientOverview.medicationReminders'), link: '/dashboard/patient/medications', color: 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100' },
              ].map((action, i) => (
                <Link key={i} to={action.link} className={`${action.color} rounded-xl p-3 text-xs font-medium transition-colors flex items-center gap-1.5`}>
                  <ChevronRight className="w-3 h-3" /> {action.label}
                </Link>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
