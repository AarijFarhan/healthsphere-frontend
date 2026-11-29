import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Lock, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { authApi } from '../../api/endpoints';
import AuthPageShell from './AuthPageShell';
import { authErrorMessage } from './authError';

const inputClass = 'w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition-all bg-white text-sm';

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError(t('passwordReset.tooShort'));
      return;
    }
    if (password !== confirm) {
      setError(t('passwordReset.mismatch'));
      return;
    }
    setError('');
    setLoading(true);
    try {
      await authApi.resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(authErrorMessage(err, t('passwordReset.resetFailed')));
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { label: t('passwordReset.newPassword'), value: password, onChange: setPassword },
    { label: t('publicPages.login.confirmPassword'), value: confirm, onChange: setConfirm },
  ];

  return (
    <AuthPageShell title={t('passwordReset.resetTitle')} description={t('passwordReset.resetDescription')}>
      {!token && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-xl mb-4">
          {t('passwordReset.missingToken')}
        </div>
      )}
      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-xl mb-4">{error}</div>
      )}
      {done && (
        <div role="status" className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-xl mb-4">
          {t('passwordReset.resetDone')}
        </div>
      )}

      {token && !done && (
        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map((field) => (
            <div key={field.label}>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{field.label}</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="password"
                  autoComplete="new-password"
                  className={inputClass}
                  placeholder="••••••••"
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value)}
                />
              </div>
            </div>
          ))}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-600 text-white py-3 rounded-xl font-semibold hover:bg-teal-700 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? t('publicPages.login.pleaseWait') : (<>{t('passwordReset.resetButton')}<ArrowRight className="w-4 h-4" /></>)}
          </button>
        </form>
      )}

      <p className="mt-6 flex justify-center gap-4 text-sm">
        <Link to="/login" className="text-teal-600 font-medium hover:underline">{t('passwordReset.backToSignIn')}</Link>
        {!done && (
          <Link to="/forgot-password" className="text-teal-600 font-medium hover:underline">{t('passwordReset.requestNew')}</Link>
        )}
      </p>
    </AuthPageShell>
  );
}
