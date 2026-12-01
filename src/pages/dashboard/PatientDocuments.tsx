import { useEffect, useRef, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardPageHero from '../../components/DashboardPageHero';
import { useAuth } from '../../contexts/AuthContext';
import { documentsApi } from '../../api/endpoints';
import { Upload, FileText, Clock, CheckCircle, XCircle, Loader2, Scan, Eye, Trash2, AlertTriangle } from 'lucide-react';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { useTranslation } from 'react-i18next';

function extractItems(value: any): any[] {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.items)) return value.items;
  return [];
}

export default function PatientDocuments() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const patientId = user?.patient?.id;
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadDocs = async () => {
    if (!patientId) {
      setError(t('errors.sectionTitle'));
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await documentsApi.list(patientId);
      setDocuments(extractItems(res.data));
    } catch {
      setError(t('pages.documents.loadingError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocs();
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [patientId, reloadKey, t]);

  const pollDocument = (id: string, clearUploading = true) => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      try {
        const res = await documentsApi.get(id);
        const updated = res.data;
        setDocuments((prev) => prev.map((doc) => (doc.id === id ? { ...doc, ...updated } : doc)));
        if (updated.ocrStatus !== 'processing') {
          if (pollRef.current) clearInterval(pollRef.current);
          pollRef.current = null;
          if (clearUploading) setUploading(false);
        }
      } catch {
        if (pollRef.current) clearInterval(pollRef.current);
        pollRef.current = null;
        if (clearUploading) setUploading(false);
        setError(t('pages.documents.ocrError'));
      }
    }, 1500);
  };

  const handleUpload = async (file: File) => {
    if (!patientId) {
      setError(t('errors.sectionTitle'));
      return;
    }
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await documentsApi.upload(patientId, formData);
      setDocuments((prev) => [res.data, ...prev]);
      pollDocument(res.data.id);
    } catch {
      setError(t('pages.documents.uploadError'));
      setUploading(false);
    }
  };

  const handleView = async (doc: any) => {
    setError('');
    try {
      const res = await documentsApi.get(doc.id);
      const updated = res.data;
      setDocuments((prev) => prev.map((item) => (item.id === doc.id ? { ...item, ...updated } : item)));
      if (updated.fileUrl) window.open(updated.fileUrl, '_blank', 'noopener,noreferrer');
    } catch {
      setError(t('pages.documents.loadingError'));
    }
  };

  const handleOcr = async (doc: any) => {
    setError('');
    try {
      const res = await documentsApi.runOcr(doc.id);
      const updated = res.data;
      setDocuments((prev) => prev.map((item) => (item.id === doc.id ? { ...item, ...updated } : item)));
      if (updated.ocrStatus === 'processing') pollDocument(doc.id, false);
    } catch {
      setError(t('pages.documents.ocrError'));
    }
  };

  const handleDelete = async (id: string) => {
    setError('');
    try {
      await documentsApi.remove(id);
      setDocuments((prev) => prev.filter((doc) => doc.id !== id));
    } catch {
      setError(t('pages.documents.loadingError'));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const statusIcon = (status: string) => {
    switch (status) {
      case 'complete': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'processing': return <Loader2 className="w-4 h-4 text-yellow-500 animate-spin" />;
      case 'failed': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-gray-400" />;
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
        <DashboardPageHero title={t('pages.documents.title')} subtitle={t('pages.documents.description')} />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-xl flex items-center justify-between gap-3">
            <span className="flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> {error}</span>
            <button onClick={() => setReloadKey((key) => key + 1)} className="text-xs underline">{t('common.tryAgain')}</button>
          </div>
        )}

        {/* Upload area */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all ${
            dragOver ? 'border-teal-500 bg-teal-50' : 'border-gray-200 bg-white'
          } ${uploading ? 'pointer-events-none opacity-50' : 'cursor-pointer'}`}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUpload(file);
            }}
          />
          {uploading ? (
            <div>
              <Loader2 className="w-10 h-10 text-teal-600 animate-spin mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-700">{t('coverage.documents.uploading')}</p>
              <div className="w-full max-w-xs mx-auto mt-3 bg-gray-200 rounded-full h-2 overflow-hidden">
                <div className="bg-teal-600 h-full w-1/3 rounded-full animate-pulse" />
              </div>
            </div>
          ) : (
            <div>
              <Upload className="w-10 h-10 text-teal-400 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-700">
                {t('coverage.documentsExtras.drop')}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {t('coverage.documentsExtras.supported')}
              </p>
            </div>
          )}
        </div>

        {/* Document list */}
        <div className="space-y-3">
          {documents.map((doc) => (
            <div key={doc.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-teal-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium text-gray-900 truncate">{doc.fileName}</h3>
                    {statusIcon(doc.ocrStatus)}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                    <span>{doc.documentType}</span>
                    <span>{formatFileSize(doc.fileSize)}</span>
                    <span>{t('coverage.documents.uploaded', { date: new Date(doc.uploadDate).toLocaleDateString() })}</span>
                  </div>
                  {doc.tags?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {doc.tags.map((tag: string) => (
                        <span key={tag} dir="auto" className="badge-teal max-w-full truncate">{tag}</span>
                      ))}
                    </div>
                  )}
                  {doc.extractedText && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-1 text-xs text-teal-600 font-medium mb-1">
                        <Scan className="w-3 h-3" /> {t('coverage.documentsExtras.extractedText')}
                      </div>
                      <pre className="text-xs text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
                        {doc.extractedText}
                      </pre>
                    </div>
                  )}
                  {doc.ocrStatus === 'processing' && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-yellow-600">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      {t('coverage.documentsExtras.processing')}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleView(doc)}
                    title={t('common.view', { defaultValue: 'View' })}
                    className="p-1.5 rounded-lg hover:bg-teal-50 text-gray-400 hover:text-teal-600 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleOcr(doc)}
                    title={t('common.runOcr', { defaultValue: 'Run OCR' })}
                    className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    <Scan className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(doc.id)}
                    title={t('common.delete', { defaultValue: 'Delete' })}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
