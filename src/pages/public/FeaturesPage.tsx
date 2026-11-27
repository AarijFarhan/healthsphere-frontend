import {
  Database, Brain, Scan, Cloud, Activity, Shield,
  ArrowRight, CheckCircle, ChevronDown, ChevronUp,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const features = [Database, Brain, Scan, Cloud, Activity, Shield];

export default function FeaturesPage() {
  const [expanded, setExpanded] = useState<number | null>(null);
  const { t } = useTranslation();

  return (
    <div className="pt-16">
      <section className="bg-gradient-to-b from-teal-50/50 to-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-100 text-teal-700 text-sm font-medium mb-6">
            {t('publicPages.features.eyebrow')}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-6">
            {t('publicPages.features.title')}
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {t('publicPages.features.description')}
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {features.map((Icon, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <button
                onClick={() => setExpanded(expanded === i ? null : i)}
                className="w-full p-6 flex items-start gap-4 text-left hover:bg-gray-50 transition-colors"
              >
                <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center shrink-0 mt-1">
                  <Icon className="w-5 h-5 text-teal-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-gray-900 mb-1">{t(`coverage.features.${i}.title`)}</h3>
                  <p className="text-sm text-gray-600">{t(`coverage.features.${i}.short`)}</p>
                  {expanded === i && (
                    <div className="mt-4 pt-4 border-t border-gray-100 animate-fade-in-up">
                      <p className="text-sm text-gray-700 leading-relaxed">{t(`coverage.features.${i}.detail`)}</p>
                      <div className="mt-3 bg-teal-50 rounded-lg p-3">
                        <div className="text-xs font-medium text-teal-700 mb-1">{t('publicPages.features.dataFlow')}</div>
                        <div className="text-xs text-teal-600">{t(`coverage.features.${i}.preview`)}</div>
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
