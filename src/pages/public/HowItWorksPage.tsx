import { useState } from 'react';
import { Database, Zap, Brain, BarChart3, CheckCircle, ArrowRight } from 'lucide-react';

const stages = [
  {
    icon: Database,
    title: 'Data Ingestion',
    desc: 'HealthSphere connects to hospitals, labs, clinics, and wearable devices through HL7 FHIR APIs, DICOM imaging protocols, and custom ETL pipelines. Structured EHR data, unstructured clinical notes, and medical imaging — all pulled into one secure pipeline.',
    sample: {
      title: 'Sample Ingested Record',
      data: '{"source": "Karachi General Hospital", "type": "Lab Result", "test": "HbA1c", "value": "7.2%", "date": "2024-03-10"}',
    },
  },
  {
    icon: Zap,
    title: 'Processing & Normalization',
    desc: 'Raw data is cleaned, deduplicated, and normalized to a common schema. OCR engines extract text from legacy scanned documents, PDFs, and images. NLP models parse unstructured clinical notes into structured fields. Results are enriched with metadata tags for easy searchability.',
    sample: {
      title: 'Processed Record',
      data: '{"patient_id": "p-1234", "metric": "hba1c", "value": 7.2, "unit": "%", "normalized_date": "2024-03-10T00:00:00Z", "category": "metabolic"}',
    },
  },
  {
    icon: Brain,
    title: 'AI Analysis',
    desc: 'Python ML microservices run trend analysis, anomaly detection, and risk stratification on the normalized data. The AI generates natural-language insights — e.g., "HbA1c has dropped from 7.5% to 7.2% over 3 months" — and flags patients who may need intervention. Models are continuously trained on de-identified aggregate data.',
    sample: {
      title: 'Generated AI Insight',
      data: '{"insight": "HbA1c improving: 7.5% → 7.2% in 90 days", "trend": "down", "severity": "positive", "recommendation": "Continue current treatment plan"}',
    },
  },
  {
    icon: BarChart3,
    title: 'Visualization & Delivery',
    desc: 'Unified timelines, interactive trend charts, and role-based dashboards deliver insights to patients, clinicians, and administrators. Real-time WebSocket updates notify users of new results, appointment changes, and AI-generated flags. Everything accessible via web and mobile.',
    sample: {
      title: 'Dashboard View',
      data: 'Patient Timeline → Jan: BP 145/90 → Mar: BP 138/85 → Jun: BP 130/85 → Aug: BP 128/82 (Target: <130/85)',
    },
  },
];

export default function HowItWorksPage() {
  const [activeStage, setActiveStage] = useState(0);

  return (
    <div className="pt-16">
      <section className="bg-gradient-to-b from-teal-50/50 to-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-100 text-teal-700 text-sm font-medium mb-6">
            Pipeline Architecture
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-6">How HealthSphere Works</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            A four-stage pipeline that transforms fragmented medical data into actionable intelligence.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Stage selector */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-12">
            {stages.map((s, i) => (
              <button
                key={i}
                onClick={() => setActiveStage(i)}
                className={`p-4 rounded-xl text-left transition-all ${
                  activeStage === i
                    ? 'bg-teal-600 text-white shadow-lg'
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-teal-300'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    activeStage === i ? 'bg-white text-teal-600' : 'bg-teal-100 text-teal-600'
                  }`}>
                    {i + 1}
                  </span>
                  <s.icon className="w-4 h-4" />
                </div>
                <div className={`text-sm font-semibold ${activeStage === i ? 'text-white' : 'text-gray-900'}`}>
                  {s.title}
                </div>
              </button>
            ))}
          </div>

          {/* Active stage detail */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-10">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-teal-600 text-white rounded-xl flex items-center justify-center text-xl font-bold">
                    {activeStage + 1}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{stages[activeStage].title}</h2>
                    <div className="flex items-center gap-1 text-teal-600 text-sm">
                      Pipeline Stage {activeStage + 1} of 4
                    </div>
                  </div>
                </div>
                <p className="text-gray-700 leading-relaxed">{stages[activeStage].desc}</p>
              </div>
              <div className="bg-gray-900 rounded-xl p-6 font-mono text-sm">
                <div className="text-teal-400 text-xs mb-2 font-sans font-semibold">
                  {stages[activeStage].sample.title}
                </div>
                <pre className="text-green-400 whitespace-pre-wrap break-all leading-relaxed">
                  {stages[activeStage].sample.data}
                </pre>
              </div>
            </div>
          </div>

          {/* Pipeline flow */}
          <div className="mt-12 flex items-center justify-center gap-0 flex-wrap">
            {stages.map((s, i) => (
              <div key={i} className="flex items-center">
                <div className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  i <= activeStage ? 'bg-teal-100 text-teal-700' : 'bg-gray-100 text-gray-400'
                }`}>
                  {s.title}
                </div>
                {i < 3 && <ArrowRight className={`w-5 h-5 mx-1 ${i < activeStage ? 'text-teal-600' : 'text-gray-300'}`} />}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
