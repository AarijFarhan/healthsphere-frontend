import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardPageHero from '../../components/DashboardPageHero';
import SelectField from '../../components/form/SelectField';
import { useAuth } from '../../contexts/AuthContext';
import { medicationsApi } from '../../api/endpoints';
import { Pill, Clock, AlertTriangle, Plus, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import LoadingSkeleton from '../../components/LoadingSkeleton';

const severityBadge: Record<string, string> = {
  high: 'bg-red-100 text-red-700',
  moderate: 'bg-amber-100 text-amber-800',
  low: 'bg-gray-100 text-gray-700',
};

interface Reminder {
  id: string;
  medication: string;
  dosage: string;
  frequency: string;
  timeOfDay: string[];
  isActive: boolean;
  notes?: string;
  startDate: string;
}

export default function MedicationsPage() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const patientId = user?.patient?.id;
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [listed, setListed] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [interactions, setInteractions] = useState<any>(null);
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ medication: '', dosage: '', frequency: 'daily', timeOfDay: '08:00', notes: '' });

  const load = async () => {
    if (!patientId) {
      setLoading(false);
      setError(true);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const [medsRes, remindersRes] = await Promise.all([
        medicationsApi.list(patientId),
        medicationsApi.reminders(patientId),
      ]);
      setListed(Array.isArray(medsRes.data?.listed) ? medsRes.data.listed : []);
      setReminders(remindersRes.data?.data || remindersRes.data?.items || []);
    } catch (err) {
      console.error('Failed to load medications:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [patientId]);

  const checkInteractions = async () => {
    setChecking(true);
    setInteractions(null);
    try {
      const res = await medicationsApi.checkInteractions(listed);
      setInteractions(res.data);
    } catch (err) {
      console.error('Failed to check interactions:', err);
      setError(true);
    } finally {
      setChecking(false);
    }
  };

  const addReminder = async () => {
    if (!form.medication.trim() || !patientId || saving) return;
    setSaving(true);
    try {
      const res = await medicationsApi.createReminder(patientId, {
        medication: form.medication.trim(),
        dosage: form.dosage.trim(),
        frequency: form.frequency,
        timeOfDay: [form.timeOfDay],
        startDate: new Date().toISOString(),
        notes: form.notes.trim() || undefined,
      });
      setReminders((prev) => [res.data, ...prev]);
      setForm({ medication: '', dosage: '', frequency: 'daily', timeOfDay: '08:00', notes: '' });
      setShowAdd(false);
    } catch (err) {
      console.error('Failed to add reminder:', err);
      setError(true);
    } finally {
      setSaving(false);
    }
  };

  const toggleReminder = async (rem: Reminder) => {
    try {
      await medicationsApi.updateReminder(rem.id, { isActive: !rem.isActive });
      setReminders((prev) => prev.map((r) => r.id === rem.id ? { ...r, isActive: !r.isActive } : r));
    } catch (err) {
      console.error('Failed to update reminder:', err);
      setError(true);
    }
  };

  const deleteReminder = async (id: string) => {
    try {
      await medicationsApi.deleteReminder(id);
      setReminders((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error('Failed to delete reminder:', err);
      setError(true);
    }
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
          title={t('pages.medications.title')}
          subtitle={t('pages.medications.description')}
          actions={<button onClick={() => setShowAdd(true)} className="btn-primary text-sm flex items-center gap-2">
            <Plus className="w-4 h-4" /> {t('pages.medications.addReminder')}
          </button>}
        />

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600" /> {t('pages.medications.interactionChecker')}
            </h2>
            <button onClick={checkInteractions} disabled={checking || listed.length === 0} className="btn-primary text-sm !py-2">
              {checking ? t('pages.medications.checking') : t('pages.medications.checkInteractions')}
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mb-4">
            {listed.map((med) => (
              <span key={med} className="px-3 py-1.5 bg-teal-50 text-teal-700 rounded-full text-sm font-medium">
                {med}
              </span>
            ))}
          </div>
          <AnimatePresence>
            {interactions && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2"
              >
                {(interactions.interactions || []).map((ix: any, i: number) => (
                  <div key={i} className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 shrink-0" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-yellow-800">
                        <span>{(Array.isArray(ix.drugs) ? ix.drugs.join(' + ') : ix.drugs)}</span>
                        <span className={`badge ${severityBadge[ix.severity] || severityBadge.low}`}>
                          {t(`mlSafety.severity.${ix.severity}`, { defaultValue: ix.severity })}
                        </span>
                      </div>
                      <div className="text-xs text-yellow-700 mt-0.5">{ix.description}</div>
                    </div>
                  </div>
                ))}
                {(interactions.warnings || []).map((w: string, i: number) => (
                  // Amber, not green: finding nothing does not mean "safe"
                  <div key={i} className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                    <div dir="auto" className="text-sm text-amber-900">{w}</div>
                  </div>
                ))}
                <p className="text-xs text-gray-700">{t('mlSafety.limitedNotice')}</p>
                <p className="text-xs text-gray-600">{t('aiOutput.disclaimer')}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="space-y-3">
          <AnimatePresence>
            {reminders.map((rem) => (
              <motion.div
                key={rem.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className={`card flex items-center justify-between ${!rem.isActive ? 'opacity-50' : ''}`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${rem.isActive ? 'bg-teal-50' : 'bg-gray-100'}`}>
                    <Pill className={`w-5 h-5 ${rem.isActive ? 'text-teal-600' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{rem.medication}</div>
                    <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-2">
                      <span>{rem.dosage}</span>
                      <span>•</span>
                      <span>{t(`coverage.medications.frequency.${rem.frequency}`, { defaultValue: rem.frequency })}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {(rem.timeOfDay || []).join(', ')}
                      </span>
                    </div>
                    {rem.notes && (
                      <div className="text-xs text-gray-400 mt-0.5 italic">{rem.notes}</div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleReminder(rem)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${rem.isActive ? 'bg-teal-600' : 'bg-gray-300'}`}
                  >
                    <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${rem.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                  <button onClick={() => deleteReminder(rem.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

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
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold">{t('coverage.medications.addTitle')}</h2>
                  <button onClick={() => setShowAdd(false)}><X className="w-5 h-5 text-gray-400" /></button>
                </div>
                <div className="space-y-3">
                  <input
                    className="input-field"
                    placeholder={t('coverage.medications.namePlaceholder')}
                    value={form.medication}
                    onChange={(e) => setForm({ ...form, medication: e.target.value })}
                  />
                  <input
                    className="input-field"
                    placeholder={t('coverage.medications.dosagePlaceholder')}
                    value={form.dosage}
                    onChange={(e) => setForm({ ...form, dosage: e.target.value })}
                  />
                  <SelectField
                    ariaLabel={t('pages.medications.frequency')}
                    value={form.frequency}
                    onChange={(frequency) => setForm({ ...form, frequency })}
                    options={[
                      { value: 'daily', label: t('coverage.medications.daily') },
                      { value: 'twice_daily', label: t('coverage.medications.twiceDaily') },
                      { value: 'weekly', label: t('coverage.medications.weekly') },
                      { value: 'as_needed', label: t('coverage.medications.asNeeded') },
                    ]}
                  />
                  <input
                    type="time"
                    className="input-field"
                    value={form.timeOfDay}
                    onChange={(e) => setForm({ ...form, timeOfDay: e.target.value })}
                  />
                  <input
                    className="input-field"
                    placeholder={t('coverage.symptoms.notesPlaceholder')}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  />
                </div>
                <button onClick={addReminder} disabled={saving} className="btn-primary w-full mt-4 disabled:opacity-50">
                  {saving ? t('common.saving') : t('pages.medications.addReminder')}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}
