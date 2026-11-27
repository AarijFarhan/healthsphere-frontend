import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { adminApi } from '../../api/endpoints';
import { Users, FileText, Activity, Brain, TrendingUp, Clock, CheckCircle, PieChart } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart as RPieChart, Pie, Cell } from 'recharts';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { useTranslation } from 'react-i18next';
import ErrorBoundary from '../../components/ErrorBoundary';

export default function ClinicianDashboard() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await adminApi.metrics();
        setMetrics(res.data);
      } catch {
        setError(t('pages.clinicianDashboard.loadError'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const COLORS = ['#0F8B8D', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6', '#10b981'];

  if (loading) {
    return (
      <DashboardLayout role="clinician">
        <LoadingSkeleton variant="analytics" />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="clinician">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('pages.clinicianDashboard.title')}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {t('pages.clinicianDashboard.description', { name: user?.clinician?.fullName || user?.email })}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>
        )}

        {/* KPI cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: t('pages.clinicianDashboard.totalPatients'), value: metrics?.totalPatients || 0, icon: Users, color: 'text-blue-600 bg-blue-50' },
            { label: t('pages.clinicianDashboard.medicalRecords'), value: metrics?.totalRecords || 0, icon: FileText, color: 'text-teal-600 bg-teal-50' },
            { label: t('pages.clinicianDashboard.aiInsights'), value: metrics?.totalInsights || 0, icon: Brain, color: 'text-purple-600 bg-purple-50' },
            { label: t('pages.clinicianDashboard.ocrDigitized'), value: metrics?.ocrCompleted || 0, icon: CheckCircle, color: 'text-green-600 bg-green-50' },
          ].map((kpi, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 ${kpi.color} rounded-xl flex items-center justify-center`}>
                  <kpi.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{kpi.value}</div>
                  <div className="text-xs text-gray-500">{kpi.label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <ErrorBoundary level="widget">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Records by Type */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-600" /> {t('pages.clinicianDashboard.recordsByType')}
            </h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={metrics?.recordsByType || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="recordType" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="_count" fill="#0F8B8D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Appointments by Status */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-600" /> {t('pages.clinicianDashboard.appointmentsByStatus')}
            </h2>
            <ResponsiveContainer width="100%" height={250}>
              <RPieChart>
                <Pie
                  data={metrics?.appointmentsByStatus || []}
                  dataKey="_count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ status, _count }) => `${status}: ${_count}`}
                >
                  {(metrics?.appointmentsByStatus || []).map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RPieChart>
            </ResponsiveContainer>
          </div>
        </div>
        </ErrorBoundary>
      </div>
    </DashboardLayout>
  );
}
