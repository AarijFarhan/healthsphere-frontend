import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardPageHero from '../../components/DashboardPageHero';
import SelectField from '../../components/form/SelectField';
import { useAuth } from '../../contexts/AuthContext';
import { cliniciansApi, patientsApi } from '../../api/endpoints';
import { Search, ChevronRight, User, FileText, Activity } from 'lucide-react';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { useTranslation } from 'react-i18next';

export default function ClinicianPatients() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const role = (user?.role || 'clinician') as 'clinician' | 'admin';
  const clinicianId = user?.clinician?.id;
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('recent');
  const [filter, setFilter] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [patientTimeline, setPatientTimeline] = useState<any[]>([]);
  const [patientInsights, setPatientInsights] = useState<any[]>([]);
  const [patientNotes, setPatientNotes] = useState<any[]>([]);
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [noteStatus, setNoteStatus] = useState('');

  useEffect(() => {
    const loadPatients = async () => {
      if (role !== 'admin' && !clinicianId) {
        setError('Clinician profile not found.');
        setPatients([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        if (role === 'admin') {
          const res = await patientsApi.list({ search, limit: 100 });
          let rows = res.data?.data || res.data?.items || [];
          if (filter) rows = rows.filter((patient: any) => (patient.chronicConditions || []).includes(filter));
          if (sort === 'name') rows = [...rows].sort((a: any, b: any) => a.fullName.localeCompare(b.fullName));
          setPatients(rows);
        } else {
          const res = await cliniciansApi.getPatients(clinicianId as string, { search, sort, filter });
          setPatients(res.data?.data || res.data?.items || []);
        }
      } catch {
        setError(t('pages.clinicianDashboard.loadError'));
        setPatients([]);
      } finally {
        setLoading(false);
      }
    };
    loadPatients();
  }, [role, clinicianId, search, sort, filter, t]);

  const conditionOptions = [...new Set(patients.flatMap((p: any) => p.chronicConditions || []))].sort();

  const viewPatient = async (patient: any) => {
    setSelectedPatient(patient);
    setNoteStatus('');
    try {
      const [tl, ins, notes] = await Promise.all([
        patientsApi.timeline(patient.id),
        patientsApi.insights(patient.id),
        cliniciansApi.getNotes(patient.id),
      ]);
      setPatientTimeline((tl.data?.data || tl.data?.items || []).slice(0, 5));
      setPatientInsights(ins.data?.data || ins.data?.items || []);
      setPatientNotes(notes.data?.data || notes.data?.items || []);
    } catch {
      setPatientTimeline([]);
      setPatientInsights([]);
      setPatientNotes([]);
    }
  };

  const addNote = async () => {
    if (!noteText.trim() || !selectedPatient) return;
    setSavingNote(true);
    setNoteStatus('');
    try {
      await cliniciansApi.addNote(selectedPatient.id, noteText.trim());
      const notesRes = await cliniciansApi.getNotes(selectedPatient.id);
      setPatientNotes(notesRes.data?.data || notesRes.data?.items || []);
      setNoteText('');
      setNoteStatus('Note saved.');
    } catch {
      setNoteStatus('Failed to save note.');
    } finally {
      setSavingNote(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout role={role}>
        <LoadingSkeleton variant="table" rows={5} />
      </DashboardLayout>
    );
  }

  if (selectedPatient) {
    return (
      <DashboardLayout role={role}>
        <div className="space-y-6">
          <DashboardPageHero
            title={selectedPatient.fullName}
            subtitle={t('pages.clinicianPatients.patientSummary')}
            actions={<button
              onClick={() => setSelectedPatient(null)}
              className="btn-ghost text-sm flex items-center gap-1"
            >
              ← {t('pages.clinicianPatients.back')}
            </button>}
          />
          {selectedPatient.chronicConditions?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedPatient.chronicConditions.map((condition: string) => (
                <span key={condition} className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700 ring-1 ring-orange-100">{condition}</span>
              ))}
            </div>
          )}

          {/* AI Insights */}
          {patientInsights.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Activity className="w-5 h-5 text-purple-600" /> {t('pages.patientOverview.aiInsights')}
              </h2>
              <div className="space-y-2">
                {patientInsights.map((ins: any, i: number) => (
                  <div key={ins.id || i} className="bg-purple-50 rounded-xl p-3 text-sm text-purple-800">
                    {ins.insightText}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('pages.clinicianPatients.recentHistory')}</h2>
            <div className="space-y-3">
              {patientTimeline.map((event: any) => (
                <div key={event.id} className="flex gap-3 p-3 bg-gray-50 rounded-xl">
                  <FileText className="w-5 h-5 text-teal-600 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-medium text-gray-900">{event.title}</div>
                    <div className="text-xs text-gray-500">
                      {new Date(event.date).toLocaleDateString()} — {event.facility?.name}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Clinician Notes */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('pages.clinicianPatients.yourNotes')}</h2>
            {patientNotes.length > 0 && (
              <div className="space-y-2 mb-4">
                {patientNotes.map((note: any) => (
                  <div key={note.id} className="bg-gray-50 rounded-xl p-3 text-sm text-gray-700">
                    {note.noteText}
                    <div className="text-xs text-gray-500 mt-1">
                      {note.clinician?.fullName && `${note.clinician.fullName} · `}
                      {new Date(note.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {noteStatus && (
              <div className={`text-xs mb-2 ${noteStatus === 'Note saved.' ? 'text-green-600' : 'text-red-600'}`}>
                {noteStatus}
              </div>
            )}
            <textarea
              className="input-field resize-none mb-3"
              rows={3}
              placeholder={t('pages.clinicianPatients.notesPlaceholder')}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            />
            <button
              onClick={addNote}
              disabled={savingNote || !noteText.trim()}
              className="btn-primary text-sm disabled:opacity-50"
            >
              {savingNote ? t('common.saving') : t('pages.clinicianPatients.saveNote')}
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role={role}>
      <div className="space-y-6">
        <DashboardPageHero title={t('pages.clinicianPatients.title')} subtitle={t('pages.clinicianPatients.description')} />

        {error && (
          <div className="bg-red-50 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>
        )}

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              className="input-field !pl-10"
              placeholder={t('pages.clinicianPatients.search')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <SelectField
            ariaLabel={t('pages.clinicianPatients.sortBy')}
            value={sort}
            onChange={setSort}
            containerClassName="w-full sm:w-[180px]"
            className="!py-2 !pl-3 !pr-3 text-sm"
            options={[
              { value: 'recent', label: t('pages.clinicianPatients.mostRecent') },
              { value: 'name', label: t('pages.clinicianPatients.nameAZ') },
            ]}
          />
          <SelectField
            ariaLabel={t('pages.clinicianPatients.filterByCondition')}
            value={filter}
            onChange={setFilter}
            containerClassName="w-full sm:w-[280px]"
            className="!py-2 !pl-3 !pr-3 text-sm"
            options={[
              { value: '', label: t('pages.patientOverview.conditions') },
              ...conditionOptions.map((condition) => ({ value: condition, label: condition })),
            ]}
          />
        </div>

        {/* Patient list */}
        <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {patients.map((p) => (
            <button
              key={p.id}
              onClick={() => viewPatient(p)}
              className="group relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-700 text-lg font-bold text-white shadow-sm shadow-teal-900/20">
                  {p.fullName?.[0]?.toUpperCase() || 'P'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-slate-900 group-hover:text-teal-800">{p.fullName}</div>
                      <div className="mt-1 truncate text-xs text-slate-500">{p.email || p.user?.email || t('pages.clinicianPatients.patientRecord')}</div>
                    </div>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition-colors group-hover:bg-teal-50 group-hover:text-teal-700">
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="mt-3 flex min-h-6 flex-wrap gap-1.5">
                    {p.chronicConditions?.slice(0, 2).map((condition: string) => (
                      <span key={condition} className="rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-medium text-orange-700 ring-1 ring-orange-100">{condition}</span>
                    ))}
                    {(p.chronicConditions?.length || 0) > 2 && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">+{p.chronicConditions.length - 2}</span>
                    )}
                    {!p.chronicConditions?.length && (
                      <span className="text-xs text-slate-400">{t('pages.clinicianPatients.noConditions')}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                <span className="flex items-center gap-2 text-xs text-slate-500">
                  <FileText className="h-4 w-4 text-teal-600" />
                  <span><strong className="font-semibold text-slate-800">{p._count?.medicalRecords ?? '—'}</strong> records</span>
                </span>
                <span className="flex items-center gap-2 text-xs text-slate-500">
                  <Activity className="h-4 w-4 text-cyan-700" />
                  <span><strong className="font-semibold text-slate-800">{p._count?.appointments ?? '—'}</strong> appointments</span>
                </span>
              </div>
            </button>
          ))}
        </div>

        {patients.length === 0 && (
          <div className="text-center py-16">
            <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">{t('pages.clinicianPatients.empty')}</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
