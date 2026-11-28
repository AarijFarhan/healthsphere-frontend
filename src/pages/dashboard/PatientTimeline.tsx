import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { patientsApi } from '../../api/endpoints';
import { Activity, FileText, Stethoscope, Syringe, Pill, Camera, NotebookPen, Building, AlertTriangle } from 'lucide-react';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { useTranslation } from 'react-i18next';

const typeIcons: Record<string, any> = {
  visit: Stethoscope,
  prescription: Pill,
  imaging: Camera,
  note: NotebookPen,
  surgery: Activity,
  vaccination: Syringe,
};

const typeColors: Record<string, string> = {
  visit: 'text-blue-600 bg-blue-50',
  prescription: 'text-purple-600 bg-purple-50',
  imaging: 'text-orange-600 bg-orange-50',
  note: 'text-gray-600 bg-gray-100',
  surgery: 'text-red-600 bg-red-50',
  vaccination: 'text-green-600 bg-green-50',
};

function extractItems(value: any): any[] {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.items)) return value.items;
  return [];
}

export default function PatientTimeline() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const patientId = user?.patient?.id;
  const [timeline, setTimeline] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const load = async () => {
      if (!patientId) {
        setError(t('errors.sectionTitle'));
        setLoading(false);
        return;
      }
      setLoading(true);
      setError('');
      try {
        const response = await patientsApi.timeline(patientId);
        setTimeline(extractItems(response.data));
      } catch (err) {
        setError(err instanceof Error ? err.message : t('errors.sectionTitle'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [patientId, reloadKey, t]);

  if (loading) {
    return (
      <DashboardLayout role="patient">
        <LoadingSkeleton variant="list" rows={5} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="patient">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('pages.timeline.title')}</h1>
          <p className="text-sm text-gray-500 mt-1">{t('pages.timeline.description')}</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-xl flex items-center justify-between gap-3">
            <span className="flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> {error}</span>
            <button onClick={() => setReloadKey((key) => key + 1)} className="text-xs underline">{t('common.tryAgain')}</button>
          </div>
        )}

        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />

          <div className="space-y-6">
            {timeline.map((event: any) => {
              const Icon = typeIcons[event.type] || FileText;
              const colorClass = typeColors[event.type] || 'text-gray-600 bg-gray-50';

              return (
                <div key={event.id} className="relative pl-14">
                  {/* Timeline dot */}
                  <div className={`absolute left-3.5 w-6 h-6 rounded-full border-2 border-white ${colorClass} flex items-center justify-center z-10`}>
                    <Icon className="w-3 h-3" />
                  </div>

                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${colorClass}`}>
                          {event.type}
                        </span>
                        <span className="text-sm text-gray-500">
                          {new Date(event.date).toLocaleDateString('en-US', {
                            year: 'numeric', month: 'long', day: 'numeric',
                          })}
                        </span>
                      </div>
                      {event.facility && (
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Building className="w-3 h-3" />
                          {event.facility.name}
                        </div>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{event.title}</h3>
                    <p className="text-sm text-gray-700 leading-relaxed">{event.content}</p>
                    {event.clinician && (
                      <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500">
                        {t('coverage.appointments.clinician')}: {event.clinician}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {timeline.length === 0 && !error && (
            <div className="text-center py-16">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">{t('coverage.empty.timeline')}</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
