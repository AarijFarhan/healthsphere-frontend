import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardPageHero from '../../components/DashboardPageHero';
import { useAuth } from '../../contexts/AuthContext';
import { symptomsApi } from '../../api/endpoints';
import { Stethoscope, Plus, TrendingUp, Brain, Activity, AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTranslation } from 'react-i18next';
import LoadingSkeleton from '../../components/LoadingSkeleton';

interface SymptomEntry {
  id: string;
  symptoms: string[];
  severity: number;
  duration?: string;
  notes?: string;
  aiTriage?: string;
  loggedAt: string;
}

// Older saved entries hold made-up percentages, so only rule-based results are shown
const isRuleBased = (triage?: string) => !!triage?.startsWith('Rule-based check');
const isUrgent = (triage?: string) => !!triage?.includes('seek urgent care');

export default function SymptomsPage() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const patientId = user?.patient?.id;
  const [logs, setLogs] = useState<SymptomEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [form, setForm] = useState({ symptoms: '', severity: 5, duration: '', notes: '' });

  const loadAnalysis = async () => {
    if (!patientId) return;
    const res = await symptomsApi.analysis(patientId);
    const data = res.data || {};
    const top: { name: string; count: number }[] = data.topSymptoms && !Array.isArray(data.topSymptoms)
      ? Object.entries(data.topSymptoms).map(([name, count]) => ({ name, count: Number(count) }))
      : Array.isArray(data.topSymptoms) ? data.topSymptoms : [];
    setAnalysis({ ...data, topSymptoms: top });
  };

  const load = async () => {
    if (!patientId) {
      setLoading(false);
      setError(true);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const res = await symptomsApi.list(patientId);
      setLogs(res.data?.data || res.data?.items || []);
      try {
        await loadAnalysis();
      } catch (err) {
        console.error('Failed to load symptom analysis:', err);
      }
    } catch (err) {
      console.error('Failed to load symptoms:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [patientId]);

  const addEntry = async () => {
    const symptoms = form.symptoms.split(',').map((s) => s.trim()).filter(Boolean);
    if (!symptoms.length || !patientId || saving) return;
    setSaving(true);
    try {
      const res = await symptomsApi.create(patientId, {
        symptoms,
        severity: form.severity,
        duration: form.duration.trim() || undefined,
        notes: form.notes.trim() || undefined,
      });
      setLogs((prev) => [res.data, ...prev]);
      setForm({ symptoms: '', severity: 5, duration: '', notes: '' });
      setShowAdd(false);
      try {
        await loadAnalysis();
      } catch (err) {
        console.error('Failed to refresh symptom analysis:', err);
      }
    } catch (err) {
      console.error('Failed to log symptoms:', err);
      setError(true);
    } finally {
      setSaving(false);
    }
  };

  const runAnalysis = async () => {
    setAnalyzing(true);
    try {
      await loadAnalysis();
    } catch (err) {
      console.error('Failed to analyze symptoms:', err);
      setError(true);
    } finally {
      setAnalyzing(false);
    }
  };

  const severityColor = (s: number) => {
    if (s <= 3) return 'bg-green-100 text-green-700';
    if (s <= 6) return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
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
              <p className="mt-1 text-xs">{t('errors.description')}</p>
              <button onClick={load} className="mt-2 text-xs font-semibold underline">{t('errors.tryAgain')}</button>
            </div>
          </div>
        )}

        <DashboardPageHero
          title={t('pages.symptoms.title')}
          subtitle={t('pages.symptoms.description')}
          actions={<>
            <button onClick={runAnalysis} disabled={analyzing || logs.length === 0} className="btn-secondary text-sm flex items-center gap-2 disabled:opacity-50">
              <Brain className="w-4 h-4" /> {analyzing ? t('pages.insights.analyzing') : t('pages.symptoms.analyze')}
            </button>
            <button onClick={() => setShowAdd(true)} className="btn-primary text-sm flex items-center gap-2">
              <Plus className="w-4 h-4" /> {t('pages.symptoms.log')}
            </button>
          </>}
        />

        <AnimatePresence>
          {analysis && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="card overflow-hidden"
            >
              <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-600" /> {t('pages.symptoms.analysis')}
              </h2>
              <div className="grid sm:grid-cols-3 gap-4 mb-4">
                <div className="bg-teal-50 rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold text-teal-700">{analysis.totalLogs}</div>
                  <div className="text-xs text-teal-600">{t('pages.symptoms.totalLogs')}</div>
                </div>
                <div className="bg-yellow-50 rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold text-yellow-700">{analysis.averageSeverity}/10</div>
                  <div className="text-xs text-yellow-600">{t('pages.symptoms.averageSeverity')}</div>
                </div>
                <div className="bg-purple-50 rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold text-purple-700">{analysis.topSymptoms.length}</div>
                  <div className="text-xs text-purple-600">{t('pages.symptoms.uniqueSymptoms')}</div>
                </div>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-700 mb-2">{t('pages.symptoms.topSymptoms')}</h3>
                <ResponsiveContainer width="100%" height={150}>
                  <BarChart data={analysis.topSymptoms.map((item: { name: string; count: number }) => ({
                    ...item,
                    name: t(`coverage.symptomSamples.labels.${item.name}`, { defaultValue: item.name }),
                  }))} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0F8B8D" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              {analysis.aiAnalysis && (
                <div className="bg-purple-50 rounded-xl p-3">
                  <div className="text-xs text-purple-800 font-medium mb-1">{t('coverage.symptoms.aiSummary')}</div>
                  <p className="text-xs text-purple-700 leading-relaxed whitespace-pre-wrap">{analysis.aiAnalysis}</p>
                  <p className="mt-2 text-xs text-gray-600">{t('aiOutput.disclaimer')}</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-3">
          <AnimatePresence>
            {logs.map((log, idx) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="card"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${severityColor(log.severity)}`}>
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap gap-2 mb-1">
                        {log.symptoms.map((s, i) => (
                          <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                            {t(`coverage.symptomSamples.labels.${s}`, { defaultValue: s })}
                          </span>
                        ))}
                      </div>
                      <div className="text-xs text-gray-500 space-x-2">
                        <span>{t('coverage.symptoms.severity', { value: log.severity })}</span>
                        {log.duration && <span>• {t('coverage.symptoms.duration', { value: log.duration })}</span>}
                        <span>• {new Date(log.loggedAt).toLocaleDateString()}</span>
                      </div>
                      {log.notes && (
                        <p className="text-xs text-gray-400 mt-1 italic">{log.notes}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {isRuleBased(log.aiTriage) && (
                      <span className={`px-2 py-1 rounded-lg text-xs whitespace-pre-wrap max-w-xs ${
                        isUrgent(log.aiTriage) ? 'bg-red-50 text-red-700 font-semibold' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {t('mlSafety.ruleBasedCheck')}: {t(isUrgent(log.aiTriage) ? 'mlSafety.triageUrgent' : 'mlSafety.triageRoutine')}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {logs.some((log) => isRuleBased(log.aiTriage)) && (
            <p className="text-xs text-gray-600">{t('aiOutput.disclaimer')}</p>
          )}
        </div>

        {logs.length === 0 && (
          <div className="text-center py-16 card">
            <Stethoscope className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">{t('coverage.symptoms.empty')}</p>
            <button onClick={() => setShowAdd(true)} className="btn-primary text-sm">{t('coverage.symptoms.logFirst')}</button>
          </div>
        )}

        <AnimatePresence>
          {showAdd && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
              onClick={() => setShowAdd(false)}
            >
              <motion.div
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.95 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold">{t('coverage.symptoms.logTitle')}</h2>
                  <button onClick={() => setShowAdd(false)}><X className="w-5 h-5 text-gray-400" /></button>
                </div>
                <div className="space-y-3">
                  <input className="input-field" placeholder={t('coverage.symptoms.symptomsPlaceholder')} value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })} />
                  <div>
                    <label className="text-sm text-gray-600 mb-1 block">{t('coverage.symptoms.severity', { value: form.severity })}</label>
                    <input type="range" min="1" max="10" value={form.severity} onChange={(e) => setForm({ ...form, severity: parseInt(e.target.value) })} className="w-full accent-teal-600" />
                  </div>
                  <input className="input-field" placeholder={t('coverage.symptoms.durationPlaceholder')} value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
                  <textarea className="input-field resize-none" rows={2} placeholder={t('coverage.symptoms.notesPlaceholder')} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                </div>
                <button onClick={addEntry} disabled={saving} className="btn-primary w-full mt-4 disabled:opacity-50">
                  {saving ? t('common.saving') : t('coverage.symptoms.logButton')}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}
