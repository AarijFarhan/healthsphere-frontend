import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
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
          <button
            onClick={() => setSelectedPatient(null)}
            className="text-sm text-teal-600 hover:underline flex items-center gap-1"
          >
            ← {t('pages.clinicianPatients.back')}
          </button>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-teal-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                {selectedPatient.fullName[0]}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{selectedPatient.fullName}</h1>
                <div className="flex gap-2 mt-1">
                  {selectedPatient.chronicConditions?.map((c: string) => (
                    <span key={c} className="px-2 py-0.5 bg-orange-50 text-orange-700 rounded-full text-xs">{c}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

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
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('pages.clinicianPatients.title')}</h1>
          <p className="text-sm text-gray-500 mt-1">{t('pages.clinicianPatients.description')}</p>
        </div>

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
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-field !w-auto text-sm !py-2">
            <option value="recent">{t('pages.clinicianPatients.mostRecent')}</option>
            <option value="name">{t('pages.clinicianPatients.nameAZ')}</option>
          </select>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input-field !w-auto text-sm !py-2">
            <option value="">{t('pages.patientOverview.conditions')}</option>
            {conditionOptions.map((condition) => (
              <option key={condition} value={condition}>{condition}</option>
            ))}
          </select>
        </div>

        {/* Patient list */}
        <div className="space-y-2">
          {patients.map((p) => (
            <button
              key={p.id}
              onClick={() => viewPatient(p)}
              className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all text-left flex items-center justify-between group"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center text-teal-700 font-bold">
                  {p.fullName[0]}
                </div>
                <div>
                  <div className="font-medium text-gray-900">{p.fullName}</div>
                  <div className="flex gap-1.5 mt-1">
                    {p.chronicConditions?.map((c: string) => (
                      <span key={c} className="px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">{c}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span>{p._count?.medicalRecords ?? '—'} records</span>
                <span>{p._count?.appointments ?? '—'} appts</span>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-teal-600 transition-colors" />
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
