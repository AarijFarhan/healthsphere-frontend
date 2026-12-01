import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardPageHero from '../../components/DashboardPageHero';
import SelectField from '../../components/form/SelectField';
import { useAuth } from '../../contexts/AuthContext';
import { appointmentsApi, cliniciansApi } from '../../api/endpoints';
import { onAppointmentStatus } from '../../lib/socket';
import { Calendar, Clock, User, Plus, CheckCircle, XCircle, X, AlertTriangle } from 'lucide-react';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { useTranslation } from 'react-i18next';

function extractItems(value: any): any[] {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.items)) return value.items;
  return [];
}

export default function PatientAppointments() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const patientId = user?.patient?.id;
  const [appointments, setAppointments] = useState<any[]>([]);
  const [clinicians, setClinicians] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [showBook, setShowBook] = useState(false);
  const [bookForm, setBookForm] = useState({
    clinicianId: '',
    scheduledAt: '',
    reason: '',
    notes: '',
  });
  const [booking, setBooking] = useState(false);
  const [booked, setBooked] = useState(false);

  const loadAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const [appointmentsRes, cliniciansRes] = await Promise.all([
        appointmentsApi.list(),
        cliniciansApi.list(),
      ]);
      setAppointments(extractItems(appointmentsRes.data));
      setClinicians(extractItems(cliniciansRes.data));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.sectionTitle'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [patientId, reloadKey, t]);

  // Live updates refresh the list without showing the loading skeleton
  useEffect(() => onAppointmentStatus(() => {
    appointmentsApi.list()
      .then((res) => setAppointments(extractItems(res.data)))
      .catch(() => {});
  }), []);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookForm.clinicianId) {
      setError(t('coverage.appointments.selectClinician'));
      return;
    }
    setBooking(true);
    setError('');
    try {
      await appointmentsApi.create(bookForm);
      setBooked(true);
      setShowBook(false);
      setBookForm({ clinicianId: '', scheduledAt: '', reason: '', notes: '' });
      await loadAppointments();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.sectionTitle'));
    } finally {
      setBooking(false);
    }
  };

  const handleCancel = async (id: string) => {
    setError('');
    try {
      await appointmentsApi.update(id, { status: 'cancelled' });
      setAppointments((prev) =>
        prev.map((apt) => (apt.id === id ? { ...apt, status: 'cancelled' } : apt)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.sectionTitle'));
    }
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      confirmed: 'bg-green-100 text-green-700',
      requested: 'bg-yellow-100 text-yellow-700',
      completed: 'bg-blue-100 text-blue-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] || ''}`}>
        {t(`coverage.appointments.status.${status}`, { defaultValue: status })}
      </span>
    );
  };

  const visibleAppointments = appointments.filter(
    (apt) => !apt.patientId || apt.patientId === patientId,
  );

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
        <DashboardPageHero
          title={t('pages.appointments.title')}
          subtitle={t('pages.appointments.description')}
          actions={<button onClick={() => setShowBook(true)} className="btn-primary text-sm !py-2.5 flex items-center gap-2">
            <Plus className="w-4 h-4" /> {t('pages.appointments.book')}
          </button>}
        />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-xl flex items-center justify-between gap-3">
            <span className="flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> {error}</span>
            <button onClick={() => setReloadKey((key) => key + 1)} className="text-xs underline">{t('common.tryAgain')}</button>
          </div>
        )}

        {booked && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-green-700 text-sm">
              <CheckCircle className="w-5 h-5" /> {t('coverage.appointments.booked')}
            </div>
            <button onClick={() => setBooked(false)}>
              <X className="w-4 h-4 text-green-500" />
            </button>
          </div>
        )}

        {/* Book modal */}
        {showBook && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">{t('coverage.appointments.bookTitle')}</h2>
                <button onClick={() => setShowBook(false)}>
                  <X className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                </button>
              </div>
              <form onSubmit={handleBook} className="space-y-4">
                <div>
                  <label id="book-clinician-label" className="block text-sm font-medium text-gray-700 mb-1">{t('coverage.appointments.clinician')}</label>
                  <SelectField
                    labelId="book-clinician-label"
                    value={bookForm.clinicianId}
                    onChange={(clinicianId) => setBookForm({ ...bookForm, clinicianId })}
                    required
                    options={[
                      { value: '', label: t('coverage.appointments.selectClinician') },
                      ...clinicians.map((clinician) => ({
                        value: clinician.id,
                        label: `${clinician.fullName}${clinician.specialty ? ` — ${clinician.specialty}` : ''}`,
                      })),
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('coverage.appointments.dateTime')}</label>
                  <input
                    type="datetime-local"
                    className="input-field"
                    value={bookForm.scheduledAt}
                    onChange={(e) => setBookForm({ ...bookForm, scheduledAt: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('coverage.appointments.reason')}</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder={t('coverage.appointments.reasonPlaceholder')}
                    value={bookForm.reason}
                    onChange={(e) => setBookForm({ ...bookForm, reason: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('coverage.appointments.notes')}</label>
                  <textarea
                    className="input-field resize-none"
                    rows={2}
                    placeholder={t('coverage.appointments.notesPlaceholder')}
                    value={bookForm.notes}
                    onChange={(e) => setBookForm({ ...bookForm, notes: e.target.value })}
                  />
                </div>
                <button type="submit" disabled={booking} className="btn-primary w-full disabled:opacity-50">
                  {booking ? t('coverage.appointments.booking') : t('coverage.appointments.confirm')}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Appointments list */}
        <div className="space-y-3">
          {visibleAppointments.map((apt) => (
            <div key={apt.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5 text-teal-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{apt.reason || t('pages.appointments.title')}</h3>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(apt.scheduledAt).toLocaleDateString(i18n.language.startsWith('ur') ? 'ur-PK' : 'en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(apt.scheduledAt).toLocaleTimeString(i18n.language.startsWith('ur') ? 'ur-PK' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {apt.clinician?.fullName || t('coverage.appointments.clinician')}
                      </span>
                      {apt.clinician?.specialty && <span>{apt.clinician.specialty}</span>}
                    </div>
                    {apt.notes && <p className="text-xs text-gray-500 mt-1">{apt.notes}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {statusBadge(apt.status)}
                  {(apt.status === 'requested' || apt.status === 'confirmed') && (
                    <button
                      onClick={() => handleCancel(apt.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors"
                      title={t('coverage.appointments.cancel')}
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {visibleAppointments.length === 0 && !error && (
          <div className="text-center py-16">
            <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">{t('coverage.appointments.empty')}</p>
            <button onClick={() => setShowBook(true)} className="btn-primary text-sm">
              {t('coverage.appointments.bookFirst')}
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
