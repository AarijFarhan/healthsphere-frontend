import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { cliniciansApi } from '../../api/endpoints';
import { Activity, TrendingDown, Clock, Zap } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function ClinicianAnalytics() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await cliniciansApi.analytics(user?.clinician?.id || 'clinician-1-id');
        setData(res.data);
      } catch {
        setError('Unable to load analytics data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const kpis = data?.kpis || {
    avgTimeToDx: { value: '0', unit: 'days', trend: '→ 0%' },
    redundantTestsReduced: { value: '0', unit: '%', trend: '→ 0%' },
    monthlyPatientVolume: { value: '0', unit: '', trend: '→ 0%' },
    aiAssistedDiagnoses: { value: '0', unit: '', trend: '→ 0%' },
  };
  const chartData = data?.monthly || [];

  if (loading) {
    return (
      <DashboardLayout role="clinician">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="clinician">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Diagnostic Analytics</h1>
          <p className="text-sm text-gray-500 mt-1">Efficiency metrics and patient volume trends.</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Avg Time to Diagnosis', ...kpis.avgTimeToDx, icon: Clock, color: 'text-green-600 bg-green-50' },
            { label: 'Redundant Tests Reduced', ...kpis.redundantTestsReduced, icon: TrendingDown, color: 'text-teal-600 bg-teal-50' },
            { label: 'Monthly Patient Volume', ...kpis.monthlyPatientVolume, icon: Activity, color: 'text-blue-600 bg-blue-50' },
            { label: 'AI-Assisted Diagnoses', ...kpis.aiAssistedDiagnoses, icon: Zap, color: 'text-purple-600 bg-purple-50' },
          ].map((kpi, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <div className={`w-10 h-10 ${kpi.color} rounded-xl flex items-center justify-center mb-3`}>
                <kpi.icon className="w-5 h-5" />
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {kpi.value}{kpi.unit}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-gray-500">{kpi.label}</span>
                <span className={`text-xs font-medium ${kpi.trend.startsWith('↑') ? 'text-green-600' : 'text-teal-600'}`}>
                  {kpi.trend}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Patient Volume & Diagnoses</h2>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="patients" stroke="#0F8B8D" strokeWidth={2} dot={{ r: 4 }} name="Patients" />
                <Line type="monotone" dataKey="diagnoses" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} name="Diagnoses" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Avg Time to Diagnosis (days)</h2>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} domain={[0, 'auto']} />
                <Tooltip />
                <Line type="monotone" dataKey="avgTimeToDx" stroke="#10b981" strokeWidth={2} dot={{ r: 4, fill: '#10b981' }} name="Days to Diagnosis" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
