import { HeartPulse, Mail, MapPin, Linkedin } from 'lucide-react';

const team = [
  {
    name: 'Raza Jaun',
    role: 'Project Lead & Full-Stack Architect',
    bio: 'Oversees the entire HealthSphere platform architecture, ensuring seamless integration of frontend, backend, and AI components into a cohesive product.',
    initials: 'RJ',
    color: 'bg-teal-600',
  },
  {
    name: 'Ahshan Khan',
    role: 'AI/ML Engineer & Data Scientist',
    bio: 'Designs and implements the machine learning pipelines for trend analysis, anomaly detection, and natural-language insight generation from medical data.',
    initials: 'AK',
    color: 'bg-blue-600',
  },
  {
    name: 'Aarij Farhan',
    role: 'Backend Engineer & API Designer',
    bio: 'Architects the NestJS REST API, database schema, and secure data ingestion pipelines that power the HealthSphere ecosystem.',
    initials: 'AF',
    color: 'bg-purple-600',
  },
  {
    name: 'Rayyan Sohail',
    role: 'Frontend Developer & UX Designer',
    bio: 'Crafts the responsive React interface, interactive dashboards, and data visualizations that make complex medical data intuitive and accessible.',
    initials: 'RS',
    color: 'bg-orange-600',
  },
  {
    name: 'Moazzam Ali',
    role: 'DevOps & Security Engineer',
    bio: 'Manages cloud infrastructure, CI/CD pipelines, HIPAA compliance, and ensures 99.9% platform uptime with enterprise-grade security.',
    initials: 'MA',
    color: 'bg-green-600',
  },
];

export default function AboutPage() {
  return (
    <div className="pt-16">
      <section className="bg-gradient-to-b from-teal-50/50 to-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-100 text-teal-700 text-sm font-medium mb-6">
            <HeartPulse className="w-4 h-4" /> About HealthSphere
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-6">
            Our Mission
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            To transform fragmented healthcare data into a unified, intelligent narrative — empowering patients with clarity and clinicians with context, everywhere.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-3 gap-8 text-center">
            {[
              { label: 'Problem', text: 'Medical records are scattered across incompatible systems, leaving clinicians without the full picture and patients disconnected from their own health data.' },
              { label: 'Solution', text: 'HealthSphere unifies data from all sources into one platform, applies AI to surface insights, and gives patients tools to engage with their own care.' },
              { label: 'Impact', text: 'Faster diagnoses, fewer redundant tests, better-informed patients, and more efficient healthcare delivery — all powered by data intelligence.' },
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
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Meet the Team</h2>
            <p className="text-gray-600">The engineers and researchers behind HealthSphere.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {team.map((member, i) => (
              <div key={i} className="card text-center hover:-translate-y-1 transition-transform">
                <div className={`w-20 h-20 ${member.color} rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4`}>
                  {member.initials}
                </div>
                <h3 className="font-bold text-gray-900 text-lg">{member.name}</h3>
                <p className="text-teal-600 text-sm font-medium mb-3">{member.role}</p>
                <p className="text-gray-600 text-sm leading-relaxed">{member.bio}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center text-sm text-gray-500">
            <p>Built with React, NestJS, PostgreSQL, Python AI/ML, and deployed on AWS/Azure</p>
          </div>
        </div>
      </section>
    </div>
  );
}
