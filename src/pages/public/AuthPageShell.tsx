import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse } from 'lucide-react';
import { motion } from 'framer-motion';
import LanguageSwitcher from '../../components/LanguageSwitcher';

/** Centered layout in the LoginPage style, shared by the password pages. */
export default function AuthPageShell({ title, description, children }: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-teal-50/70 p-6">
      <div className="absolute right-4 top-4 z-10">
        <LanguageSwitcher />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md rounded-3xl border border-white/80 bg-white/90 p-7 sm:p-9 shadow-[0_24px_70px_-35px_rgba(15,23,42,0.28)] backdrop-blur-sm"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <HeartPulse className="w-8 h-8 text-teal-600" />
            <span className="text-xl font-bold">Health<span className="text-teal-600">Sphere</span></span>
          </Link>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
        <p className="text-sm text-gray-500 mb-6">{description}</p>
        {children}
      </motion.div>
    </div>
  );
}
