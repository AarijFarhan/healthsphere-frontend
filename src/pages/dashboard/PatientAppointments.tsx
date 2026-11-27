import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { appointmentsApi } from '../../api/endpoints';
import { Calendar, Clock, User, Plus, CheckCircle, XCircle, X } from 'lucide-react';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { useTranslation } from 'react-i18next';

export default function PatientAppointments() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBook, setShowBook] = useState(false);
  const [bookForm, setBookForm] = useState({
    clinicianId: '',
    scheduledAt: '',
    reason: '',
    notes: '',
  });
  const [booking, setBooking] = useState(false);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    loadAppointments();
  }, [user]);

  const loadAppointments = async () => {
    setLoading(true);
    try {
      const res = await appointmentsApi.list();
      setAppointments(res.data);
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setBooking(true);
    try {
      await appointmentsApi.create(bookForm);
      setBooked(true);
      setShowBook(false);
      setBookForm({ clinicianId: '', scheduledAt: '', reason: '', notes: '' });
      loadAppointments();
    } catch (err) {
      console.error('Failed to book:', err);
    } finally {
      setBooking(false);
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await appointmentsApi.update(id, { status: 'cancelled' });
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: 'cancelled' } : a)),
      );
    } catch (err) {
      console.error('Failed to cancel:', err);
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('pages.appointments.title')}</h1>
            <p className="text-sm text-gray-500 mt-1">{t('pages.appointments.description')}</p>
          </div>
          <button onClick={() => setShowBook(true)} className="btn-primary text-sm !py-2.5 flex items-center gap-2">
            <Plus className="w-4 h-4" /> {t('pages.appointments.book')}
          </button>
        </div>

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
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('coverage.appointments.clinician')}</label>
                  <select
                    className="input-field"
                    value={bookForm.clinicianId}
                    onChange={(e) => setBookForm({ ...bookForm, clinicianId: e.target.value })}
                    required
                  >
                    <option value="">{t('coverage.appointments.selectClinician')}</option>
                    <option value="clinician-1">Dr. Sarah Williams — {t('coverage.appointments.cardiology')}</option>
                    <option value="clinician-2">Dr. James Smith — {t('coverage.appointments.endocrinology')}</option>
                  </select>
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
          {appointments.map((apt) => (
            <div key={apt.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5 text-teal-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{apt.reason || 'Appointment'}</h3>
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
                        Dr. {apt.clinician?.fullName || 'TBD'}
                      </span>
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

        {appointments.length === 0 && (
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
