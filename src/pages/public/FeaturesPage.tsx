import {
  Database, Brain, Scan, Cloud, Activity, Shield,
  ArrowRight, CheckCircle, ChevronDown, ChevronUp,
} from 'lucide-react';
import { useState } from 'react';

const features = [
  {
    icon: Database,
    title: 'Multi-Source Data Integration',
    short: 'Connect hospitals, labs, clinics, and wearables automatically.',
    detail: 'HealthSphere connects to any healthcare data source via HL7 FHIR, DICOM, and custom APIs. Patient records from Karachi General Hospital merge seamlessly with lab results from Aga Khan Diagnostic Lab — creating one unified timeline. Our integration layer handles structured data (EHR records), unstructured data (clinical notes), and imaging data (X-rays, MRIs, ECGs) with equal ease.',
    preview: 'Hospitals → Labs → Clinics → Wearables → All synced in real-time.',
  },
  {
    icon: Brain,
    title: 'AI-Powered Health Insights',
    short: 'Machine learning that surfaces trends and generates plain-language summaries.',
    detail: 'Our AI engine analyzes longitudinal patient data to detect patterns invisible to the human eye. It flags trending labs (e.g., "Cholesterol up 12% over 6 months"), identifies gaps in care, and generates natural-language summaries for both patients and clinicians. Built on Python ML microservices, the AI models are continuously refined with new data while maintaining strict patient privacy boundaries.',
    preview: 'ML models → Trend analysis → Plain-language insights → Actionable alerts.',
  },
  {
    icon: Scan,
    title: 'OCR Legacy Record Digitization',
    short: 'Turn old prescriptions and reports into searchable, structured data.',
    detail: 'Upload PDFs, scanned images, or even photos of old medical documents. Our OCR engine (powered by Tesseract.js and enhanced with medical-domain language models) extracts key fields: medication names, dosages, test values, dates, and physician signatures. The extracted data is automatically categorized and integrated into the patient timeline, making decades of paper records instantly searchable.',
    preview: 'Upload → OCR Processing → Field Extraction → Timeline Integration.',
  },
  {
    icon: Cloud,
    title: 'Enterprise-Grade Security',
    short: 'HIPAA-compliant, encrypted at rest and in transit, with full audit logging.',
    detail: 'All data is encrypted with AES-256 at rest and TLS 1.3 in transit. Role-based access control ensures clinicians see only what they need. Every data access is logged for audit trails. Patients have granular control over which facilities can access their records via our data-sharing consent management system. Hosted on AWS/Azure with 99.9% uptime SLA.',
    preview: 'Encryption → RBAC → Audit Logs → Patient Consent Controls → Compliance.',
  },
  {
    icon: Activity,
    title: 'Trend Visualization & Monitoring',
    short: 'Interactive charts for lab results, vitals, and chronic condition tracking.',
    detail: 'Every lab result and vital sign is plotted on interactive Recharts-powered visualizations. Patients and clinicians can filter by date range, compare multiple metrics side-by-side, and spot trends at a glance. Automated alerts flag values outside reference ranges. The trend engine calculates percentage changes and slopes for any metric over any time period.',
    preview: 'Lab data → Interactive charts → Trend calculation → Alert generation.',
  },
  {
    icon: Shield,
    title: 'Data Sharing & Consent Management',
    short: 'Patients control exactly which facilities see their data — down to the record type.',
    detail: 'HealthSphere puts patients in the driver\'s seat of their own health data. The consent dashboard shows every connected facility with simple on/off toggles. When a new clinician needs access, the patient receives a notification and can grant or deny with one tap. All consent changes are timestamped and auditable. Facilities can request temporary access for emergencies.',
    preview: 'Facility list → Toggle sharing → Audit trail → Emergency overrides.',
  },
];

export default function FeaturesPage() {
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div className="pt-16">
      <section className="bg-gradient-to-b from-teal-50/50 to-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-100 text-teal-700 text-sm font-medium mb-6">
            Platform Features
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-6">
            Everything Modern Healthcare Needs
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            From data ingestion to AI-powered insights — HealthSphere provides a complete toolkit for unified health intelligence.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {features.map((f, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <button
                onClick={() => setExpanded(expanded === i ? null : i)}
                className="w-full p-6 flex items-start gap-4 text-left hover:bg-gray-50 transition-colors"
              >
                <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center shrink-0 mt-1">
                  <f.icon className="w-5 h-5 text-teal-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-gray-900 mb-1">{f.title}</h3>
                  <p className="text-sm text-gray-600">{f.short}</p>
                  {expanded === i && (
                    <div className="mt-4 pt-4 border-t border-gray-100 animate-fade-in-up">
                      <p className="text-sm text-gray-700 leading-relaxed">{f.detail}</p>
                      <div className="mt-3 bg-teal-50 rounded-lg p-3">
                        <div className="text-xs font-medium text-teal-700 mb-1">Data Flow:</div>
                        <div className="text-xs text-teal-600">{f.preview}</div>
                      </div>
                    </div>
                  )}
                </div>
                {expanded === i ? (
                  <ChevronUp className="w-5 h-5 text-gray-400 shrink-0 mt-1" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400 shrink-0 mt-1" />
                )}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
