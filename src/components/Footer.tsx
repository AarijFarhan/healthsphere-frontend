import { Link } from 'react-router-dom';
import { HeartPulse, Mail, MapPin, Phone, ArrowRight } from 'lucide-react';

export default function Footer() {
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
              Unifying fragmented health data into one continuous, intelligent medical narrative — powered by AI.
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
            <h4 className="text-white font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/features" className="hover:text-teal-400 transition-colors">Features</Link></li>
              <li><Link to="/how-it-works" className="hover:text-teal-400 transition-colors">How It Works</Link></li>
              <li><Link to="/pricing" className="hover:text-teal-400 transition-colors">Pricing</Link></li>
              <li><span className="hover:text-teal-400 transition-colors cursor-pointer">Security</span></li>
              <li><span className="hover:text-teal-400 transition-colors cursor-pointer">API Docs</span></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-teal-400 transition-colors">About Us</Link></li>
              <li><Link to="/about" className="hover:text-teal-400 transition-colors">Team</Link></li>
              <li><span className="hover:text-teal-400 transition-colors cursor-pointer">Careers</span></li>
              <li><span className="hover:text-teal-400 transition-colors cursor-pointer">Blog</span></li>
              <li><Link to="/contact" className="hover:text-teal-400 transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-white font-semibold mb-4">Stay Updated</h4>
            <p className="text-sm text-gray-400 mb-3">
              Get the latest on healthtech and platform updates.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert('Subscribed successfully! (demo)');
              }}
              className="flex gap-2"
            >
              <input
                type="email"
                placeholder="your@email.com"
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
          <p>© 2024 HealthSphere. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="hover:text-teal-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-teal-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-teal-400 cursor-pointer">HIPAA Compliance</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
