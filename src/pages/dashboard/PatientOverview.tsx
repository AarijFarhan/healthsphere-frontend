import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { appointmentsApi, patientsApi } from '../../api/endpoints';
import {
  Activity, AlertTriangle, Calendar, Brain, ChevronRight, ArrowUpRight,
  Clock, Pill, TrendingDown, TrendingUp, Minus, HeartPulse
} from 'lucide-react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTranslation } from 'react-i18next';
import ErrorBoundary from '../../components/ErrorBoundary';
import LoadingSkeleton from '../../components/LoadingSkeleton';

function extractItems(value: any): any[] {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.items)) return value.items;
  return [];
}

export default function PatientOverview() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const patientId = user?.patient?.id;
  const [patient, setPatient] = useState<any>(null);
  const [insights, setInsights] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [labResults, setLabResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const load = async () => {
      if (!patientId) {
        setError(t('errors.sectionTitle'));
        setLoading(false);
        return;
      }
      setLoading(true);
      setError('');
      try {
        const [patientRes, insightsRes, appointmentsRes, labsRes] = await Promise.all([
          patientsApi.get(patientId),
          patientsApi.insights(patientId),
          appointmentsApi.list(),
          patientsApi.labResults(patientId, { limit: 100 }),
        ]);
        setPatient(patientRes.data);
        setInsights(extractItems(insightsRes.data));
        setAppointments(
          extractItems(appointmentsRes.data).filter(
            (apt) => !apt.patientId || apt.patientId === patientId,
          ),
        );
        setLabResults(extractItems(labsRes.data));
      } catch (err) {
        setError(err instanceof Error ? err.message : t('errors.sectionTitle'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [patientId, reloadKey, t]);

  const conditions: string[] = patient?.chronicConditions || [];
  const allergies: string[] = patient?.allergies || [];
  const medications: string[] = patient?.medications || [];
  const confirmedAppointments = appointments.filter((apt) => apt.status === 'confirmed').length;
  const displayName = user?.patient?.fullName || patient?.fullName || '';

  const bpTrend = (() => {
    const points = new Map<string, any>();
    labResults
      .filter((lab) => lab.testName === 'Systolic Blood Pressure' || lab.testName === 'Diastolic Blood Pressure')
      .sort((a, b) => new Date(a.testDate).getTime() - new Date(b.testDate).getTime())
      .forEach((lab) => {
        const date = new Date(lab.testDate);
        const key = date.toISOString().slice(0, 10);
        const point = points.get(key) || {
          date: `${t(`coverage.admin.months.${date.getMonth()}`)} ${date.getDate()}`,
        };
        if (lab.testName === 'Systolic Blood Pressure') point.Systolic = Number(lab.value);
        else point.Diastolic = Number(lab.value);
        points.set(key, point);
      });
    return Array.from(points.values());
  })();

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.35 } }),
  };

  if (loading) {
    return (
      <DashboardLayout role="patient">
        <LoadingSkeleton variant="dashboard" />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="patient">
      <div className="w-full space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-xl flex items-center justify-between gap-3">
            <span className="flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> {error}</span>
            <button onClick={() => setReloadKey((key) => key + 1)} className="text-xs underline">{t('common.tryAgain')}</button>
          </div>
        )}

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
              {displayName?.[0]}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{t('pages.patientOverview.welcome', { name: displayName.split(' ')[0] })}</h1>
              <p className="mt-1 text-sm text-teal-50/90">{t('pages.patientOverview.description')}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {patient?.dob && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 text-xs"><Clock className="w-3 h-3" /> {t('coverage.clinicianExtras.dob')} {new Date(patient.dob).toLocaleDateString(i18n.language.startsWith('ur') ? 'ur-PK' : 'en-US')}</span>
                )}
                {patient?.gender && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 text-xs">{patient.gender}</span>
                )}
                {patient?.bloodType && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-400/30 text-xs"><AlertTriangle className="w-3 h-3" /> {patient.bloodType}</span>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── KPI cards ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: t('pages.patientOverview.conditions'), value: conditions.length, icon: Activity, color: 'text-orange-600 bg-orange-50', link: null },
            { label: t('pages.patientOverview.allergies'), value: allergies.length, icon: AlertTriangle, color: 'text-red-600 bg-red-50', link: null },
            { label: t('pages.patientOverview.appointments'), value: confirmedAppointments, icon: Calendar, color: 'text-blue-600 bg-blue-50', link: '/dashboard/patient/appointments' },
            { label: t('pages.patientOverview.aiInsights'), value: insights.length, icon: Brain, color: 'text-purple-600 bg-purple-50', link: '/dashboard/patient/insights' },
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
            {bpTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={bpTrend}>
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
            ) : (
              <p className="text-sm text-gray-500 text-center py-20">{t('coverage.labs.empty')}</p>
            )}
          </motion.div>
          </ErrorBoundary>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2"><Brain className="w-5 h-5 text-purple-600" /> {t('pages.patientOverview.aiInsights')}</h2>
              <Link to="/dashboard/patient/insights" className="text-xs text-teal-600 hover:underline">{t('common.all')} ({insights.length})</Link>
            </div>
            <div className="space-y-2">
              {insights.map((ins) => (
                <div key={ins.id} className="bg-gray-50 rounded-xl p-3 hover:bg-teal-50 transition-colors cursor-pointer">
                  <div className="flex items-start gap-2">
                    {ins.trendDirection === 'down' && ins.severity === 'positive' ? <TrendingDown className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    : ins.trendDirection === 'up' && ins.severity === 'warning' ? <TrendingUp className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" />
                    : <Minus className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />}
                    <p className="text-xs text-gray-700 leading-relaxed line-clamp-2">{ins.insightText}</p>
                  </div>
                </div>
              ))}
              {insights.length === 0 && <p className="text-xs text-gray-500 py-4 text-center">{t('coverage.empty.insights')}</p>}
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
                  {conditions.map((condition) => (
                    <span key={condition} className="px-2.5 py-1 bg-orange-50 text-orange-700 rounded-full text-xs font-medium">{condition}</span>
                  ))}
                  {conditions.length === 0 && <span className="text-xs text-gray-400">—</span>}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">{t('pages.patientOverview.allergies')}</div>
                <div className="flex flex-wrap gap-1.5">
                  {allergies.map((allergy) => (
                    <span key={allergy} className="px-2.5 py-1 bg-red-50 text-red-700 rounded-full text-xs font-medium">{allergy}</span>
                  ))}
                  {allergies.length === 0 && <span className="text-xs text-gray-400">—</span>}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">{t('pages.patientOverview.activeMedications')}</div>
                <div className="flex flex-wrap gap-1.5">
                  {medications.map((medication) => (
                    <span key={medication} className="px-2.5 py-1 bg-teal-50 text-teal-700 rounded-full text-xs font-medium">{medication}</span>
                  ))}
                  {medications.length === 0 && <span className="text-xs text-gray-400">—</span>}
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
