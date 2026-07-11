import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { FileBarChart, Download, FileText, RefreshCw, Brain, Calendar, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';

export default function ReportsPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState<any[]>([
    { id: '1', title: 'Comprehensive Health Report', summary: 'Overall health is improving with positive trends in all key metrics.', reportType: 'comprehensive', generatedAt: '2024-11-20' },
    { id: '2', title: 'Lab Results Summary', summary: 'HbA1c and cholesterol trending favorably. Continue current management.', reportType: 'lab_summary', generatedAt: '2024-11-15' },
  ]);
  const [generating, setGenerating] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);

  const generateReport = async (type: string) => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 2500));

    const newReport = {
      id: Date.now().toString(),
      title: `${type.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())} Report`,
      summary: type === 'comprehensive'
        ? 'Your overall health is showing positive trends. All key metrics — HbA1c, blood pressure, and cholesterol — have improved over the past 8 months. Continue current treatment plan.'
        : type === 'lab_summary'
        ? 'HbA1c: 6.5% (improving). Total Cholesterol: 178 mg/dL (within range). Blood Pressure: 130/85 mmHg (near target). Fasting Glucose: 120 mg/dL (above target, trending down).'
        : type === 'risk_profile'
        ? 'Cardiovascular risk: Moderate (0.45). Diabetic complications risk: Moderate (0.35). Both trending downward with current management.'
        : 'Current medications reviewed. No significant interactions detected. All doses appropriate for your profile.',
      reportType: type,
      generatedAt: new Date().toISOString(),
    };
    setReports([newReport, ...reports]);
    setGenerating(false);
  };

  return (
    <DashboardLayout role="patient">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FileBarChart className="w-6 h-6 text-teal-600" /> Health Reports
          </h1>
          <p className="text-sm text-gray-500 mt-1">AI-generated reports based on your complete medical history.</p>
        </div>

        {/* Generate new */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Generate New Report</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { type: 'comprehensive', label: 'Comprehensive', icon: Brain, desc: 'Full health overview' },
              { type: 'lab_summary', label: 'Lab Summary', icon: Activity, desc: 'Lab trends & analysis' },
              { type: 'risk_profile', label: 'Risk Profile', icon: FileText, desc: 'Disease risk assessment' },
              { type: 'medication_review', label: 'Meds Review', icon: Calendar, desc: 'Medication analysis' },
            ].map((opt) => (
              <motion.button
                key={opt.type}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => generateReport(opt.type)}
                disabled={generating}
                className="flex flex-col items-center gap-2 p-4 bg-gray-50 rounded-xl hover:bg-teal-50 hover:border-teal-300 border border-transparent transition-all disabled:opacity-50"
              >
                <opt.icon className="w-6 h-6 text-teal-600" />
                <span className="text-sm font-medium text-gray-900">{opt.label}</span>
                <span className="text-xs text-gray-500">{opt.desc}</span>
              </motion.button>
            ))}
          </div>
          {generating && (
            <div className="flex items-center gap-2 mt-4 text-sm text-teal-600">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Generating AI report... This may take a moment.
            </div>
          )}
        </div>

        {/* Report history */}
        <div className="space-y-3">
          <h2 className="font-semibold text-gray-900">Report History</h2>
          <AnimatePresence>
            {reports.map((report, idx) => (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="card-interactive"
                onClick={() => setSelectedReport(selectedReport?.id === report.id ? null : report)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center">
                      <FileText className="w-5 h-5 text-teal-600" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{report.title}</div>
                      <div className="text-xs text-gray-500">{new Date(report.generatedAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <span className="badge-teal text-xs">{report.reportType.replace('_', ' ')}</span>
                </div>
                <AnimatePresence>
                  {selectedReport?.id === report.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 pt-4 border-t border-gray-100"
                    >
                      <p className="text-sm text-gray-700 leading-relaxed">{report.summary}</p>
                      <div className="mt-3 flex gap-2">
                        <button className="btn-primary text-xs !py-2 flex items-center gap-1">
                          <Download className="w-3 h-3" /> Download PDF
                        </button>
                        <button className="btn-ghost text-xs">Share with Clinician</button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </DashboardLayout>
  );
}
