import { Link } from 'react-router-dom';
import { HeartPulse, Mail, MapPin, Phone, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <HeartPulse className="w-7 h-7 text-teal-400" />
              <span className="text-xl font-bold text-white">
                Health<span className="text-teal-400">Sphere</span>
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              {t('landing.description')}
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-gray-400">
                <MapPin className="w-4 h-4" /> Karachi, Pakistan
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Mail className="w-4 h-4" /> contact@healthsphere.ai
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Phone className="w-4 h-4" /> +92-21-3456-7890
              </div>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-white font-semibold mb-4">{t('footer.product')}</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/features" className="hover:text-teal-400 transition-colors">{t('nav.features')}</Link></li>
              <li><Link to="/how-it-works" className="hover:text-teal-400 transition-colors">{t('nav.howItWorks')}</Link></li>
              <li><Link to="/pricing" className="hover:text-teal-400 transition-colors">{t('footer.pricing')}</Link></li>
              <li><span className="hover:text-teal-400 transition-colors cursor-pointer">{t('footer.security')}</span></li>
              <li><span className="hover:text-teal-400 transition-colors cursor-pointer">{t('footer.apiDocs')}</span></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-white font-semibold mb-4">{t('footer.company')}</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-teal-400 transition-colors">{t('footer.about')}</Link></li>
              <li><Link to="/about" className="hover:text-teal-400 transition-colors">{t('publicPages.about.team')}</Link></li>
              <li><span className="hover:text-teal-400 transition-colors cursor-pointer">{t('footer.careers')}</span></li>
              <li><span className="hover:text-teal-400 transition-colors cursor-pointer">{t('footer.blog')}</span></li>
              <li><Link to="/contact" className="hover:text-teal-400 transition-colors">{t('nav.contact')}</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-white font-semibold mb-4">{t('footer.stayUpdated')}</h4>
            <p className="text-sm text-gray-400 mb-3">
              {t('footer.newsletterDescription')}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert(t('footer.subscribed'));
              }}
              className="flex gap-2"
            >
              <input
                type="email"
                placeholder={t('footer.emailPlaceholder')}
                required
                className="flex-1 px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none focus:border-teal-500"
              />
              <button
                type="submit"
                className="bg-teal-600 text-white p-2 rounded-lg hover:bg-teal-700 transition-colors"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-gray-500">
          <p>{t('footer.copyright')}</p>
          <div className="flex gap-6">
            <span className="hover:text-teal-400 cursor-pointer">{t('footer.privacy')}</span>
            <span className="hover:text-teal-400 cursor-pointer">{t('footer.terms')}</span>
            <span className="hover:text-teal-400 cursor-pointer">{t('footer.hipaa')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
