import { useTranslation } from 'react-i18next';
import SelectField from './form/SelectField';

export default function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { i18n, t } = useTranslation();
  const language = i18n.resolvedLanguage?.startsWith('ur') ? 'ur' : 'en';

  return (
    <label className={`inline-flex items-center gap-2 text-sm text-gray-600 ${className}`}>
      <span className="sr-only">{t('language.label')}</span>
      <SelectField
        ariaLabel={t('language.label')}
        value={language}
        onChange={(value) => void i18n.changeLanguage(value)}
        className="!w-auto !px-3 !py-2 text-sm"
        options={[
          { value: 'en', label: 'English' },
          { value: 'ur', label: 'اردو' },
        ]}
      />
    </label>
  );
}
