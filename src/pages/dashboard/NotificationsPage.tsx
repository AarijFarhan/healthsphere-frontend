import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { notificationsApi } from '../../api/endpoints';
import { onNotification } from '../../lib/socket';
import { Bell, CheckCircle, Info, AlertTriangle, XCircle, Clock, Inbox } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import LoadingSkeleton from '../../components/LoadingSkeleton';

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
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const role: 'patient' | 'clinician' | 'admin' = user?.role || 'patient';

  const loadUnreadCount = async (items: Notification[]) => {
    try {
      const res = await notificationsApi.unreadCount();
      const value = typeof res.data === 'number' ? res.data : res.data?.count ?? res.data?.unreadCount;
      if (typeof value === 'number') {
        setUnreadCount(value);
        return;
      }
    } catch (err) {
      console.error('Failed to load unread notification count:', err);
    }
    setUnreadCount(items.filter((n) => !n.isRead).length);
  };

  const load = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await notificationsApi.list();
      const items: Notification[] = res.data?.data || res.data?.items || [];
      setNotifications(items);
      setUnreadCount(items.filter((n) => !n.isRead).length);
      await loadUnreadCount(items);
    } catch (err) {
      console.error('Failed to load notifications:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => onNotification((incoming) => {
    setNotifications((items) => [incoming, ...items.filter((n) => n.id !== incoming.id)]);
    setUnreadCount((count) => count + 1);
  }), []);

  const markRead = async (id: string) => {
    const updated = notifications.map((n) => n.id === id ? { ...n, isRead: true } : n);
    try {
      await notificationsApi.markRead(id);
      setNotifications((items) => items.map((n) => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(updated.filter((n) => !n.isRead).length);
      await loadUnreadCount(updated);
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
      setError(true);
    }
  };

  const markAllRead = async () => {
    const updated = notifications.map((n) => ({ ...n, isRead: true }));
    try {
      await notificationsApi.markAllRead();
      setNotifications((items) => items.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      await loadUnreadCount(updated);
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
      setError(true);
    }
  };

  const safeLink = (link?: string) => {
    if (!link) return null;
    return /^\//.test(link) || /^https?:\/\//i.test(link) ? link : null;
  };

  const typeIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'alert': return <XCircle className="w-5 h-5 text-red-500" />;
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

  if (loading) {
    return (
      <DashboardLayout role={role}>
        <LoadingSkeleton variant="list" rows={5} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role={role}>
      <div className="max-w-3xl mx-auto space-y-6">
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-800">
            <AlertTriangle className="mt-0.5 w-4 h-4 shrink-0" />
            <div>
              <div className="font-semibold">{t('errors.sectionTitle')}</div>
              <p className="mt-1 text-xs">{t('errors.description')}</p>
              <button onClick={load} className="mt-2 text-xs font-semibold underline">{t('errors.tryAgain')}</button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Bell className="w-6 h-6 text-teal-600" /> {t('pages.notifications.title')}
            </h1>
            <p className="text-sm text-gray-500 mt-1">{t('pages.notifications.unread', { count: unreadCount })}</p>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="btn-secondary text-sm">
              {t('common.markAllRead')}
            </button>
          )}
        </div>

        <div className="space-y-2">
          <AnimatePresence>
            {notifications.map((notif) => {
              const link = safeLink(notif.link);
              return (
                <motion.div
                  key={notif.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`card cursor-pointer transition-all ${!notif.isRead ? 'ring-1 ring-teal-200 bg-teal-50/30' : ''}`}
                  onClick={() => { if (!notif.isRead) void markRead(notif.id); }}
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
                      {link && (
                        <a
                          href={link}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-1 block max-w-full truncate text-xs text-teal-600 hover:underline"
                        >
                          {link}
                        </a>
                      )}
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
              );
            })}
          </AnimatePresence>
        </div>

        {notifications.length === 0 && (
          <div className="text-center py-16 card">
            <Inbox className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">{t('common.noNotifications')}</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
