import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  HeartPulse, Eye, EyeOff, LogIn, User, Stethoscope, Shield,
  Mail, Lock, ArrowRight, CheckCircle, Sparkles
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../../components/LanguageSwitcher';

export default function LoginPage() {
  const { login, loginDemo, isAuthenticated, user } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  // Redirect if already authenticated
  if (isAuthenticated && user) {
    navigate(`/dashboard/${user.role}`, { replace: true });
    return null;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError(t('publicPages.login.fillFields'));
      return;
    }
    setError('');
    setLoading(true);
    try {
      const u = await login(email, password);
      navigate(`/dashboard/${u.role}`, { replace: true });
    } catch (err: any) {
      setError(err?.message || t('publicPages.login.failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string) => {
    setError('');
    setLoading(true);
    try {
      const u = await loginDemo(demoEmail);
      navigate(`/dashboard/${u.role}`, { replace: true });
    } catch {
      setError(t('publicPages.login.demoFailed'));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      <div className="absolute right-4 top-4 z-10">
        <LanguageSwitcher />
      </div>
      {/* ── Left panel — branding ── */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-teal-600 to-teal-800 relative overflow-hidden">
        {/* Decorative shapes */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-teal-900/30 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/3 w-48 h-48 bg-white/5 rounded-3xl rotate-45" />

        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <Link to="/" className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <HeartPulse className="w-7 h-7 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight">
              Health<span className="text-teal-200">Sphere</span>
            </span>
          </Link>

          <h1 className="text-4xl font-extrabold leading-tight mb-4">
            {t('landing.titleStart')}<br />
            <span className="text-teal-200">{t('landing.titleEmphasis')}</span>
          </h1>
          <p className="text-teal-100 text-lg mb-10 max-w-md leading-relaxed">
            {t('publicPages.login.brandDescription')}
          </p>

          <div className="space-y-4">
            {[
              { icon: CheckCircle, text: 'Unified timeline across all hospitals & labs' },
              { icon: Sparkles, text: 'AI health insights & trend predictions' },
              { icon: Shield, text: 'HIPAA-compliant, encrypted, patient-controlled' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.15 }}
                className="flex items-center gap-3"
              >
                <div className="w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center shrink-0">
                  <item.icon className="w-4 h-4 text-teal-200" />
                </div>
                <span className="text-sm text-teal-100">{item.text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right panel — form ── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-4 sm:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2">
              <HeartPulse className="w-8 h-8 text-teal-600" />
              <span className="text-xl font-bold">Health<span className="text-teal-600">Sphere</span></span>
            </Link>
          </div>

          {/* Tab switcher */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-8">
            <button
              onClick={() => setActiveTab('login')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === 'login' ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t('publicPages.login.signIn')}
            </button>
            <button
              onClick={() => setActiveTab('register')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === 'register' ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t('publicPages.login.createAccount')}
            </button>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {activeTab === 'login' ? t('publicPages.login.welcome') : t('publicPages.login.getStarted')}
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            {activeTab === 'login'
              ? t('publicPages.login.signInDescription')
              : t('publicPages.login.createDescription')}
          </p>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-xl mb-4"
            >
              {error}
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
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

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('publicPages.login.password')}</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPw ? 'text' : 'password'}
                  className="w-full pl-10 pr-12 py-3 rounded-xl border border-gray-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition-all bg-white text-sm"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                  tabIndex={-1}
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {activeTab === 'login' && (
              <div className="text-right">
                <Link to="/forgot-password" className="text-sm font-medium text-teal-600 hover:underline">
                  {t('passwordReset.forgotLink')}
                </Link>
              </div>
            )}

            {activeTab === 'register' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('publicPages.login.confirmPassword')}</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="password"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition-all bg-white text-sm"
                    placeholder="••••••••"
                  />
                </div>
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-600 text-white py-3 rounded-xl font-semibold hover:bg-teal-700 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white" />
                  <span>{t('publicPages.login.pleaseWait')}</span>
                </>
              ) : (
                <>
                  {activeTab === 'login' ? t('publicPages.login.signIn') : t('publicPages.login.createAccount')}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-gray-50 px-4 text-gray-400">{t('publicPages.login.demoPrompt')}</span>
            </div>
          </div>

          {/* Demo buttons — 3 columns on mobile, row on desktop */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleDemoLogin('patient@demo.com')}
              disabled={loading}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-gray-200 hover:border-teal-300 hover:bg-teal-50 transition-all disabled:opacity-50"
            >
              <div className="w-9 h-9 bg-blue-50 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-blue-600" />
              </div>
              <span className="text-xs font-medium text-gray-700">{t('roles.patient')}</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleDemoLogin('clinician@demo.com')}
              disabled={loading}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-gray-200 hover:border-teal-300 hover:bg-teal-50 transition-all disabled:opacity-50"
            >
              <div className="w-9 h-9 bg-purple-50 rounded-full flex items-center justify-center">
                <Stethoscope className="w-4 h-4 text-purple-600" />
              </div>
              <span className="text-xs font-medium text-gray-700">{t('roles.clinician')}</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleDemoLogin('admin@demo.com')}
              disabled={loading}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-gray-200 hover:border-teal-300 hover:bg-teal-50 transition-all disabled:opacity-50"
            >
              <div className="w-9 h-9 bg-amber-50 rounded-full flex items-center justify-center">
                <Shield className="w-4 h-4 text-amber-600" />
              </div>
              <span className="text-xs font-medium text-gray-700">{t('roles.admin')}</span>
            </motion.button>
          </div>

          <p className="text-xs text-gray-400 text-center">
            {t('publicPages.login.demoPasswordLabel')} <code className="bg-gray-100 px-1.5 py-0.5 rounded text-teal-600 font-medium">demo123</code>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
