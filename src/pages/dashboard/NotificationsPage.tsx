import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { Bell, CheckCircle, Info, AlertTriangle, XCircle, Clock, Inbox } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Notification {
  id: string;
  title: string;
  body: string;
  type: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([
    { id: '1', title: '🔬 New Lab Results Available', body: 'Your November comprehensive panel results are ready. HbA1c: 6.5%, Cholesterol: 178. View your trends.', type: 'info', isRead: false, link: '/dashboard/patient/labs', createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: '2', title: '📅 Appointment Reminder', body: 'Cardiology follow-up with Dr. Sarah Williams on Jan 15 at 10:00 AM. Bring your blood pressure log.', type: 'alert', isRead: false, link: '/dashboard/patient/appointments', createdAt: new Date(Date.now() - 7200000).toISOString() },
    { id: '3', title: '🧠 New AI Insight Generated', body: 'HealthSphere AI has detected a positive trend: your cholesterol has decreased 19% over 12 months.', type: 'success', isRead: true, link: '/dashboard/patient/insights', createdAt: new Date(Date.now() - 86400000).toISOString() },
    { id: '4', title: '📄 OCR Processing Complete', body: 'Your stress test report (Oct 2024) has been digitized. All extracted data added to your timeline.', type: 'success', isRead: true, link: '/dashboard/patient/documents', createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: '5', title: '⚠️ Medication Refill Due', body: 'Lisinopril 10mg — refill due in 5 days. Contact Medicare Pharmacy or request a prescription renewal.', type: 'warning', isRead: false, link: '/dashboard/patient/medications', createdAt: new Date(Date.now() - 86400000 * 3).toISOString() },
    { id: '6', title: '🏥 Data Sharing Updated', body: 'Ziauddin Hospital now has access to your shared records. Manage permissions in Settings.', type: 'info', isRead: true, link: '/dashboard/patient/settings', createdAt: new Date(Date.now() - 86400000 * 4).toISOString() },
    { id: '7', title: '🩺 Preventive Care Reminder', body: 'Based on your profile, consider scheduling an annual diabetic eye exam (retinopathy screening).', type: 'alert', isRead: true, link: '/dashboard/patient/appointments', createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
  ]);
  const role: 'patient' | 'clinician' | 'admin' = user?.role || 'patient';

  const typeIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'alert': return <Bell className="w-5 h-5 text-red-500" />;
      default: return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  const typeBg = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-50';
      case 'warning': return 'bg-yellow-50';
      case 'alert': return 'bg-red-50';
      default: return 'bg-blue-50';
    }
  };

  const markRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, isRead: true } : n));
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <DashboardLayout role={role}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Bell className="w-6 h-6 text-teal-600" /> Notifications
            </h1>
            <p className="text-sm text-gray-500 mt-1">{unreadCount} unread notifications</p>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="btn-secondary text-sm">
              Mark All as Read
            </button>
          )}
        </div>

        <div className="space-y-2">
          <AnimatePresence>
            {notifications.map((notif) => (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`card cursor-pointer transition-all ${!notif.isRead ? 'ring-1 ring-teal-200 bg-teal-50/30' : ''}`}
                onClick={() => markRead(notif.id)}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${typeBg(notif.type)}`}>
                    {typeIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-gray-900">{notif.title}</h3>
                      {!notif.isRead && <span className="w-2 h-2 bg-teal-500 rounded-full animate-pulse" />}
                    </div>
                    <p className="text-sm text-gray-600 mt-0.5">{notif.body}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-400">
                        {new Date(notif.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        {' '}at{' '}
                        {new Date(notif.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {notifications.length === 0 && (
          <div className="text-center py-16 card">
            <Inbox className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No notifications yet.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
