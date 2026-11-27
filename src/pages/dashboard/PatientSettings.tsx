import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { Settings, Shield, Save, Edit3, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';

// Facilities matching seed
const MOCK_FACILITIES = [
  { id: 'f1', name: 'Karachi General Hospital', type: 'hospital', granted: true },
  { id: 'f2', name: 'Lahore Medical Center', type: 'hospital', granted: true },
  { id: 'f3', name: 'Aga Khan Diagnostic Lab', type: 'lab', granted: true },
  { id: 'f4', name: 'Shifa Clinic Islamabad', type: 'clinic', granted: false },
  { id: 'f5', name: 'Chughtai Lab Lahore', type: 'lab', granted: true },
  { id: 'f6', name: 'Ziauddin Hospital', type: 'hospital', granted: true },
  { id: 'f7', name: 'Medicare Pharmacy', type: 'pharmacy', granted: false },
];

export default function PatientSettings() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const role = (user?.role || 'patient') as 'patient' | 'clinician' | 'admin';
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [consents, setConsents] = useState(MOCK_FACILITIES);
  const [form, setForm] = useState({
    fullName: user?.patient?.fullName || user?.clinician?.fullName || '',
    email: user?.email || '',
    phone: '+92-300-1234567',
    address: '123 Main St, Karachi',
  });

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 3000);
    }, 800);
  };

  const toggleConsent = (id: string) => {
    setConsents((prev) => prev.map((c) => (c.id === id ? { ...c, granted: !c.granted } : c)));
  };

  return (
    <DashboardLayout role={role}>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Settings className="w-6 h-6 text-teal-600" /> {t('pages.settings.title')}</h1>
          <p className="text-sm text-gray-500 mt-1">{t('pages.settings.description')}</p>
        </div>

        {saved && (
          <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-xl flex items-center gap-2">
            <Save className="w-4 h-4" /> {t('pages.settings.saved')}
          </div>
        )}

        {/* Profile */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2"><User className="w-5 h-5 text-teal-600" /> {t('pages.settings.profile')}</h2>
            {!editing && <button onClick={() => setEditing(true)} className="btn-secondary text-xs !py-1.5 flex items-center gap-1"><Edit3 className="w-3 h-3" /> {t('common.edit')}</button>}
          </div>
          {editing ? (
            <div className="space-y-4">
              <div><label className="block text-xs font-medium text-gray-700 mb-1">{t('pages.settings.fullName')}</label><input className="input-field" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">{t('pages.settings.email')}</label><input className="input-field" value={form.email} disabled /></div>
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
                { label: t('pages.settings.email'), value: form.email },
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

        {/* Data Sharing Consents */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Shield className="w-5 h-5 text-teal-600" /> {t('pages.settings.permissions')}</h2>
          <p className="text-xs text-gray-500 mb-4">{t('pages.settings.permissionsDescription')}</p>
          <div className="space-y-2">
            {consents.map((c) => (
              <div key={c.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div>
                  <div className="text-sm font-medium text-gray-900">{c.name}</div>
                  <div className="text-xs text-gray-500">{t(`coverage.facilityTypes.${c.type}`)}</div>
                </div>
                <button
                  onClick={() => toggleConsent(c.id)}
                  aria-label={t(c.granted ? 'coverage.access.revoked' : 'coverage.access.granted', { facility: c.name })}
                  aria-pressed={c.granted}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${c.granted ? 'bg-teal-600' : 'bg-gray-300'}`}
                >
                  <span className={`inline-block h-4 w-4 bg-white rounded-full transition-transform ${c.granted ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
