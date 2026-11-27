import { useState } from 'react';
import { Mail, Phone, Building, MessageSquare, CheckCircle, Send, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function ContactPage() {
  const { t } = useTranslation();
  const [form, setForm] = useState({ name: '', email: '', organization: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = t('publicPages.contact.nameRequired');
    if (!form.email.trim()) errs.email = t('publicPages.contact.emailRequired');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = t('publicPages.contact.invalidEmail');
    if (!form.organization.trim()) errs.organization = t('publicPages.contact.organizationRequired');
    if (!form.message.trim()) errs.message = t('publicPages.contact.messageRequired');
    else if (form.message.trim().length < 10) errs.message = t('publicPages.contact.messageMinLength');
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 1500);
  };

  if (submitted) {
    return (
      <div className="pt-16 min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-teal-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t('publicPages.contact.messageSent')}</h1>
          <p className="text-gray-600 mb-8">{t('publicPages.contact.sentDescription')}</p>
          <button
            onClick={() => { setSubmitted(false); setForm({ name: '', email: '', organization: '', message: '' }); }}
            className="btn-primary inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> {t('publicPages.contact.sendAnother')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16">
      <section className="bg-gradient-to-b from-teal-50/50 to-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-100 text-teal-700 text-sm font-medium mb-6">
            {t('publicPages.contact.eyebrow')}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-6">{t('publicPages.contact.title')}</h1>
          <p className="text-lg text-gray-600 max-w-xl mx-auto">
            {t('publicPages.contact.description')}
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-10">
            {/* Contact Info */}
            <div className="lg:col-span-1 space-y-6">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-teal-600 mt-0.5" />
                <div>
                  <div className="font-semibold text-gray-900">{t('coverage.contact.email')}</div>
                  <div className="text-sm text-gray-600">contact@healthsphere.ai</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-teal-600 mt-0.5" />
                <div>
                  <div className="font-semibold text-gray-900">{t('coverage.contact.phone')}</div>
                  <div className="text-sm text-gray-600">+92-21-3456-7890</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Building className="w-5 h-5 text-teal-600 mt-0.5" />
                <div>
                  <div className="font-semibold text-gray-900">{t('coverage.contact.office')}</div>
                  <div className="text-sm text-gray-600">Shahrah-e-Faisal, Karachi, Pakistan</div>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="card space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('publicPages.contact.fullName')} *</label>
                  <input
                    type="text"
                    className={`input-field ${errors.name ? 'border-red-400 focus:border-red-400 focus:ring-red-200' : ''}`}
                    placeholder={t('coverage.contact.namePlaceholder')}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('coverage.contact.email')} *</label>
                  <input
                    type="email"
                    className={`input-field ${errors.email ? 'border-red-400 focus:border-red-400 focus:ring-red-200' : ''}`}
                    placeholder={t('coverage.contact.emailPlaceholder')}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('publicPages.contact.organization')} *</label>
                  <input
                    type="text"
                    className={`input-field ${errors.organization ? 'border-red-400 focus:border-red-400 focus:ring-red-200' : ''}`}
                    placeholder={t('coverage.contact.organizationPlaceholder')}
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                  />
                  {errors.organization && <p className="text-red-500 text-xs mt-1">{errors.organization}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('publicPages.contact.message')} *</label>
                  <textarea
                    rows={4}
                    className={`input-field resize-none ${errors.message ? 'border-red-400 focus:border-red-400 focus:ring-red-200' : ''}`}
                    placeholder={t('coverage.contact.messagePlaceholder')}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                  {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message}</p>}
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {submitting ? t('common.sending') : t('common.send')}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
