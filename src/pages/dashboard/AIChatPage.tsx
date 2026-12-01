import { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardPageHero from '../../components/DashboardPageHero';
import SelectField from '../../components/form/SelectField';
import FormattedAiText from '../../components/FormattedAiText';
import { useAuth } from '../../contexts/AuthContext';
import { Send, Brain, Sparkles, User, Bot, RefreshCw, HeartPulse, Pill, Stethoscope, FileText, Loader2, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { aiApi } from '../../api/endpoints';
import { useTranslation } from 'react-i18next';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface Session {
  id: string;
  title: string;
  updatedAt?: string;
}

const suggestedPrompts = [
  { icon: HeartPulse, textKey: 'coverage.chat.prompts.0' },
  { icon: Pill, textKey: 'coverage.chat.prompts.1' },
  { icon: Stethoscope, textKey: 'coverage.chat.prompts.2' },
  { icon: FileText, textKey: 'coverage.chat.prompts.3' },
  { icon: Brain, textKey: 'coverage.chat.prompts.4' },
  { icon: Sparkles, textKey: 'coverage.chat.prompts.5' },
];

export default function AIChatPage() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [error, setError] = useState(false);
  const [unavailableMessage, setUnavailableMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const role: 'patient' | 'clinician' | 'admin' = user?.role || 'patient';
  const displayName = user?.patient?.fullName || user?.clinician?.fullName || user?.email?.split('@')[0] || t('coverage.chat.defaultName');

  const welcomeMessage = (): Message => ({
    id: 'welcome',
    role: 'assistant',
    content: t('coverage.chat.welcome', { name: displayName }),
    timestamp: new Date(),
  });

  const fetchSessions = async (): Promise<Session[]> => {
    const res = await aiApi.sessions();
    return res.data?.data || res.data?.items || [];
  };

  const fetchMessages = async (id: string): Promise<Message[]> => {
    const res = await aiApi.messages(id);
    const items = res.data?.data || res.data?.items || [];
    return items.map((m: any) => ({
      id: m.id,
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.content,
      timestamp: new Date(m.createdAt),
    }));
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      setLoadingSessions(true);
      setError(false);
      try {
        const items = await fetchSessions();
        if (!active) return;
        setSessions(items);
        if (items.length > 0) {
          setSessionId(items[0].id);
          setMessages(await fetchMessages(items[0].id));
        } else {
          setMessages([welcomeMessage()]);
        }
      } catch (err) {
        console.error('Failed to load chat sessions:', err);
        if (active) {
          setError(true);
          setMessages([welcomeMessage()]);
        }
      } finally {
        if (active) setLoadingSessions(false);
      }
    };
    init();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setMessages((prev) => prev.length === 1 && prev[0].id === 'welcome' ? [welcomeMessage()] : prev);
  }, [i18n.language, displayName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const selectSession = async (id: string) => {
    setUnavailableMessage('');
    if (!id) {
      setSessionId(null);
      setMessages([welcomeMessage()]);
      setError(false);
      return;
    }
    setSessionId(id);
    setLoadingSessions(true);
    setError(false);
    try {
      setMessages(await fetchMessages(id));
    } catch (err) {
      console.error('Failed to load chat messages:', err);
      setError(true);
    } finally {
      setLoadingSessions(false);
    }
  };

  const sendMessage = async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || loading || loadingSessions) return;

    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content: msg, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setError(false);
    setUnavailableMessage('');
    try {
      const res = await aiApi.chat({ message: msg, sessionId: sessionId || undefined });
      const data = res.data || {};
      if (data.sessionId) {
        const wasNewSession = !sessionId;
        setSessionId(data.sessionId);
        if (wasNewSession) {
          try {
            setSessions(await fetchSessions());
          } catch (err) {
            console.error('Failed to refresh chat sessions:', err);
          }
        }
      }
      setMessages((prev) => [...prev, {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: typeof data.reply === 'string' ? data.reply : '',
        timestamp: new Date(),
      }]);
    } catch (err) {
      console.error('Failed to send message:', err);
      const response = (err as { response?: { status?: number; data?: { message?: unknown } } }).response;
      if (response?.status === 503 && typeof response.data?.message === 'string') {
        setUnavailableMessage(response.data.message);
      }
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([welcomeMessage()]);
    setSessionId(null);
    setInput('');
    setError(false);
    setUnavailableMessage('');
  };

  return (
    <DashboardLayout role={role}>
      <div className="h-[calc(100vh-8rem)] flex flex-col">
        <div className="mb-4">
          <DashboardPageHero
            title={t('pages.chat.title')}
            subtitle={t('pages.chat.description')}
            actions={<>
            <SelectField
              ariaLabel={t('pages.chat.selectSession')}
              value={sessionId || ''}
              onChange={(id) => void selectSession(id)}
              disabled={loadingSessions || loading}
              containerClassName="w-full sm:w-[280px]"
              className="!py-2 !pl-3 !pr-3 text-sm"
              options={[
                { value: '', label: t('pages.chat.clear') },
                ...sessions.map((session) => ({ value: session.id, label: session.title })),
              ]}
            />
            <button onClick={clearChat} className="btn-ghost text-sm flex items-center gap-1">
              <RefreshCw className="w-4 h-4" /> {t('pages.chat.clear')}
            </button>
            </>}
          />
        </div>

        {error && (
          <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-xs text-red-800">
            <AlertTriangle className="mt-0.5 w-4 h-4 shrink-0" />
            <div>
              <div className="font-semibold">{t('errors.sectionTitle')}</div>
              {unavailableMessage ? (
                // Can carry the emergency note, so it is shown larger and formatted
                <div className="mt-0.5 text-sm leading-relaxed"><FormattedAiText text={unavailableMessage} /></div>
              ) : (
                <p className="mt-0.5">{t('errors.description')}</p>
              )}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-teal-600 text-white rounded-br-md'
                      : 'bg-white border border-gray-200 rounded-bl-md shadow-sm'
                  }`}
                >
                  <div className={`text-sm leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'text-white' : 'text-gray-800'}`}>
                    {msg.role === 'assistant' ? <FormattedAiText text={msg.content} /> : msg.content}
                  </div>
                  <div className={`text-[10px] mt-1 ${msg.role === 'user' ? 'text-teal-200' : 'text-gray-400'}`}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center shrink-0 mt-1">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-purple-500 animate-spin" />
                  <span className="text-sm text-gray-500">{t('coverage.chat.thinking')}</span>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {messages.length <= 1 && (
          <div className="mb-4">
            <p className="text-xs text-gray-500 mb-2">{t('coverage.chat.suggested')}</p>
            <div className="flex flex-wrap gap-2">
              {suggestedPrompts.map((p, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => sendMessage(t(p.textKey))}
                  className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 hover:border-teal-300 hover:bg-teal-50 transition-all"
                >
                  <p.icon className="w-4 h-4 text-teal-600" />
                  {t(p.textKey)}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder={t('coverage.chat.placeholder')}
            className="input-field !pr-12 !py-3.5 !rounded-2xl !border-gray-300 focus:!border-teal-500"
            disabled={loading || loadingSessions}
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || loadingSessions || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-teal-600 text-white rounded-xl hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
        <p className="text-xs leading-relaxed text-gray-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-center mt-2">
          {t('coverage.chat.disclaimer')}
        </p>
      </div>
    </DashboardLayout>
  );
}
