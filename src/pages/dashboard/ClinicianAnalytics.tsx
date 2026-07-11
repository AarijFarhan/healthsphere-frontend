import DashboardLayout from '../../components/DashboardLayout';
import { Activity, TrendingDown, Clock, Zap } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const mockData = [
  { month: 'May', patients: 45, diagnoses: 32, avgTimeToDx: 4.2 },
  { month: 'Jun', patients: 52, diagnoses: 38, avgTimeToDx: 3.8 },
  { month: 'Jul', patients: 48, diagnoses: 35, avgTimeToDx: 3.5 },
  { month: 'Aug', patients: 58, diagnoses: 42, avgTimeToDx: 3.1 },
  { month: 'Sep', patients: 55, diagnoses: 40, avgTimeToDx: 2.9 },
  { month: 'Oct', patients: 62, diagnoses: 46, avgTimeToDx: 2.7 },
];

export default function ClinicianAnalytics() {
  return (
    <DashboardLayout role="clinician">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Diagnostic Analytics</h1>
          <p className="text-sm text-gray-500 mt-1">Efficiency metrics and patient volume trends.</p>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Avg Time to Diagnosis', value: '2.7', unit: 'days', icon: Clock, trend: '↓ 35%', color: 'text-green-600 bg-green-50' },
            { label: 'Redundant Tests Reduced', value: '28', unit: '%', icon: TrendingDown, trend: '↓ 12 pts', color: 'text-teal-600 bg-teal-50' },
            { label: 'Monthly Patient Volume', value: '62', unit: '', icon: Activity, trend: '↑ 38%', color: 'text-blue-600 bg-blue-50' },
            { label: 'AI-Assisted Diagnoses', value: '46', unit: '', icon: Zap, trend: '↑ 44%', color: 'text-purple-600 bg-purple-50' },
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

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Patient Volume & Diagnoses</h2>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={mockData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="patients" stroke="#0F8B8D" strokeWidth={2} dot={{ r: 4 }} name="Patients" />
                <Line type="monotone" dataKey="diagnoses" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} name="Diagnoses" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Avg Time to Diagnosis (days)</h2>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={mockData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis domain={[2, 5]} tick={{ fontSize: 11 }} />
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
