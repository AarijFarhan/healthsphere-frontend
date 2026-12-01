import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft, BarChart3, Brain, Building, Calendar, ChevronLeft, ChevronRight,
  ExternalLink, FileText, MessageCircle, RefreshCw, Search, Shield,
  Stethoscope, Upload, X,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardPageHero from '../../components/DashboardPageHero';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { adminApi } from '../../api/endpoints';

export type AdminResourceKey =
  | 'users'
  | 'clinicians'
  | 'facilities'
  | 'medical-records'
  | 'lab-results'
  | 'documents'
  | 'insights'
  | 'appointments'
  | 'chat-sessions';

const fmt = (value: any) =>
  value === null || value === undefined || value === '' ? '—' : String(value);

const fmtDate = (value: any) =>
  value ? new Date(value).toLocaleString() : '—';

const userDisplayName = (row: any) => {
  const name =
    row.fullName ||
    row.name ||
    row.patient?.fullName ||
    row.clinician?.fullName ||
    row.patientProfile?.fullName ||
    row.clinicianProfile?.fullName ||
    row.profile?.fullName;
  if (typeof name === 'string' && name.trim()) return name.trim();

  const emailName = typeof row.email === 'string' ? row.email.split('@')[0] : '';
  return emailName
    ? emailName.replace(/[._-]+/g, ' ').replace(/\b\w/g, (letter: string) => letter.toUpperCase())
    : '—';
};

