import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import {
  Users, Building, FileText, Brain, Upload, Activity,
  TrendingUp, TrendingDown, Shield, Clock, Zap, Calendar,
  PieChart, BarChart3, AlertTriangle, CheckCircle, Server,
  RefreshCw, Download
} from 'lucide-react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart as RPie, Pie, Cell } from 'recharts';

const mockMetrics = {
  totalPatients: 12,
  totalClinicians: 5,
  totalFacilities: 7,
  totalRecords: 85,
  totalLabResults: 180,
  totalDocuments: 5,
  totalInsights: 25,
  totalAppointments: 18,
  totalChatSessions: 2,
  ocrCompleted: 5,
  ocrRate: 100,
  activeUsersThisMonth: 14,
  totalUsers: 18,
  avgSessionDuration: '18 min',
  uptime: '99.97%',
};

const mockUsageData = [
  { month: 'Jan', patients: 3, records: 12, insights: 5 },
  { month: 'Feb', patients: 4, records: 18, insights: 8 },
  { month: 'Mar', patients: 5, records: 25, insights: 10 },
  { month: 'Apr', patients: 6, records: 30, insights: 12 },
  { month: 'May', patients: 7, records: 38, insights: 15 },
  { month: 'Jun', patients: 8, records: 45, insights: 18 },
  { month: 'Jul', patients: 9, records: 52, insights: 20 },
  { month: 'Aug', patients: 10, records: 60, insights: 22 },
  { month: 'Sep', patients: 11, records: 68, insights: 23 },
  { month: 'Oct', patients: 12, records: 75, insights: 24 },
  { month: 'Nov', patients: 12, records: 80, insights: 25 },
  { month: 'Dec', patients: 12, records: 85, insights: 25 },
];

const recordTypeData = [
  { name: 'Visits', value: 28, color: '#0F8B8D' },
  { name: 'Lab Reports', value: 22, color: '#6366f1' },
  { name: 'Prescriptions', value: 12, color: '#f59e0b' },
  { name: 'Imaging', value: 8, color: '#ef4444' },
  { name: 'Notes', value: 6, color: '#8b5cf6' },
  { name: 'Other', value: 9, color: '#10b981' },
];

const appointmentStatusData = [
  { name: 'Confirmed', value: 8, color: '#10b981' },
  { name: 'Requested', value: 5, color: '#f59e0b' },
  { name: 'Completed', value: 4, color: '#6366f1' },
  { name: 'Cancelled', value: 1, color: '#ef4444' },
];

const recentActivity = [
  { action: 'New patient registered', detail: 'Sana Tariq joined HealthSphere', time: '2 hours ago', icon: Users, color: 'text-blue-600 bg-blue-50' },
  { action: 'AI Insight generated', detail: '25th insight created for Ahmed Khan', time: '3 hours ago', icon: Brain, color: 'text-purple-600 bg-purple-50' },
  { action: 'Document uploaded', detail: 'Stress test report digitized via OCR', time: '5 hours ago', icon: Upload, color: 'text-teal-600 bg-teal-50' },
  { action: 'Appointment confirmed', detail: 'Bilal Mahmood — Migraine f/u Feb 15', time: '8 hours ago', icon: Calendar, color: 'text-green-600 bg-green-50' },
  { action: 'Lab results uploaded', detail: 'Ahmed Khan — November CMP panel', time: '1 day ago', icon: FileText, color: 'text-orange-600 bg-orange-50' },
  { action: 'Clinician note added', detail: 'Dr. Williams — ER chest pain f/u note', time: '1 day ago', icon: Activity, color: 'text-indigo-600 bg-indigo-50' },
  { action: 'Risk assessment completed', detail: 'CVD and CKD assessments for Ahmed Khan', time: '2 days ago', icon: AlertTriangle, color: 'text-red-600 bg-red-50' },
  { action: 'Data consent updated', detail: 'Nadia Sheikh granted access to Chughtai Lab', time: '2 days ago', icon: Shield, color: 'text-teal-600 bg-teal-50' },
];

