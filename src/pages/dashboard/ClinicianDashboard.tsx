import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { cliniciansApi } from '../../api/endpoints';
import { Users, Activity, Brain, Clock, TrendingDown } from 'lucide-react';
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
        const [kpiRes, analyticsRes] = await Promise.all([
          cliniciansApi.analyticsKpis(clinicianId),
          cliniciansApi.analytics(clinicianId),
        ]);
        setKpis(kpiRes.data);
        setMonthly(analyticsRes.data?.monthly || []);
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
      </div>
    </DashboardLayout>
  );
}
