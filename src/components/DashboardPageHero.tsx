import type { ReactNode } from 'react';

type DashboardPageHeroProps = {
  title: string;
  subtitle: string;
  actions?: ReactNode;
  className?: string;
};

export default function DashboardPageHero({ title, subtitle, actions, className = '' }: DashboardPageHeroProps) {
  return (
    <section
      className={`relative z-10 isolate min-w-0 rounded-2xl bg-gradient-to-br from-teal-700 via-teal-700 to-cyan-800 px-5 py-5 text-white shadow-lg shadow-teal-900/10 sm:px-7 sm:py-6 ${className}`}
      aria-label={title}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-2xl">
        <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/[0.07]" />
        <div className="absolute -bottom-24 right-1/3 h-56 w-56 rounded-full bg-cyan-300/[0.08]" />
      </div>
      <div className="relative z-10 max-w-3xl text-start">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-teal-50/90 sm:text-base">{subtitle}</p>
        {actions && <div className="dashboard-hero-actions mt-4 flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </section>
  );
}
