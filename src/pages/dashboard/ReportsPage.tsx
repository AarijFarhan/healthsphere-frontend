import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { FileBarChart, Download, FileText, RefreshCw, Brain, Calendar, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';

export default function ReportsPage() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [reports, setReports] = useState<any[]>([
    { id: '1', summaryIndex: 0, reportType: 'comprehensive', generatedAt: '2024-11-20' },
    { id: '2', summaryIndex: 1, reportType: 'lab_summary', generatedAt: '2024-11-15' },
  ]);
  const [generating, setGenerating] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);

  const generateReport = async (type: string) => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 2500));

    const newReport = {
      id: Date.now().toString(),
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
            <FileBarChart className="w-6 h-6 text-teal-600" /> {t('pages.reports.title')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{t('pages.reports.description')}</p>
        </div>

        {/* Generate new */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">{t('pages.reports.generate')}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { type: 'comprehensive', icon: Brain },
              { type: 'lab_summary', icon: Activity },
              { type: 'risk_profile', icon: FileText },
              { type: 'medication_review', icon: Calendar },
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
                <span className="text-sm font-medium text-gray-900">{t(`coverage.reports.options.${['comprehensive', 'lab_summary', 'risk_profile', 'medication_review'].indexOf(opt.type)}.label`)}</span>
                <span className="text-xs text-gray-500">{t(`coverage.reports.options.${['comprehensive', 'lab_summary', 'risk_profile', 'medication_review'].indexOf(opt.type)}.description`)}</span>
              </motion.button>
            ))}
          </div>
          {generating && (
            <div className="flex items-center gap-2 mt-4 text-sm text-teal-600">
              <RefreshCw className="w-4 h-4 animate-spin" />
              {t('pages.reports.generating')}
            </div>
          )}
        </div>

        {/* Report history */}
        <div className="space-y-3">
          <h2 className="font-semibold text-gray-900">{t('pages.reports.history')}</h2>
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
                      <div className="font-medium text-gray-900">
                        {report.summaryIndex !== undefined
                          ? t(`coverage.reports.initial.${report.summaryIndex}.title`)
                          : t('coverage.reports.generatedTitle', {
                            type: t(`coverage.reports.options.${['comprehensive', 'lab_summary', 'risk_profile', 'medication_review'].indexOf(report.reportType)}.label`),
                          })}
                      </div>
                      <div className="text-xs text-gray-500">{new Date(report.generatedAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <span className="badge-teal text-xs">
                    {t(`coverage.reports.options.${['comprehensive', 'lab_summary', 'risk_profile', 'medication_review'].indexOf(report.reportType)}.label`)}
                  </span>
                </div>
                <AnimatePresence>
                  {selectedReport?.id === report.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 pt-4 border-t border-gray-100"
                    >
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {report.summaryIndex !== undefined
                          ? t(`coverage.reports.initial.${report.summaryIndex}.summary`)
                          : t(`coverage.reports.summaries.${report.reportType === 'lab_summary' ? 'lab' : report.reportType === 'risk_profile' ? 'risk' : report.reportType === 'medication_review' ? 'medication' : 'comprehensive'}`)}
                      </p>
                      <div className="mt-3 flex gap-2">
                        <button className="btn-primary text-xs !py-2 flex items-center gap-1">
                          <Download className="w-3 h-3" /> {t('common.downloadPdf')}
                        </button>
                        <button className="btn-ghost text-xs">{t('common.shareWithClinician')}</button>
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
