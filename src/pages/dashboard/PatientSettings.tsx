import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { facilitiesApi, patientsApi } from '../../api/endpoints';
import { Settings, Shield, Save, Edit3, User, AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import LoadingSkeleton from '../../components/LoadingSkeleton';

function extractItems(value: any): any[] {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.items)) return value.items;
  return [];
}

export default function PatientSettings() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const role = (user?.role || 'patient') as 'patient' | 'clinician' | 'admin';
  const patientId = user?.patient?.id;
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [patient, setPatient] = useState<any>(null);
  const [consents, setConsents] = useState<any[]>([]);
  const [form, setForm] = useState({
    fullName: user?.patient?.fullName || user?.clinician?.fullName || '',
    phone: '',
    address: '',
  });

  useEffect(() => {
    const load = async () => {
      if (!patientId) {
        setError('');
        setPatient(null);
        setConsents([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError('');
      try {
        const [patientRes, consentsRes, facilitiesRes] = await Promise.all([
          patientsApi.get(patientId),
          patientsApi.consents(patientId),
          facilitiesApi.list(),
        ]);
        const loadedPatient = patientRes.data;
        setPatient(loadedPatient);
        setForm({
          fullName: loadedPatient?.fullName || '',
          phone: loadedPatient?.phone || '',
          address: loadedPatient?.address || '',
        });

        const consentRows = extractItems(consentsRes.data);
        const facilityRows = extractItems(facilitiesRes.data);
        const consentByFacility = new Map(consentRows.map((row) => [row.facilityId, row]));
        const rows = facilityRows.map((facility) => {
          const consent = consentByFacility.get(facility.id);
          return {
            id: facility.id,
            facilityId: facility.id,
            name: facility.name || consent?.facility?.name || '',
            type: facility.type || consent?.facility?.type || '',
            granted: consent ? consent.granted : false,
          };
        });
        consentRows.forEach((consent) => {
          if (!facilityRows.some((facility) => facility.id === consent.facilityId)) {
            rows.push({
              id: consent.id || consent.facilityId,
              facilityId: consent.facilityId,
              name: consent.facility?.name || '',
              type: consent.facility?.type || '',
              granted: consent.granted,
            });
          }
        });
        setConsents(rows);
      } catch (err) {
        setError(err instanceof Error ? err.message : t('errors.sectionTitle'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [patientId, reloadKey, t]);

  const handleSave = async () => {
    if (!patientId) return;
    setSaving(true);
    setError('');
    try {
      const res = await patientsApi.update(patientId, {
        fullName: form.fullName,
        phone: form.phone,
        address: form.address,
        allergies: patient?.allergies || [],
        chronicConditions: patient?.chronicConditions || [],
        bloodType: patient?.bloodType || undefined,
        emergencyContact: patient?.emergencyContact || undefined,
      });
      setPatient(res.data);
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.sectionTitle'));
    } finally {
      setSaving(false);
    }
  };

  const toggleConsent = async (facilityId: string, granted: boolean) => {
    if (!patientId) return;
    setError('');
    try {
      await patientsApi.updateConsent(patientId, facilityId, !granted);
      setConsents((prev) =>
        prev.map((consent) =>
          consent.facilityId === facilityId ? { ...consent, granted: !granted } : consent,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.sectionTitle'));
    }
  };

  if (loading) {
    return (
      <DashboardLayout role={role}>
        <LoadingSkeleton variant="form" rows={5} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role={role}>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Settings className="w-6 h-6 text-teal-600" /> {t('pages.settings.title')}</h1>
          <p className="text-sm text-gray-500 mt-1">{t('pages.settings.description')}</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-xl flex items-center justify-between gap-3">
            <span className="flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> {error}</span>
            <button onClick={() => setReloadKey((key) => key + 1)} className="text-xs underline">{t('common.tryAgain')}</button>
          </div>
        )}

        {saved && (
          <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-xl flex items-center gap-2">
            <Save className="w-4 h-4" /> {t('pages.settings.saved')}
          </div>
        )}

        {/* Profile */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2"><User className="w-5 h-5 text-teal-600" /> {t('pages.settings.profile')}</h2>
            {patientId && !editing && <button onClick={() => setEditing(true)} className="btn-secondary text-xs !py-1.5 flex items-center gap-1"><Edit3 className="w-3 h-3" /> {t('common.edit')}</button>}
          </div>
          {editing ? (
            <div className="space-y-4">
              <div><label className="block text-xs font-medium text-gray-700 mb-1">{t('pages.settings.fullName')}</label><input className="input-field" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">{t('pages.settings.email')}</label><input className="input-field" value={user?.email || ''} disabled /></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">{t('pages.settings.phone')}</label><input className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">{t('pages.settings.address')}</label><input className="input-field" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
              <div className="flex gap-2">
                <button onClick={handleSave} disabled={saving} className="btn-primary text-sm flex items-center gap-1"><Save className="w-4 h-4" /> {saving ? t('common.saving') : t('common.save')}</button>
                <button onClick={() => setEditing(false)} className="btn-ghost text-sm">{t('common.cancel')}</button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {[
                { label: t('pages.settings.fullName'), value: form.fullName },
                { label: t('pages.settings.email'), value: user?.email || '' },
                { label: t('pages.settings.phone'), value: form.phone },
                { label: t('pages.settings.address'), value: form.address },
                { label: t('pages.settings.role'), value: t(`roles.${role}`) },
              ].map((item, i) => (
                <div key={i} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
                  <span className="text-sm text-gray-500">{item.label}</span>
                  <span className="text-sm font-medium text-gray-900">{item.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {patientId && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Shield className="w-5 h-5 text-teal-600" /> {t('pages.settings.permissions')}</h2>
          <p className="text-xs text-gray-500 mb-4">{t('pages.settings.permissionsDescription')}</p>
          <div className="space-y-2">
            {consents.map((consent) => (
              <div key={consent.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div>
                  <div className="text-sm font-medium text-gray-900">{consent.name}</div>
                  <div className="text-xs text-gray-500">{t(`coverage.facilityTypes.${consent.type}`, { defaultValue: consent.type })}</div>
                </div>
                <button
                  onClick={() => toggleConsent(consent.facilityId, consent.granted)}
                  aria-label={t(consent.granted ? 'coverage.access.revoked' : 'coverage.access.granted', { facility: consent.name })}
                  aria-pressed={consent.granted}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${consent.granted ? 'bg-teal-600' : 'bg-gray-300'}`}
                >
                  <span className={`inline-block h-4 w-4 bg-white rounded-full transition-transform ${consent.granted ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            ))}
            {consents.length === 0 && <p className="text-xs text-gray-500 py-4 text-center">{t('coverage.labs.empty')}</p>}
          </div>
        </div>
        )}
      </div>
    </DashboardLayout>
  );
}
