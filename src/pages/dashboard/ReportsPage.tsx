import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardPageHero from '../../components/DashboardPageHero';
import { FileBarChart, FileText, RefreshCw, Brain, Calendar, Activity, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { reportsApi } from '../../api/endpoints';
import { useTranslation } from 'react-i18next';
import LoadingSkeleton from '../../components/LoadingSkeleton';

const reportTypes = [
  { type: 'comprehensive', icon: Brain },
  { type: 'lab_summary', icon: Activity },
  { type: 'risk_profile', icon: FileText },
  { type: 'medication_review', icon: Calendar },
];

export default function ReportsPage() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const patientId = user?.patient?.id;
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);

  const load = async () => {
    if (!patientId) {
      setLoading(false);
      setError(t('errors.sectionTitle'));
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await reportsApi.list(patientId);
      const items = res.data?.data || res.data?.items || [];
      setReports(items);
      const reportId = new URLSearchParams(window.location.search).get('report');
      if (reportId) {
        try {
          const detail = await reportsApi.get(reportId);
          if (detail.data) setSelectedReport(detail.data);
        } catch (err) {
          console.error('Failed to load shared report:', err);
        }
      }
    } catch (err) {
      console.error('Failed to load reports:', err);
      setError(err instanceof Error ? err.message : t('errors.sectionTitle'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [patientId]);

  const generateReport = async (type: string) => {
    if (!patientId || generating) return;
    setGenerating(true);
    try {
      const res = await reportsApi.create(patientId, type);
      setReports((prev) => [res.data, ...prev]);
    } catch (err) {
      console.error('Failed to generate report:', err);
      setError(err instanceof Error ? err.message : t('errors.sectionTitle'));
    } finally {
      setGenerating(false);
    }
  };

  const selectReport = async (report: any) => {
    if (selectedReport?.id === report.id) {
      setSelectedReport(null);
      return;
    }
    setDetailLoading(true);
    try {
      const res = await reportsApi.get(report.id);
      setSelectedReport(res.data || report);
    } catch (err) {
      console.error('Failed to load report details:', err);
      setSelectedReport(report);
    } finally {
      setDetailLoading(false);
    }
  };

  const shareReport = async (report: any) => {
    const link = `${window.location.origin}${window.location.pathname}?report=${encodeURIComponent(report.id)}`;
    try {
      await navigator.clipboard.writeText(link);
    } catch (err) {
      console.error('Failed to copy report link:', err);
    }
  };

  const typeLabel = (type: string) => {
    const index = reportTypes.findIndex((opt) => opt.type === type);
    return index >= 0
      ? t(`coverage.reports.options.${index}.label`)
      : t(`coverage.reports.options.${index}.label`, { defaultValue: type });
  };

  if (loading) {
    return (
      <DashboardLayout role="patient">
        <LoadingSkeleton variant="list" rows={4} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="patient">
      <div className="space-y-6">
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-800">
            <AlertTriangle className="mt-0.5 w-4 h-4 shrink-0" />
            <div>
              <div className="font-semibold">{t('errors.sectionTitle')}</div>
              {error && <p className="mt-1 text-xs">{error}</p>}
              <button onClick={load} className="mt-2 text-xs font-semibold underline">{t('errors.tryAgain')}</button>
            </div>
          </div>
        )}

        <DashboardPageHero title={t('pages.reports.title')} subtitle={t('pages.reports.description')} />

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">{t('pages.reports.generate')}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {reportTypes.map((opt, idx) => (
              <motion.button
                key={opt.type}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => generateReport(opt.type)}
                disabled={generating}
                className="flex flex-col items-center gap-2 p-4 bg-gray-50 rounded-xl hover:bg-teal-50 hover:border-teal-300 border border-transparent transition-all disabled:opacity-50"
              >
                <opt.icon className="w-6 h-6 text-teal-600" />
                <span className="text-sm font-medium text-gray-900">{t(`coverage.reports.options.${idx}.label`)}</span>
                <span className="text-xs text-gray-500">{t(`coverage.reports.options.${idx}.description`)}</span>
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
                onClick={() => selectReport(report)}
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
                  <span className="badge-teal text-xs">{typeLabel(report.reportType)}</span>
                </div>
                <AnimatePresence>
                  {selectedReport?.id === report.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 pt-4 border-t border-gray-100"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {detailLoading && (
                        <p className="flex items-center gap-2 text-xs text-teal-600 mb-3">
                          <RefreshCw className="w-3 h-3 animate-spin" /> {t('loading.content')}
                        </p>
                      )}
                      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{selectedReport.summary}</p>
                      <p className="mt-2 text-xs text-gray-600">{t('aiOutput.disclaimer')}</p>
                      {selectedReport.detailedContent && (
                        <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl bg-gray-50 p-3 text-xs text-gray-600">
                          {selectedReport.detailedContent}
                        </pre>
                      )}
                      <div className="mt-3 flex gap-2">
                        <button onClick={() => shareReport(report)} className="btn-ghost text-xs">{t('common.shareWithClinician')}</button>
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
