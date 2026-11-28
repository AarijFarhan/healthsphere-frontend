import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import {
  Users, Building, FileText, Brain, Upload, Activity,
  TrendingUp, Shield, Clock, Zap, Calendar,
  PieChart, BarChart3, Server,
  RefreshCw
} from 'lucide-react';
import { motion } from 'framer-motion';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart as RPie, Pie, Cell } from 'recharts';
import { useTranslation } from 'react-i18next';
import ErrorBoundary from '../../components/ErrorBoundary';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { adminApi } from '../../api/endpoints';

const chartColors = ['#0F8B8D', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6', '#10b981'];

const activityIcons: Record<string, any> = {
  record: FileText,
  appointment: Calendar,
  insight: Brain,
  document: Upload,
};

const activityColors: Record<string, string> = {
  record: 'text-orange-600 bg-orange-50',
  appointment: 'text-green-600 bg-green-50',
  insight: 'text-purple-600 bg-purple-50',
  document: 'text-teal-600 bg-teal-50',
};

export default function AdminDashboard() {
  const { t } = useTranslation();
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await adminApi.metrics();
      setMetrics(res.data);
    } catch {
      setError(t('pages.clinicianDashboard.loadError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, [t]);

  const refresh = () => load(true);

  const monthlyData = metrics?.monthly || [];
  const recordTypeData = (metrics?.recordsByType || []).map((item: any, i: number) => ({
    name: item.recordType,
    value: item._count,
    color: chartColors[i % chartColors.length],
  }));
  const appointmentStatusData = (metrics?.appointmentsByStatus || []).map((item: any, i: number) => ({
    name: item.status,
    value: item._count,
    color: chartColors[i % chartColors.length],
  }));
  const recentActivity = metrics?.recentActivity || [];

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.4 } }),
  };

  if (loading) {
    return (
      <DashboardLayout role="admin">
        <LoadingSkeleton variant="analytics" />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Server className="w-6 h-6 text-teal-600" /> {t('pages.admin.title')}
            </h1>
            <p className="text-sm text-gray-500 mt-1">{t('pages.admin.description')}</p>
          </div>
          <button onClick={refresh} disabled={refreshing} className="btn-secondary text-sm flex items-center gap-2 disabled:opacity-50">
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} /> {t('common.refresh')}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>
        )}

        {/* KPI Row 1 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { v: metrics?.totalPatients, icon: Users, color: 'text-blue-600 bg-blue-50', to: '/dashboard/admin/patients' },
            { v: metrics?.totalClinicians, icon: Activity, color: 'text-teal-600 bg-teal-50', to: '/dashboard/admin/clinicians' },
            { v: metrics?.totalFacilities, icon: Building, color: 'text-purple-600 bg-purple-50', to: '/dashboard/admin/facilities' },
            { v: metrics?.totalRecords, icon: FileText, color: 'text-orange-600 bg-orange-50', to: '/dashboard/admin/medical-records' },
            { v: metrics?.totalInsights, icon: Brain, color: 'text-indigo-600 bg-indigo-50', to: '/dashboard/admin/insights' },
            { v: metrics?.totalUsers, icon: Shield, color: 'text-green-600 bg-green-50', to: '/dashboard/admin/users' },
          ].map((kpi, i) => (
            <Link key={i} to={kpi.to} className="block rounded-xl hover:shadow-md transition-shadow">
              <motion.div custom={i} variants={cardVariants} initial="hidden" animate="visible" className="card !p-4 cursor-pointer">
                <div className={`w-8 h-8 ${kpi.color} rounded-lg flex items-center justify-center mb-2`}>
                  <kpi.icon className="w-4 h-4" />
                </div>
                <div className="text-xl font-bold text-gray-900">{kpi.v ?? '—'}</div>
                <div className="text-xs text-gray-500">{i === 5 ? t('dashboardNav.users') : t(`coverage.admin.kpiOne.${i}`)}</div>
              </motion.div>
            </Link>
          ))}
        </div>

        {/* KPI Row 2 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { v: metrics?.totalLabs, icon: BarChart3, to: '/dashboard/admin/lab-results' },
            { v: `${metrics?.ocrCompleted ?? '—'}/${metrics?.totalDocuments ?? '—'}`, icon: Upload, to: '/dashboard/admin/documents' },
            { v: metrics?.totalAppointments, icon: Calendar, to: '/dashboard/admin/appointments' },
            { v: metrics?.totalChatSessions, icon: Zap, to: '/dashboard/admin/chat-sessions' },
          ].map((kpi, i) => (
            <Link key={i} to={kpi.to} className="block rounded-xl hover:shadow-md transition-shadow">
              <motion.div custom={i + 6} variants={cardVariants} initial="hidden" animate="visible" className="card !p-4 flex items-center gap-4 cursor-pointer">
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                  <kpi.icon className="w-5 h-5 text-teal-600" />
                </div>
                <div>
                  <div className="text-xl font-bold text-gray-900">{kpi.v ?? '—'}</div>
                  <div className="text-xs text-gray-500">{i === 3 ? t('dashboardNav.aiChatSessions') : t(`coverage.admin.kpiTwo.${i}`)}</div>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>

        {/* Charts Row */}
        <ErrorBoundary level="widget">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Platform Growth */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-teal-600" /> {t('coverage.admin.platformGrowth')}
            </h2>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="patientsGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0F8B8D" stopOpacity={0.3} /><stop offset="95%" stopColor="#0F8B8D" stopOpacity={0} /></linearGradient>
                  <linearGradient id="recordsGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="patients" stroke="#0F8B8D" fill="url(#patientsGrad)" strokeWidth={2} name={t('coverage.admin.patients')} />
                <Area type="monotone" dataKey="records" stroke="#6366f1" fill="url(#recordsGrad)" strokeWidth={2} name={t('coverage.admin.records')} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Record Type Distribution */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-teal-600" /> {t('coverage.admin.recordsByType')}
            </h2>
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="60%" height={240}>
                <RPie>
                  <Pie data={recordTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={45}>
                    {recordTypeData.map((d: any, i: number) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip />
                </RPie>
              </ResponsiveContainer>
              <div className="space-y-2">
                {recordTypeData.map((d: any, i: number) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="text-gray-600">{d.name}: <strong>{d.value}</strong></span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
        </ErrorBoundary>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Appointments */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-600" /> {t('coverage.admin.appointments')}
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={appointmentStatusData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={70} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {appointmentStatusData.map((d: any, i: number) => <Cell key={i} fill={d.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* System Health */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="card">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Server className="w-5 h-5 text-teal-600" /> {t('coverage.admin.systemHealth')}
            </h2>
            <div className="space-y-3">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <span className="text-sm text-gray-600">{t(`coverage.admin.healthLabels.${i}`)}</span>
                  <span className="text-xs text-gray-400">—</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="card">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-teal-600" /> {t('coverage.admin.recentActivity')}
            </h2>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {recentActivity.map((act: any) => {
                const Icon = activityIcons[act.type] || Activity;
                return (
                  <div key={act.id} className="flex items-start gap-3 pb-3 border-b border-gray-50 last:border-0">
                    <div className={`w-7 h-7 ${activityColors[act.type] || 'text-gray-600 bg-gray-50'} rounded-lg flex items-center justify-center shrink-0 mt-0.5`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{act.title}</div>
                      <div className="text-xs text-gray-500 truncate">{act.subject}</div>
                      <div className="text-[10px] text-gray-400 mt-0.5">{new Date(act.at).toLocaleString()}</div>
                    </div>
                  </div>
                );
              })}
              {recentActivity.length === 0 && (
                <p className="text-xs text-gray-500">No recent activity.</p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
