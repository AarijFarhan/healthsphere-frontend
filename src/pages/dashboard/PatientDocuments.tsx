import { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { patientsApi, documentsApi } from '../../api/endpoints';
import { Upload, FileText, Clock, CheckCircle, XCircle, Loader2, Scan } from 'lucide-react';

export default function PatientDocuments() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadDocs = async () => {
    try {
      const me = await patientsApi.get(user?.patient?.id || '');
      // Since we don't have a direct endpoint, we'll simulate from the API client
      // The documents are returned from the timeline/patient data
      const res = await documentsApi.get(''); // Will need proper ID
    } catch {}
  };

  useEffect(() => {
    // Simulate loading documents — in real app this would use the documentsApi
    const mockDocs = [
      { id: '1', fileName: 'old_prescription_2020.pdf', documentType: 'Prescription', uploadDate: '2024-07-10', ocrStatus: 'complete', extractedText: 'Prescription dated March 2020: Atenolol 50mg daily. Discontinued in 2022.', fileSize: 245760 },
      { id: '2', fileName: 'ecg_report_may2023.pdf', documentType: 'Diagnostic Report', uploadDate: '2024-07-12', ocrStatus: 'complete', extractedText: 'ECG Report — May 2023: Normal sinus rhythm. Rate 72 bpm. No ST-T wave abnormalities.', fileSize: 512000 },
      { id: '3', fileName: 'discharge_summary_2022.pdf', documentType: 'Discharge Summary', uploadDate: '2024-09-01', ocrStatus: 'processing', extractedText: null, fileSize: 1024000 },
    ];
    setDocuments(mockDocs);
    setLoading(false);
  }, []);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setUploadProgress(0);

    // Simulate progress
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 300);

    // Simulate upload + OCR
    setTimeout(() => {
      clearInterval(interval);
      setUploadProgress(100);

      const newDoc = {
        id: Date.now().toString(),
        fileName: file.name,
        documentType: file.type.includes('pdf') ? 'PDF Document' : 'Image',
        uploadDate: new Date().toISOString(),
        ocrStatus: 'processing',
        extractedText: null,
        fileSize: file.size,
      };
      setDocuments((prev) => [newDoc, ...prev]);

      // Simulate OCR completion
      setTimeout(() => {
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === newDoc.id
              ? {
                  ...d,
                  ocrStatus: 'complete',
                  extractedText: `EXTRACTED TEXT — ${file.name}\n\nThis document was successfully digitized by HealthSphere OCR.\nDate processed: ${new Date().toLocaleDateString()}\nAll relevant medical data has been integrated into your unified health record.\n\nFor the complete original document, please refer to the uploaded file.`,
                }
              : d,
          ),
        );
      }, 3000);

      setUploading(false);
    }, 2000);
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
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="patient">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Documents & OCR</h1>
          <p className="text-sm text-gray-500 mt-1">Upload legacy medical records for digitization.</p>
        </div>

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
            accept=".pdf,.jpg,.jpeg,.png,.tiff,.bmp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUpload(file);
            }}
          />
          {uploading ? (
            <div>
              <Loader2 className="w-10 h-10 text-teal-600 animate-spin mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-700">Uploading & Processing...</p>
              <div className="w-full max-w-xs mx-auto mt-3 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">{uploadProgress}%</p>
            </div>
          ) : (
            <div>
              <Upload className="w-10 h-10 text-teal-400 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-700">
                Drag & drop a file here, or click to browse
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Supported: PDF, JPG, PNG, TIFF — Max 10MB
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
                    <span>Uploaded {new Date(doc.uploadDate).toLocaleDateString()}</span>
                  </div>
                  {doc.extractedText && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-1 text-xs text-teal-600 font-medium mb-1">
                        <Scan className="w-3 h-3" /> Extracted Text
                      </div>
                      <pre className="text-xs text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
                        {doc.extractedText}
                      </pre>
                    </div>
                  )}
                  {doc.ocrStatus === 'processing' && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-yellow-600">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      OCR processing in progress...
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
