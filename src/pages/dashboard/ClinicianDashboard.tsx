import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { adminApi } from '../../api/endpoints';
import { Users, FileText, Activity, Brain, TrendingUp, Clock, CheckCircle, PieChart } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart as RPieChart, Pie, Cell } from 'recharts';

export default function ClinicianDashboard() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await adminApi.metrics();
        setMetrics(res.data);
      } catch {
        // Fallback mock data
        setMetrics({
          totalPatients: 10,
          totalRecords: 25,
          totalInsights: 18,
          totalAppointments: 15,
          ocrCompleted: 2,
          digitizationRate: '66.7',
          appointmentsByStatus: [
            { status: 'confirmed', _count: 8 },
            { status: 'requested', _count: 4 },
            { status: 'completed', _count: 2 },
            { status: 'cancelled', _count: 1 },
          ],
          recordsByType: [
            { recordType: 'visit', _count: 8 },
            { recordType: 'prescription', _count: 2 },
            { recordType: 'imaging', _count: 1 },
            { recordType: 'note', _count: 3 },
            { recordType: 'surgery', _count: 1 },
            { recordType: 'vaccination', _count: 1 },
          ],
        });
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
          <h1 className="text-2xl font-bold text-gray-900">Clinician Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Welcome, Dr. {user?.clinician?.fullName || user?.email}. Here's your practice at a glance.
          </p>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Patients', value: metrics?.totalPatients || 0, icon: Users, color: 'text-blue-600 bg-blue-50' },
            { label: 'Medical Records', value: metrics?.totalRecords || 0, icon: FileText, color: 'text-teal-600 bg-teal-50' },
            { label: 'AI Insights Generated', value: metrics?.totalInsights || 0, icon: Brain, color: 'text-purple-600 bg-purple-50' },
            { label: 'OCR Digitized', value: metrics?.ocrCompleted || 0, icon: CheckCircle, color: 'text-green-600 bg-green-50' },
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

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Records by Type */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-600" /> Records by Type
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
              <Activity className="w-5 h-5 text-teal-600" /> Appointments by Status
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
      </div>
    </DashboardLayout>
  );
}
