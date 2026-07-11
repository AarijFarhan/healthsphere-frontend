import { Link } from 'react-router-dom';
import {
  HeartPulse, Brain, Shield, Cloud, Database, Scan, Activity,
  ArrowRight, CheckCircle, Star, TrendingDown, Zap, ChevronRight,
  BarChart3, Clock, Users, Server
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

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
  const problems = [
    { icon: Database, title: 'Fragmented Records', desc: 'Patient data scattered across hospitals, labs, and clinics — no single source of truth.' },
    { icon: TrendingDown, title: 'Redundant Testing', desc: 'Lack of shared records leads to duplicate tests, wasting time and healthcare resources.' },
    { icon: Clock, title: 'Delayed Decisions', desc: 'Critical medical history takes hours or days to compile, delaying treatment decisions.' },
    { icon: Users, title: 'Limited Engagement', desc: 'Patients lack visibility into their own health data, reducing care plan adherence.' },
  ];

  const features = [
    { icon: Database, title: 'Multi-Source Integration', desc: 'Seamlessly connect data from hospitals, labs, clinics, and wearable devices into one unified profile.' },
    { icon: Brain, title: 'AI-Powered Analytics', desc: 'Machine learning models surface trends, flag anomalies, and generate plain-language health insights.' },
    { icon: Scan, title: 'OCR Legacy Digitization', desc: 'Upload old prescriptions, reports, and scans — our OCR engine digitizes them into structured data.' },
    { icon: Cloud, title: 'Secure Cloud Storage', desc: 'HIPAA-compliant, encrypted storage with role-based access controls and audit logging.' },
    { icon: Activity, title: 'Trend Monitoring', desc: 'Visualize lab results over time with interactive charts — spot trends before they become problems.' },
    { icon: Shield, title: 'Privacy-First Design', desc: 'Granular data-sharing consents per facility, giving patients full control of their medical data.' },
  ];

  const steps = [
    { icon: Database, title: 'Data Ingestion', desc: 'Connectors pull structured, unstructured, and imaging data from connected facilities via HL7/FHIR APIs.' },
    { icon: Zap, title: 'Processing', desc: 'Data is normalized, deduplicated, and enriched with metadata — OCR extracts text from legacy scans.' },
    { icon: Brain, title: 'AI Analysis', desc: 'Models analyze trends, flag anomalies, and generate natural-language insights for patients and clinicians.' },
    { icon: BarChart3, title: 'Visualization', desc: 'Unified timeline, trend charts, and dashboards deliver actionable intelligence at a glance.' },
  ];

  const stats = [
    { end: 40, suffix: '%', label: 'Faster Diagnostics' },
    { end: 3, suffix: '+', label: 'Sources Unified' },
    { end: 99, suffix: '.9%', label: 'Platform Uptime' },
    { end: 10, suffix: 'K+', label: 'Records Digitized' },
  ];

  const [pricingAnnual, setPricingAnnual] = useState(false);

  const plans = [
    { name: 'Clinic', priceM: 199, priceA: 179, features: ['Up to 5 clinicians', '1,000 patient records', 'Basic AI insights', 'Email support', 'Standard security'] },
    { name: 'Hospital', priceM: 499, priceA: 449, features: ['Unlimited clinicians', '50,000 patient records', 'Advanced AI analytics', 'Priority support', 'OCR digitization', 'Custom integrations'], popular: true },
    { name: 'Enterprise', priceM: 999, priceA: 899, features: ['Everything in Hospital', 'Unlimited records', 'Dedicated account manager', 'On-premise deployment option', 'Custom AI model training', 'SLA guarantee', '24/7 phone support'] },
  ];

  return (
    <div className="pt-16">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in-up">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-100 text-teal-700 text-sm font-medium mb-6">
                <HeartPulse className="w-4 h-4" /> Unified Health Intelligence Platform
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
                Your Health Data,{' '}
                <span className="text-teal-600">Finally Unified</span>
              </h1>
              <p className="text-lg text-gray-600 mb-8 max-w-xl leading-relaxed">
                HealthSphere centralizes fragmented patient records from hospitals, labs, and clinics into one continuous, intelligent medical narrative — powered by AI.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/login" className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4">
                  Get Started <ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/contact" className="btn-secondary inline-flex items-center gap-2 text-lg px-8 py-4">
                  Book a Demo
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-6 text-sm text-gray-500">
                <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4 text-teal-600" /> No credit card required</span>
                <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4 text-teal-600" /> Free demo account</span>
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
                      <div className="text-xs text-gray-500">Patient: Ahmed Khan</div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="bg-teal-50 rounded-xl p-3 flex items-center gap-3">
                      <Activity className="w-5 h-5 text-teal-600" />
                      <div><div className="text-sm font-medium">BP Trend</div><div className="text-xs text-green-600">↓ 12% over 6 months</div></div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-3">
                      <Brain className="w-5 h-5 text-purple-600" />
                      <div><div className="text-sm font-medium">AI Insight</div><div className="text-xs text-gray-600">Cholesterol improving</div></div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-3">
                      <Scan className="w-5 h-5 text-blue-600" />
                      <div><div className="text-sm font-medium">OCR Complete</div><div className="text-xs text-gray-600">3 legacy docs digitized</div></div>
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
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">The Problem with Fragmented Health Data</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Today's healthcare data lives in silos — different systems, formats, and facilities that don't talk to each other.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {problems.map((p, i) => (
              <div key={i} className="card text-center hover:-translate-y-1 transition-transform">
                <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <p.icon className="w-6 h-6 text-red-500" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{p.title}</h3>
                <p className="text-sm text-gray-600">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Solution Overview */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">One Platform, Complete Visibility</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              HealthSphere brings it all together — structured data, scans, lab results, and AI-powered insights in a single, secure dashboard.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Database, title: 'Integrate', desc: 'Connect all data sources' },
              { icon: Brain, title: 'Analyze', desc: 'AI surfaces insights' },
              { icon: Scan, title: 'Digitize', desc: 'OCR for legacy records' },
              { icon: Cloud, title: 'Secure', desc: 'Enterprise-grade security' },
            ].map((s, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 text-center hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <s.icon className="w-6 h-6 text-teal-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{s.title}</h3>
                <p className="text-sm text-gray-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">How HealthSphere Works</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">Four stages from raw data to actionable intelligence.</p>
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
                  <h3 className="font-semibold text-gray-900 mb-2">{s.title}</h3>
                  <p className="text-sm text-gray-600">{s.desc}</p>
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
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Everything You Need</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">A comprehensive suite of tools designed for modern healthcare delivery.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="card hover:-translate-y-1 transition-transform">
                <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-teal-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-600">{f.desc}</p>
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
                <div className="text-teal-100 text-sm font-medium">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Trusted by Healthcare Providers</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { name: 'Karachi General Hospital', role: '500+ bed tertiary care', quote: 'HealthSphere reduced our diagnostic turnaround time by 40%. Our clinicians now have instant access to complete patient histories.' },
              { name: 'Lahore Medical Center', role: 'Multi-specialty hospital', quote: 'The OCR digitization feature alone saved us months of manual data entry. Legacy records are now searchable in seconds.' },
              { name: 'Aga Khan Diagnostic Lab', role: 'Reference laboratory', quote: 'Integrating lab results directly into the unified timeline has transformed how our referring physicians view patient data.' },
            ].map((t, i) => (
              <div key={i} className="card">
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}
                </div>
                <p className="text-gray-700 mb-4 italic text-sm leading-relaxed">"{t.quote}"</p>
                <div>
                  <div className="font-semibold text-gray-900 text-sm">{t.name}</div>
                  <div className="text-xs text-gray-500">{t.role}</div>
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
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Simple, Transparent Pricing</h2>
            <div className="inline-flex items-center bg-white rounded-xl p-1 border border-gray-200">
              <button
                onClick={() => setPricingAnnual(false)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${!pricingAnnual ? 'bg-teal-600 text-white' : 'text-gray-600'}`}
              >Monthly</button>
              <button
                onClick={() => setPricingAnnual(true)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${pricingAnnual ? 'bg-teal-600 text-white' : 'text-gray-600'}`}
              >Annual <span className="text-xs opacity-75">(Save 10%)</span></button>
            </div>
          </div>
          <div className="grid lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((p, i) => (
              <div key={i} className={`card relative ${p.popular ? 'ring-2 ring-teal-600 shadow-lg scale-[1.02]' : ''}`}>
                {p.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-teal-600 text-white text-xs font-semibold px-4 py-1 rounded-full">Most Popular</span>
                )}
                <h3 className="text-xl font-bold text-gray-900 mb-2">{p.name}</h3>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-gray-900">${pricingAnnual ? p.priceA : p.priceM}</span>
                  <span className="text-gray-500">/month</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {p.features.map((f, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
                <Link to="/login" className={`block text-center py-3 rounded-xl font-semibold transition-all ${p.popular ? 'btn-primary w-full' : 'btn-secondary w-full'}`}>
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Ready to Unify Your Health Data?</h2>
          <p className="text-lg text-gray-600 mb-8 max-w-xl mx-auto">
            Join the healthcare providers already using HealthSphere to deliver faster, smarter patient care.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/login" className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4">
              Start Free Demo <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/contact" className="btn-secondary inline-flex items-center gap-2 text-lg px-8 py-4">
              Talk to Sales
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
