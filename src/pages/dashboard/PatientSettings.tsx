import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { facilitiesApi, patientsApi } from '../../api/endpoints';
import {
  Settings, Shield, Save, Edit3, User, AlertTriangle,
  Mail, Phone, MapPin, BadgeCheck, ShieldCheck,
} from 'lucide-react';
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

  const displayName =
    form.fullName ||
    user?.clinician?.fullName ||
    (role === 'admin' ? t('roles.admin') : user?.email?.split('@')[0]) ||
    t('roles.patient');

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'HS';

  const profileFields: { label: string; value: string; icon: any }[] = [
    { label: t('pages.settings.fullName'), value: displayName, icon: User },
    { label: t('pages.settings.email'), value: user?.email || '', icon: Mail },
    ...(role === 'clinician'
      ? [
          { label: t('pages.settings.specialty'), value: user?.clinician?.specialty || '', icon: BadgeCheck },
          { label: t('pages.settings.facility'), value: user?.clinician?.facilityName || '', icon: MapPin },
          { label: t('pages.settings.license'), value: user?.clinician?.licenseNo || '', icon: ShieldCheck },
        ]
      : role === 'admin'
        ? [
            { label: t('pages.settings.access'), value: t('pages.settings.fullAccess'), icon: ShieldCheck },
            { label: t('pages.settings.status'), value: t('pages.settings.active'), icon: BadgeCheck },
          ]
        : [
            { label: t('pages.settings.phone'), value: form.phone, icon: Phone },
            { label: t('pages.settings.address'), value: form.address, icon: MapPin },
          ]),
    { label: t('pages.settings.role'), value: t(`roles.${role}`), icon: Shield },
  ];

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

        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
            <User className="w-4 h-4 text-teal-600" /> {t('pages.settings.profile')}
          </div>
          <div className="card relative overflow-hidden !p-0 border-0 shadow-lg shadow-teal-900/5">
            <div className="relative h-28 overflow-hidden bg-gradient-to-r from-teal-700 via-teal-500 to-cyan-500">
              <div className="absolute -right-10 -top-16 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
              <div className="absolute right-24 top-6 h-20 w-20 rounded-full bg-white/10 blur-xl" />
              <div
                className="absolute inset-0 opacity-[0.12]"
                style={{
                  backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
                  backgroundSize: '18px 18px',
                }}
              />
              {patientId && !editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="absolute right-5 top-5 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium text-white ring-1 ring-white/30 backdrop-blur transition-colors hover:bg-white/25"
                >
                  <Edit3 className="w-3 h-3" /> {t('common.edit')}
                </button>
              )}
            </div>

            <div className="relative px-5 pb-5">
              <div className="flex flex-wrap items-start gap-4 -mt-10">
                <div className="relative shrink-0">
                  <div className="h-20 w-20 rounded-2xl bg-white p-1 shadow-lg shadow-teal-900/10 ring-1 ring-teal-100">
                    <div className="flex h-full w-full items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-2xl font-bold tracking-wide text-white">
                      {initials}
                    </div>
                  </div>
                  <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-400" title={t('pages.settings.active')} />
                </div>
                <div className="min-w-0 flex-1 pt-3">
                  <h2 className="truncate text-xl font-bold leading-tight text-white drop-shadow-sm">{displayName}</h2>
                  <div className="mt-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-teal-700 ring-1 ring-teal-100">
                      <ShieldCheck className="w-3 h-3" /> {t(`roles.${role}`)}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate text-sm text-gray-500">{user?.email || ''}</p>
                </div>
              </div>

              {editing ? (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-gray-700">{t('pages.settings.fullName')}</label>
                    <input className="input-field" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-gray-700">{t('pages.settings.email')}</label>
                    <input className="input-field" value={user?.email || ''} disabled />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-700">{t('pages.settings.phone')}</label>
                    <input className="input-field" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-700">{t('pages.settings.address')}</label>
                    <input className="input-field" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} />
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1 sm:col-span-2">
                    <button onClick={handleSave} disabled={saving} className="btn-primary text-sm flex items-center gap-1">
                      <Save className="w-4 h-4" /> {saving ? t('common.saving') : t('common.save')}
                    </button>
                    <button onClick={() => setEditing(false)} className="btn-ghost text-sm">{t('common.cancel')}</button>
                  </div>
                </div>
              ) : (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {profileFields.map((field) => {
                    const Icon = field.icon;
                    return (
                      <div key={field.label} className="group flex items-start gap-3 rounded-xl border border-gray-100 bg-gradient-to-br from-gray-50 to-white p-3 transition-colors hover:border-teal-200 hover:bg-teal-50/40">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600 group-hover:bg-teal-100">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{field.label}</div>
                          <div className="mt-0.5 truncate text-sm font-medium text-gray-900">{field.value || '—'}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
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
