import { HeartPulse, Mail, MapPin, Linkedin } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const team = [
  {
    name: 'Raza Jaun',
    initials: 'RJ',
    color: 'bg-teal-600',
  },
  {
    name: 'Ahshan Khan',
    initials: 'AK',
    color: 'bg-blue-600',
  },
  {
    name: 'Aarij Farhan',
    initials: 'AF',
    color: 'bg-purple-600',
  },
  {
    name: 'Rayyan Sohail',
    initials: 'RS',
    color: 'bg-orange-600',
  },
  {
    name: 'Moazzam Ali',
    initials: 'MA',
    color: 'bg-green-600',
  },
];

export default function AboutPage() {
  const { t } = useTranslation();
  return (
    <div className="pt-16">
      <section className="bg-gradient-to-b from-teal-50/50 to-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-100 text-teal-700 text-sm font-medium mb-6">
            <HeartPulse className="w-4 h-4" /> {t('publicPages.about.eyebrow')}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-6">
            {t('publicPages.about.mission')}
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            {t('publicPages.about.missionDescription')}
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-3 gap-8 text-center">
            {[
              { label: t('publicPages.about.problem'), text: t('publicPages.about.problemDescription') },
              { label: t('publicPages.about.solution'), text: t('publicPages.about.solutionDescription') },
              { label: t('publicPages.about.impact'), text: t('publicPages.about.impactDescription') },
            ].map((item, i) => (
              <div key={i}>
                <div className="text-teal-600 font-bold text-sm uppercase tracking-wider mb-2">{item.label}</div>
                <p className="text-gray-600 text-sm leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('publicPages.about.team')}</h2>
            <p className="text-gray-600">{t('publicPages.about.teamDescription')}</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {team.map((member, i) => (
              <div key={i} className="card text-center hover:-translate-y-1 transition-transform">
                <div className={`w-20 h-20 ${member.color} rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4`}>
                  {member.initials}
                </div>
                <h3 className="font-bold text-gray-900 text-lg">{member.name}</h3>
                <p className="text-teal-600 text-sm font-medium mb-3">{t(`coverage.about.team.${i}.role`)}</p>
                <p className="text-gray-600 text-sm leading-relaxed">{t(`coverage.about.team.${i}.bio`)}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center text-sm text-gray-500">
            <p>{t('coverage.about.builtWith')}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
