import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardPageHero from '../../components/DashboardPageHero';
import { useAuth } from '../../contexts/AuthContext';
import { cliniciansApi, appointmentsApi } from '../../api/endpoints';
import { Users, Activity, Brain, Clock, TrendingDown, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { useTranslation } from 'react-i18next';
import ErrorBoundary from '../../components/ErrorBoundary';

export default function ClinicianDashboard() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const clinicianId = user?.clinician?.id;
  const [kpis, setKpis] = useState<any>(null);
  const [monthly, setMonthly] = useState<any[]>([]);
  const [pendingAppointments, setPendingAppointments] = useState(0);
  const [recentAppointments, setRecentAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      if (!clinicianId) {
        setError(t('pages.clinicianDashboard.loadError'));
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const [kpiRes, analyticsRes, pendingRes, appointmentsRes] = await Promise.all([
          cliniciansApi.analyticsKpis(clinicianId),
          cliniciansApi.analytics(clinicianId),
          appointmentsApi.pendingCount(),
          appointmentsApi.list(),
        ]);
        setKpis(kpiRes.data);
        setMonthly(analyticsRes.data?.monthly || []);
        setPendingAppointments(Number(pendingRes.data?.count || 0));
        const items = Array.isArray(appointmentsRes.data) ? appointmentsRes.data : appointmentsRes.data?.data || appointmentsRes.data?.items || [];
        setRecentAppointments(items.slice(0, 5));
      } catch {
        setError(t('pages.clinicianDashboard.loadError'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [clinicianId, t]);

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
        <DashboardPageHero
          title={t('pages.clinicianDashboard.title')}
          subtitle={t('pages.clinicianDashboard.description', { name: user?.clinician?.fullName || user?.email })}
        />

        {error && (
          <div className="bg-red-50 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>
        )}

        {/* KPI cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {[
            { label: 'Pending Appointments', value: pendingAppointments, unit: '', icon: Calendar, color: 'text-yellow-700 bg-yellow-50' },
            { label: t('pages.analytics.avgTimeToDiagnosis'), value: kpis?.avgTimeToDx?.value, unit: kpis?.avgTimeToDx?.unit, icon: Clock, color: 'text-green-600 bg-green-50' },
            { label: t('pages.analytics.redundantTestsReduced'), value: kpis?.redundantTestsReduced?.value, unit: kpis?.redundantTestsReduced?.unit, icon: TrendingDown, color: 'text-teal-600 bg-teal-50' },
            { label: t('pages.analytics.monthlyPatientVolume'), value: kpis?.monthlyPatientVolume?.value, unit: kpis?.monthlyPatientVolume?.unit, icon: Users, color: 'text-blue-600 bg-blue-50' },
            { label: t('pages.analytics.aiAssistedDiagnoses'), value: kpis?.aiAssistedDiagnoses?.value, unit: kpis?.aiAssistedDiagnoses?.unit, icon: Brain, color: 'text-purple-600 bg-purple-50' },
          ].map((kpi, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 ${kpi.color} rounded-xl flex items-center justify-center`}>
                  <kpi.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{kpi.value ?? '—'}{kpi.unit || ''}</div>
                  <div className="text-xs text-gray-500">{kpi.label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <ErrorBoundary level="widget">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Patient Volume & Diagnoses */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-600" /> {t('pages.analytics.patientVolumeDiagnoses')}
            </h2>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="patients" stroke="#0F8B8D" strokeWidth={2} dot={{ r: 4 }} name={t('coverage.analytics.patients')} />
                <Line type="monotone" dataKey="diagnoses" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} name={t('coverage.analytics.diagnoses')} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Average Time to Diagnosis */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-teal-600" /> {t('pages.analytics.avgTimeToDiagnosis')}
            </h2>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="avgTimeToDx" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} name={t('coverage.analytics.daysToDiagnosis')} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        </ErrorBoundary>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-600" /> Recent Appointment Requests
            </h2>
            <Link to="/dashboard/clinician/appointments" className="text-sm text-teal-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {recentAppointments.map((apt: any) => (
              <div key={apt.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-gray-50">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">{apt.patient?.fullName || 'Patient'}</div>
                  <div className="text-xs text-gray-500">{apt.reason || 'Appointment'} · {new Date(apt.scheduledAt).toLocaleString()}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${apt.status === 'requested' ? 'bg-yellow-100 text-yellow-700' : apt.status === 'confirmed' ? 'bg-green-100 text-green-700' : apt.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{apt.status}</span>
                  {apt.status === 'requested' && <CheckCircle className="w-4 h-4 text-green-600" />}
                  {apt.status === 'cancelled' && <XCircle className="w-4 h-4 text-red-500" />}
                </div>
              </div>
            ))}
            {recentAppointments.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No appointments yet.</p>}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
