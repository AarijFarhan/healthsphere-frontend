import { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { Send, Brain, Sparkles, User, Bot, RefreshCw, HeartPulse, Pill, Stethoscope, FileText, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { patientsApi } from '../../api/endpoints';
import { useTranslation } from 'react-i18next';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const suggestedPrompts = [
  { icon: HeartPulse, textKey: 'coverage.chat.prompts.0', category: 'labs' },
  { icon: Pill, textKey: 'coverage.chat.prompts.1', category: 'medications' },
  { icon: Stethoscope, textKey: 'coverage.chat.prompts.2', category: 'symptoms' },
  { icon: FileText, textKey: 'coverage.chat.prompts.3', category: 'summary' },
  { icon: Brain, textKey: 'coverage.chat.prompts.4', category: 'default' },
  { icon: Sparkles, textKey: 'coverage.chat.prompts.5', category: 'summary' },
];

export default function AIChatPage() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const role: 'patient' | 'clinician' | 'admin' = user?.role || 'patient';
  const displayName = user?.patient?.fullName || user?.clinician?.fullName || user?.email?.split('@')[0] || t('coverage.chat.defaultName');

  useEffect(() => {
    // Welcome message
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: t('coverage.chat.welcome', { name: displayName }),
      timestamp: new Date(),
    }]);
  }, [user, displayName, i18n.language, t]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text?: string, answerCategory?: string) => {
    const msg = text || input.trim();
    if (!msg || loading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: msg, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    // Simulate AI response
    await new Promise((r) => setTimeout(r, 800 + Math.random() * 1500));

    const aiReply = generateSimulatedReply(msg, answerCategory);
    const aiMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: aiReply, timestamp: new Date() };
    setMessages((prev) => [...prev, aiMsg]);
    setLoading(false);
  };

  const generateSimulatedReply = (msg: string, answerCategory?: string): string => {
    const lower = msg.toLowerCase();
    const answer = (category: string) => t(`coverage.chat.answers.${category}`);

    if (answerCategory === 'labs' || lower.includes('lab') || lower.includes('result') || lower.includes('test') || /لیب|نتائج|ٹیسٹ/.test(msg)) {
      return answer('labs');
    }

    if (answerCategory === 'medications' || lower.includes('medication') || lower.includes('drug') || lower.includes('side effect') || /ادویات|دوا|مضر اثر/.test(msg)) {
      return answer('medications');
    }

    if (answerCategory === 'symptoms' || lower.includes('symptom') || lower.includes('headache') || lower.includes('pain') || /علامات|سر درد|درد/.test(msg)) {
      return answer('symptoms');
    }

    if (answerCategory === 'summary' || lower.includes('summar') || lower.includes('overview') || lower.includes('history') || /خلاصہ|تاریخ/.test(msg)) {
      return answer('summary');
    }

    if (lower.includes('diet') || lower.includes('food') || lower.includes('nutrition') || /غذا|کھانے|خوراک/.test(msg)) {
      return answer('diet');
    }

    return answer('default');
  };

  const clearChat = () => {
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: t('coverage.chat.cleared'),
      timestamp: new Date(),
    }]);
    setSessionId(null);
  };

  return (
    <DashboardLayout role={role}>
      <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Brain className="w-6 h-6 text-purple-600" />
              {t('pages.chat.title')}
            </h1>
            <p className="text-sm text-gray-500">{t('pages.chat.description')}</p>
          </div>
          <button onClick={clearChat} className="btn-ghost text-sm flex items-center gap-1">
            <RefreshCw className="w-4 h-4" /> {t('pages.chat.clear')}
          </button>
        </div>

        {/* Messages */}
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
                    {msg.content}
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

        {/* Suggested prompts */}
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
                  onClick={() => sendMessage(t(p.textKey), p.category)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 hover:border-teal-300 hover:bg-teal-50 transition-all"
                >
                  <p.icon className="w-4 h-4 text-teal-600" />
                  {t(p.textKey)}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder={t('coverage.chat.placeholder')}
            className="input-field !pr-12 !py-3.5 !rounded-2xl !border-gray-300 focus:!border-teal-500"
            disabled={loading}
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-teal-600 text-white rounded-xl hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
        <p className="text-[10px] text-gray-400 text-center mt-2">
          {t('coverage.chat.disclaimer')}
        </p>
      </div>
    </DashboardLayout>
  );
}
