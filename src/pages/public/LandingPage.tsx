import { Link } from 'react-router-dom';
import {
  HeartPulse, Brain, Shield, Cloud, Database, Scan, Activity,
  ArrowRight, CheckCircle, Star, TrendingDown, Zap, ChevronRight,
  BarChart3, Clock, Users, Server
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

function CountUp({ end, suffix = '', prefix = '', duration = 2 }: { end: number; suffix?: string; prefix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const counted = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !counted.current) {
          counted.current = true;
          let start = 0;
          const increment = end / (duration * 60);
          const timer = setInterval(() => {
            start += increment;
            if (start >= end) {
              setCount(end);
              clearInterval(timer);
            } else {
              setCount(Math.floor(start));
            }
          }, 16);
        }
      },
      { threshold: 0.5 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration]);

  return (
    <span ref={ref} className="animate-count-up">
      {prefix}{count}{suffix}
    </span>
  );
}

export default function LandingPage() {
  const { t } = useTranslation();
  const problems = [
    { icon: Database },
    { icon: TrendingDown },
    { icon: Clock },
    { icon: Users },
  ];

  const features = [
    { icon: Database },
    { icon: Brain },
    { icon: Scan },
    { icon: Cloud },
    { icon: Activity },
    { icon: Shield },
  ];

  const steps = [
    { icon: Database },
    { icon: Zap },
    { icon: Brain },
    { icon: BarChart3 },
  ];

  const stats = [
    { end: 40, suffix: '%' },
    { end: 3, suffix: '+' },
    { end: 99, suffix: '.9%' },
    { end: 10, suffix: 'K+' },
  ];

  const [pricingAnnual, setPricingAnnual] = useState(false);

  const plans = [
    { priceM: 199, priceA: 179 },
    { priceM: 499, priceA: 449, popular: true },
    { priceM: 999, priceA: 899 },
  ];

  return (
    <div className="pt-16">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in-up">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-100 text-teal-700 text-sm font-medium mb-6">
                <HeartPulse className="w-4 h-4" /> {t('landing.eyebrow')}
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
                {t('landing.titleStart')}{' '}
                <span className="text-teal-600">{t('landing.titleEmphasis')}</span>
              </h1>
              <p className="text-lg text-gray-600 mb-8 max-w-xl leading-relaxed">
                {t('landing.description')}
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/login" className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4">
                  {t('landing.getStarted')} <ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/contact" className="btn-secondary inline-flex items-center gap-2 text-lg px-8 py-4">
                  {t('landing.bookDemo')}
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-6 text-sm text-gray-500">
                <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4 text-teal-600" /> {t('coverage.landing.noCard')}</span>
                <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4 text-teal-600" /> {t('coverage.landing.freeDemo')}</span>
              </div>
            </div>
            <div className="hidden lg:flex justify-center">
              <div className="relative">
                <div className="w-80 h-80 bg-teal-100 rounded-full absolute -top-10 -left-10 opacity-30 blur-3xl" />
                <div className="w-80 h-80 bg-teal-200 rounded-full absolute -bottom-10 -right-10 opacity-20 blur-3xl" />
                <div className="relative bg-white rounded-2xl shadow-xl border border-gray-100 p-8 w-96">
                  <div className="flex items-center gap-3 mb-6">
                    <HeartPulse className="w-8 h-8 text-teal-600" />
                    <div>
                      <div className="font-bold text-gray-900">HealthSphere</div>
                      <div className="text-xs text-gray-500">{t('coverage.landing.patient')}</div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="bg-teal-50 rounded-xl p-3 flex items-center gap-3">
                      <Activity className="w-5 h-5 text-teal-600" />
                      <div><div className="text-sm font-medium">{t('coverage.landing.bpTrend')}</div><div className="text-xs text-green-600">{t('coverage.landing.bpChange')}</div></div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-3">
                      <Brain className="w-5 h-5 text-purple-600" />
                      <div><div className="text-sm font-medium">{t('coverage.landing.aiInsight')}</div><div className="text-xs text-gray-600">{t('coverage.landing.cholesterol')}</div></div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-3">
                      <Scan className="w-5 h-5 text-blue-600" />
                      <div><div className="text-sm font-medium">{t('coverage.landing.ocrComplete')}</div><div className="text-xs text-gray-600">{t('coverage.landing.docsDigitized')}</div></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Statement */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">{t('coverage.landing.problemTitle')}</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {t('coverage.landing.problemDescription')}
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {problems.map((p, i) => (
              <div key={i} className="card text-center hover:-translate-y-1 transition-transform">
                <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <p.icon className="w-6 h-6 text-red-500" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{t(`coverage.landing.problems.${i}.title`)}</h3>
                <p className="text-sm text-gray-600">{t(`coverage.landing.problems.${i}.description`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Solution Overview */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">{t('coverage.landing.solutionTitle')}</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {t('coverage.landing.solutionDescription')}
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Database },
              { icon: Brain },
              { icon: Scan },
              { icon: Cloud },
            ].map((s, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 text-center hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <s.icon className="w-6 h-6 text-teal-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{t(`coverage.landing.solutionSteps.${i}.title`)}</h3>
                <p className="text-sm text-gray-600">{t(`coverage.landing.solutionSteps.${i}.description`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">{t('coverage.landing.howTitle')}</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">{t('coverage.landing.howDescription')}</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={i} className="relative">
                <div className="card text-center relative z-10">
                  <div className="w-14 h-14 bg-teal-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                    {i + 1}
                  </div>
                  <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <s.icon className="w-5 h-5 text-teal-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{t(`coverage.landing.pipelineSteps.${i}.title`)}</h3>
                  <p className="text-sm text-gray-600">{t(`coverage.landing.pipelineSteps.${i}.description`)}</p>
                </div>
                {i < 3 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 z-0">
                    <ChevronRight className="w-8 h-8 text-teal-300" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">{t('coverage.landing.featuresTitle')}</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">{t('coverage.landing.featuresDescription')}</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="card hover:-translate-y-1 transition-transform">
                <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-teal-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{t(`coverage.landing.features.${i}.title`)}</h3>
                <p className="text-sm text-gray-600">{t(`coverage.landing.features.${i}.description`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-teal-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <div key={i} className="text-center">
                <div className="text-4xl sm:text-5xl font-extrabold text-white mb-2">
                  <CountUp end={s.end} suffix={s.suffix} />
                </div>
                <div className="text-teal-100 text-sm font-medium">{t(`coverage.landing.stats.${i}`)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">{t('coverage.landing.trustedTitle')}</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { name: 'Karachi General Hospital' },
              { name: 'Lahore Medical Center' },
              { name: 'Aga Khan Diagnostic Lab' },
            ].map((testimonial, i) => (
              <div key={i} className="card">
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}
                </div>
                <p className="text-gray-700 mb-4 italic text-sm leading-relaxed">"{t(`coverage.landing.testimonials.${i}.quote`)}"</p>
                <div>
                  <div className="font-semibold text-gray-900 text-sm">{testimonial.name}</div>
                  <div className="text-xs text-gray-500">{t(`coverage.landing.testimonials.${i}.role`)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 bg-gray-50" id="pricing">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">{t('coverage.landing.pricingTitle')}</h2>
            <div className="inline-flex items-center bg-white rounded-xl p-1 border border-gray-200">
              <button
                onClick={() => setPricingAnnual(false)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${!pricingAnnual ? 'bg-teal-600 text-white' : 'text-gray-600'}`}
              >{t('coverage.landing.monthly')}</button>
              <button
                onClick={() => setPricingAnnual(true)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${pricingAnnual ? 'bg-teal-600 text-white' : 'text-gray-600'}`}
              >{t('coverage.landing.annual')} <span className="text-xs opacity-75">{t('coverage.landing.save10')}</span></button>
            </div>
          </div>
          <div className="grid lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((p, i) => (
              <div key={i} className={`card relative ${p.popular ? 'ring-2 ring-teal-600 shadow-lg scale-[1.02]' : ''}`}>
                {p.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-teal-600 text-white text-xs font-semibold px-4 py-1 rounded-full">{t('coverage.landing.mostPopular')}</span>
                )}
                <h3 className="text-xl font-bold text-gray-900 mb-2">{t(`coverage.landing.plans.${i}.name`)}</h3>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-gray-900">${pricingAnnual ? p.priceA : p.priceM}</span>
                  <span className="text-gray-500">{t('coverage.landing.perMonth')}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {Array.from({ length: i === 0 ? 5 : i === 1 ? 6 : 7 }, (_, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" /> {t(`coverage.landing.plans.${i}.features.${j}`)}
                    </li>
                  ))}
                </ul>
                <Link to="/login" className={`block text-center py-3 rounded-xl font-semibold transition-all ${p.popular ? 'btn-primary w-full' : 'btn-secondary w-full'}`}>
                  {t('coverage.landing.getStarted')}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">{t('coverage.landing.ctaTitle')}</h2>
          <p className="text-lg text-gray-600 mb-8 max-w-xl mx-auto">
            {t('coverage.landing.ctaDescription')}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/login" className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4">
              {t('coverage.landing.startDemo')} <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/contact" className="btn-secondary inline-flex items-center gap-2 text-lg px-8 py-4">
              {t('coverage.landing.sales')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
