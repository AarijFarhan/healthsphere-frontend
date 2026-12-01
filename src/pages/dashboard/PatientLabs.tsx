import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardPageHero from '../../components/DashboardPageHero';
import SelectField from '../../components/form/SelectField';
import { useAuth } from '../../contexts/AuthContext';
import { patientsApi } from '../../api/endpoints';
import { Activity, Filter, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { useTranslation } from 'react-i18next';

export default function PatientLabs() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [labs, setLabs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMetric, setSelectedMetric] = useState('all');
  const [dateRange, setDateRange] = useState('all');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const patientId = user?.patient?.id;
        if (!patientId) {
          setLabs([]);
          return;
        }
        const params: any = {};
        if (dateRange !== 'all') {
          const end = new Date();
          const start = new Date();
          if (dateRange === '3m') start.setMonth(start.getMonth() - 3);
          else if (dateRange === '6m') start.setMonth(start.getMonth() - 6);
          else if (dateRange === '1y') start.setFullYear(start.getFullYear() - 1);
          params.startDate = start.toISOString();
          params.endDate = end.toISOString();
        }

        const res = await patientsApi.labResults(patientId, params);
        const payload = res.data;
        setLabs(Array.isArray(payload) ? payload : payload?.data || payload?.items || []);
      } catch (err) {
        console.error('Failed to load labs:', err);
        setLabs([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.patient?.id, dateRange]);

  // Get unique metrics
  const metrics = [...new Set(labs.map((l: any) => l.testName))];

  // Filter labs
  const filteredLabs = selectedMetric === 'all'
    ? labs
    : labs.filter((l: any) => l.testName === selectedMetric);

  // Group by test name for chart
  const chartData = (() => {
    if (selectedMetric === 'all') {
      // Show all metrics in one chart
      const dates = [...new Set(labs.map((l: any) => l.testDate))].sort();
      return dates.map((d) => {
        const point: any = { date: new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) };
        metrics.forEach((m) => {
          const match = labs.find((l: any) => l.testName === m && l.testDate === d);
          if (match) point[m] = match.value;
        });
        return point;
      });
    }
    return filteredLabs
      .sort((a: any, b: any) => new Date(a.testDate).getTime() - new Date(b.testDate).getTime())
      .map((l: any) => ({
        date: new Date(l.testDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: l.value,
      }));
  })();

  const chartColors = ['#0F8B8D', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6', '#10b981'];

  if (loading) {
    return (
      <DashboardLayout role="patient">
        <LoadingSkeleton variant="analytics" />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="patient">
      <div className="space-y-6">
        <DashboardPageHero
          title={t('pages.labs.title')}
          subtitle={t('pages.labs.description')}
          actions={<div className="flex w-full flex-wrap gap-2">
            <SelectField
              ariaLabel={t('pages.labs.metricFilter')}
              value={selectedMetric}
              onChange={setSelectedMetric}
              containerClassName="w-full sm:w-[240px]"
              className="!py-2 !pl-3 !pr-3 text-sm"
              options={[
                { value: 'all', label: t('pages.labs.allMetrics') },
                ...metrics.map((metric) => ({ value: metric, label: metric })),
              ]}
            />
            <SelectField
              ariaLabel={t('pages.labs.dateFilter')}
              value={dateRange}
              onChange={setDateRange}
              containerClassName="w-full sm:w-[220px]"
              className="!py-2 !pl-3 !pr-3 text-sm"
              options={[
                { value: 'all', label: t('pages.labs.allTime') },
                { value: '3m', label: t('pages.labs.last3Months') },
                { value: '6m', label: t('pages.labs.last6Months') },
                { value: '1y', label: t('pages.labs.lastYear') },
              ]}
            />
          </div>}
        />

        {/* Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-600" /> Trend View
          </h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              {selectedMetric === 'all' ? (
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  {metrics.map((m, i) => (
                    <Line key={m} type="monotone" dataKey={m} stroke={chartColors[i % chartColors.length]} strokeWidth={2} dot={{ r: 3 }} />
                  ))}
                </LineChart>
              ) : (
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#0F8B8D" strokeWidth={2} dot={{ r: 4, fill: '#0F8B8D' }} />
                </LineChart>
              )}
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-500 text-center py-12">{t('coverage.labs.emptyFilter')}</p>
          )}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-teal-600 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium text-white">{t('coverage.labs.test')}</th>
                  <th className="px-4 py-3 font-medium text-white">{t('coverage.labs.value')}</th>
                  <th className="px-4 py-3 font-medium text-white">{t('coverage.labs.range')}</th>
                  <th className="px-4 py-3 font-medium text-white">{t('coverage.labs.date')}</th>
                  <th className="px-4 py-3 font-medium text-white">{t('coverage.labs.facility')}</th>
                  <th className="px-4 py-3 font-medium text-white">{t('coverage.labs.status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredLabs.map((lab: any) => (
                  <tr key={lab.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">{lab.testName}</td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm">
                        {lab.value} <span className="text-gray-400">{lab.unit}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{lab.referenceRange}</td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(lab.testDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{lab.facility?.name || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        lab.isAbnormal ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                      }`}>
                        {lab.isAbnormal ? t('coverage.labs.abnormal') : t('coverage.labs.normal')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredLabs.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-8">{t('coverage.labs.empty')}</p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