export default function AdminDashboard() {
  const [refreshing, setRefreshing] = useState(false);

  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.4 } }),
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Server className="w-6 h-6 text-teal-600" /> Admin Dashboard
            </h1>
            <p className="text-sm text-gray-500 mt-1">Platform-wide analytics, KPIs, and system health.</p>
          </div>
          <button onClick={refresh} className="btn-secondary text-sm flex items-center gap-2">
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        {/* KPI Row 1 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Total Patients', v: mockMetrics.totalPatients, icon: Users, color: 'text-blue-600 bg-blue-50' },
            { label: 'Clinicians', v: mockMetrics.totalClinicians, icon: Activity, color: 'text-teal-600 bg-teal-50' },
            { label: 'Facilities', v: mockMetrics.totalFacilities, icon: Building, color: 'text-purple-600 bg-purple-50' },
            { label: 'Medical Records', v: mockMetrics.totalRecords, icon: FileText, color: 'text-orange-600 bg-orange-50' },
            { label: 'AI Insights', v: mockMetrics.totalInsights, icon: Brain, color: 'text-indigo-600 bg-indigo-50' },
            { label: 'Uptime', v: mockMetrics.uptime, icon: Shield, color: 'text-green-600 bg-green-50', isStr: true },
          ].map((kpi, i) => (
            <motion.div key={i} custom={i} variants={cardVariants} initial="hidden" animate="visible" className="card !p-4">
              <div className={`w-8 h-8 ${kpi.color} rounded-lg flex items-center justify-center mb-2`}>
                <kpi.icon className="w-4 h-4" />
              </div>
              <div className="text-xl font-bold text-gray-900">{(kpi as any).isStr ? kpi.v : kpi.v}</div>
              <div className="text-xs text-gray-500">{kpi.label}</div>
            </motion.div>
          ))}
        </div>

        {/* KPI Row 2 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Lab Results', v: mockMetrics.totalLabResults, icon: BarChart3 },
            { label: 'Documents (OCR)', v: `${mockMetrics.ocrCompleted}/${mockMetrics.totalDocuments}`, icon: Upload },
            { label: 'Appointments', v: mockMetrics.totalAppointments, icon: Calendar },
            { label: 'Active Users (Month)', v: `${mockMetrics.activeUsersThisMonth}/${mockMetrics.totalUsers}`, icon: Zap },
          ].map((kpi, i) => (
            <motion.div key={i} custom={i + 6} variants={cardVariants} initial="hidden" animate="visible" className="card !p-4 flex items-center gap-4">
              <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                <kpi.icon className="w-5 h-5 text-teal-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-gray-900">{kpi.v}</div>
                <div className="text-xs text-gray-500">{kpi.label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Platform Growth */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-teal-600" /> Platform Growth (2024)
            </h2>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={mockUsageData}>
                <defs>
                  <linearGradient id="patientsGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0F8B8D" stopOpacity={0.3} /><stop offset="95%" stopColor="#0F8B8D" stopOpacity={0} /></linearGradient>
                  <linearGradient id="recordsGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="patients" stroke="#0F8B8D" fill="url(#patientsGrad)" strokeWidth={2} name="Patients" />
                <Area type="monotone" dataKey="records" stroke="#6366f1" fill="url(#recordsGrad)" strokeWidth={2} name="Records" />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Record Type Distribution */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-teal-600" /> Records by Type
            </h2>
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="60%" height={240}>
                <RPie>
                  <Pie data={recordTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={45}>
                    {recordTypeData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip />
                </RPie>
              </ResponsiveContainer>
              <div className="space-y-2">
                {recordTypeData.map((d) => (
                  <div key={d.name} className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="text-gray-600">{d.name}: <strong>{d.value}</strong></span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Appointments */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-600" /> Appointments
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={appointmentStatusData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={70} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {appointmentStatusData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* System Health */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="card">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Server className="w-5 h-5 text-teal-600" /> System Health
            </h2>
            <div className="space-y-3">
              {[
                { label: 'API Uptime', value: '99.97%', good: true },
                { label: 'Database', value: 'Healthy', good: true },
                { label: 'OCR Service', value: 'Operational', good: true },
                { label: 'AI Engine', value: 'Operational', good: true },
                { label: 'Cloudinary Storage', value: 'Connected', good: true },
                { label: 'Last Backup', value: '2 hours ago', good: true },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <span className="text-sm text-gray-600">{item.label}</span>
                  <span className="flex items-center gap-1.5 text-sm">
                    <CheckCircle className={`w-4 h-4 ${item.good ? 'text-green-500' : 'text-red-500'}`} />
                    <span className="font-medium">{item.value}</span>
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="card">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-teal-600" /> Recent Activity
            </h2>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {recentActivity.map((act, i) => (
                <div key={i} className="flex items-start gap-3 pb-3 border-b border-gray-50 last:border-0">
                  <div className={`w-7 h-7 ${act.color} rounded-lg flex items-center justify-center shrink-0 mt-0.5`}>
                    <act.icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">{act.action}</div>
                    <div className="text-xs text-gray-500 truncate">{act.detail}</div>
                    <div className="text-[10px] text-gray-400 mt-0.5">{act.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
