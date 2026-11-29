import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { authApi } from '../../api/endpoints';
import AuthPageShell from './AuthPageShell';
import { authErrorMessage } from './authError';

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError(t('passwordReset.enterEmail'));
      return;
    }
    setError('');
    setSent(false);
    setLoading(true);
    try {
      await authApi.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(authErrorMessage(err, t('passwordReset.requestFailed')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPageShell title={t('passwordReset.forgotTitle')} description={t('passwordReset.forgotDescription')}>
      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-xl mb-4">{error}</div>
      )}
      {sent && (
        <div role="status" className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-xl mb-4">
          {t('passwordReset.linkSent')}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('publicPages.login.email')}</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="email"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition-all bg-white text-sm"
              placeholder={t('publicPages.login.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-teal-600 text-white py-3 rounded-xl font-semibold hover:bg-teal-700 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? t('publicPages.login.pleaseWait') : (<>{t('passwordReset.sendLink')}<ArrowRight className="w-4 h-4" /></>)}
        </button>
      </form>

      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="text-teal-600 font-medium hover:underline">{t('passwordReset.backToSignIn')}</Link>
      </p>
    </AuthPageShell>
  );
}