const boolBadge = (value: any) => (
  <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${value ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
    {value ? 'Yes' : 'No'}
  </span>
);

const statusBadge = (value: any) => (
  <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-teal-50 text-teal-700 capitalize">
    {fmt(value)}
  </span>
);

const fileLink = (row: any) =>
  row.fileUrl ? (
    <a href={row.fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-teal-600 hover:underline">
      View <ExternalLink className="w-3 h-3" />
    </a>
  ) : (
    <span>—</span>
  );

type Column = { key: string; label: string; render: (row: any) => ReactNode };
type ResourceConfig = { titleKey: string; icon: any; columns: Column[] };

const configs: Record<AdminResourceKey, ResourceConfig> = {
  users: {
    titleKey: 'dashboardNav.users',
    icon: Shield,
    columns: [
      { key: 'name', label: 'Name', render: (r) => userDisplayName(r) },
      { key: 'email', label: 'Email', render: (r) => fmt(r.email) },
      { key: 'role', label: 'Role', render: (r) => statusBadge(r.role) },
      { key: 'isActive', label: 'Active', render: (r) => boolBadge(r.isActive) },
      { key: 'createdAt', label: 'Joined', render: (r) => fmtDate(r.createdAt) },
    ],
  },
  clinicians: {
    titleKey: 'dashboardNav.clinicians',
    icon: Stethoscope,
    columns: [
      { key: 'fullName', label: 'Name', render: (r) => fmt(r.fullName) },
      { key: 'specialty', label: 'Specialty', render: (r) => fmt(r.specialty) },
      { key: 'facilityName', label: 'Facility', render: (r) => fmt(r.facilityName) },
      { key: 'licenseNo', label: 'License', render: (r) => fmt(r.licenseNo) },
      { key: 'createdAt', label: 'Joined', render: (r) => fmtDate(r.createdAt) },
    ],
  },
  facilities: {
    titleKey: 'dashboardNav.facilities',
    icon: Building,
    columns: [
      { key: 'name', label: 'Name', render: (r) => fmt(r.name) },
      { key: 'type', label: 'Type', render: (r) => statusBadge(r.type) },
      { key: 'address', label: 'Address', render: (r) => fmt(r.address) },
      { key: 'isActive', label: 'Active', render: (r) => boolBadge(r.isActive) },
    ],
  },
  'medical-records': {
    titleKey: 'dashboardNav.medicalRecords',
    icon: FileText,
    columns: [
      { key: 'title', label: 'Title', render: (r) => fmt(r.title) },
      { key: 'recordType', label: 'Type', render: (r) => statusBadge(r.recordType) },
      { key: 'patient', label: 'Patient', render: (r) => fmt(r.patient?.fullName) },
      { key: 'facility', label: 'Facility', render: (r) => fmt(r.facility?.name) },
      { key: 'recordDate', label: 'Date', render: (r) => fmtDate(r.recordDate) },
    ],
  },
  'lab-results': {
    titleKey: 'dashboardNav.labResults',
    icon: BarChart3,
    columns: [
      { key: 'testName', label: 'Test', render: (r) => fmt(r.testName) },
      { key: 'value', label: 'Value', render: (r) => `${fmt(r.value)} ${fmt(r.unit)}` },
      { key: 'referenceRange', label: 'Reference', render: (r) => fmt(r.referenceRange) },
      { key: 'isAbnormal', label: 'Abnormal', render: (r) => boolBadge(r.isAbnormal) },
      { key: 'patient', label: 'Patient', render: (r) => fmt(r.patient?.fullName) },
      { key: 'testDate', label: 'Date', render: (r) => fmtDate(r.testDate) },
    ],
  },
  documents: {
    titleKey: 'dashboardNav.documents',
    icon: Upload,
    columns: [
      { key: 'fileName', label: 'File', render: (r) => fmt(r.fileName) },
      { key: 'documentType', label: 'Type', render: (r) => fmt(r.documentType) },
      { key: 'ocrStatus', label: 'OCR', render: (r) => statusBadge(r.ocrStatus) },
      { key: 'ocrConfidence', label: 'Confidence', render: (r) => (r.ocrConfidence == null ? '—' : `${(r.ocrConfidence * 100).toFixed(0)}%`) },
      { key: 'patient', label: 'Patient', render: (r) => fmt(r.patient?.fullName) },
      { key: 'fileUrl', label: 'File link', render: fileLink },
      { key: 'uploadDate', label: 'Uploaded', render: (r) => fmtDate(r.uploadDate) },
    ],
  },
  insights: {
    titleKey: 'dashboardNav.aiInsights',
    icon: Brain,
    columns: [
      { key: 'insightText', label: 'Insight', render: (r) => <span className="block max-w-md truncate" title={r.insightText}>{fmt(r.insightText)}</span> },
      { key: 'metric', label: 'Metric', render: (r) => fmt(r.metric) },
      { key: 'severity', label: 'Severity', render: (r) => statusBadge(r.severity) },
      { key: 'patient', label: 'Patient', render: (r) => fmt(r.patient?.fullName) },
      { key: 'generatedAt', label: 'Generated', render: (r) => fmtDate(r.generatedAt) },
    ],
  },
  appointments: {
    titleKey: 'dashboardNav.appointments',
    icon: Calendar,
    columns: [
      { key: 'patient', label: 'Patient', render: (r) => fmt(r.patient?.fullName) },
      { key: 'clinician', label: 'Clinician', render: (r) => fmt(r.clinician?.fullName) },
      { key: 'scheduledAt', label: 'Scheduled', render: (r) => fmtDate(r.scheduledAt) },
      { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
      { key: 'reason', label: 'Reason', render: (r) => fmt(r.reason) },
      { key: 'isVirtual', label: 'Virtual', render: (r) => boolBadge(r.isVirtual) },
    ],
  },
  'chat-sessions': {
    titleKey: 'dashboardNav.aiChatSessions',
    icon: MessageCircle,
    columns: [
      { key: 'title', label: 'Title', render: (r) => fmt(r.title) },
      { key: 'user', label: 'User', render: (r) => fmt(r.user?.email) },
      { key: 'messages', label: 'Messages', render: (r) => fmt(r._count?.messages ?? 0) },
      { key: 'updatedAt', label: 'Updated', render: (r) => fmtDate(r.updatedAt) },
    ],
  },
};

export default function AdminResourcePage({ resource }: { resource: AdminResourceKey }) {
  const { t } = useTranslation();
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [reloadToken, setReloadToken] = useState(0);
  const [selected, setSelected] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const config = configs[resource];

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    adminApi.resource(resource, { page, limit: 20, search: debouncedSearch })
      .then((res) => {
        if (!active) return;
        setItems(res.data.data || []);
        setTotal(res.data.total || 0);
        setTotalPages(res.data.totalPages || 1);
        setError('');
      })
      .catch(() => {
        if (active) setError(t('pages.clinicianDashboard.loadError'));
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      });
    return () => { active = false; };
  }, [resource, page, debouncedSearch, reloadToken, t]);

  return (
    <DashboardLayout role="admin">
      <div className="space-y-5">
        <DashboardPageHero
          title={t(config.titleKey)}
          subtitle={t('pages.adminResource.description')}
          actions={<>
            <Link to="/dashboard/admin" className="btn-ghost text-sm flex items-center gap-1" title={t('common.back')}>
              <ArrowLeft className="w-5 h-5" />
              {t('common.back')}
            </Link>
            <button
            onClick={() => { setRefreshing(true); setReloadToken((value) => value + 1); }}
            disabled={refreshing}
            className="btn-secondary text-sm flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} /> {t('common.refresh')}
            </button>
          </>}
        />

        {error && <div className="bg-red-50 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>}

        <div className="card !p-0 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t('common.search')}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="p-4"><LoadingSkeleton variant="table" /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-teal-600 text-left text-xs text-white uppercase tracking-wide">
                  <tr>
                    {config.columns.map((column) => (
                      <th key={column.key} className="px-4 py-3 font-medium whitespace-nowrap text-white">{column.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {items.map((row) => (
                    <tr key={row.id} onClick={() => setSelected(row)} className="cursor-pointer hover:bg-teal-50/40 transition-colors">
                      {config.columns.map((column) => (
                        <td key={column.key} className="px-4 py-3 text-gray-700 whitespace-nowrap max-w-md truncate">
                          {column.render(row)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr>
                      <td colSpan={config.columns.length} className="px-4 py-10 text-center text-sm text-gray-500">
                        {t('common.noData')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>{total} · {page} / {totalPages || 1}</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                disabled={page <= 1}
                className="px-2 py-1 rounded-lg border border-gray-200 disabled:opacity-40 flex items-center gap-1"
              >
                <ChevronLeft className="w-3 h-3" /> {t('common.previous')}
              </button>
              <button
                onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                disabled={page >= totalPages}
                className="px-2 py-1 rounded-lg border border-gray-200 disabled:opacity-40 flex items-center gap-1"
              >
                {t('common.next')} <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-[60] flex justify-end bg-black/30" onClick={() => setSelected(null)}>
          <div className="w-full max-w-lg h-full bg-white shadow-2xl overflow-y-auto p-6" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">{t('adminResource.details')}</h2>
              <button onClick={() => setSelected(null)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <pre className="text-xs leading-relaxed bg-gray-50 border border-gray-100 rounded-xl p-4 overflow-x-auto whitespace-pre-wrap break-words">
              {JSON.stringify(selected, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
