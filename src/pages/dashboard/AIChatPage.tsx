import { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { Send, Brain, Sparkles, User, Bot, RefreshCw, HeartPulse, Pill, Stethoscope, FileText, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { patientsApi } from '../../api/endpoints';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const suggestedPrompts = [
  { icon: HeartPulse, text: 'Summarize my recent lab results' },
  { icon: Pill, text: 'What are common side effects of my medications?' },
  { icon: Stethoscope, text: 'I\'ve been having headaches lately' },
  { icon: FileText, text: 'Explain my chronic conditions in simple terms' },
  { icon: Brain, text: 'What preventive screenings should I consider?' },
  { icon: Sparkles, text: 'Generate my health summary' },
];

export default function AIChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const role: 'patient' | 'clinician' | 'admin' = user?.role || 'patient';
  const displayName = user?.patient?.fullName || user?.clinician?.fullName || user?.email?.split('@')[0] || 'there';

  useEffect(() => {
    // Welcome message
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: `👋 Hi ${displayName}! I'm your HealthSphere AI assistant. I can help you:\n\n• 📊 Analyze your lab results and track trends\n• 💊 Answer medication questions\n• 🩺 Discuss symptoms and suggest next steps\n• 📋 Summarize your medical history\n• 🔬 Explain medical terms in plain language\n\nWhat would you like to know?`,
      timestamp: new Date(),
    }]);
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text?: string) => {
    const msg = text || input.trim();
    if (!msg || loading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: msg, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    // Simulate AI response
    await new Promise((r) => setTimeout(r, 800 + Math.random() * 1500));

    const aiReply = generateSimulatedReply(msg, user);
    const aiMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: aiReply, timestamp: new Date() };
    setMessages((prev) => [...prev, aiMsg]);
    setLoading(false);
  };

  const generateSimulatedReply = (msg: string, user: any): string => {
    const lower = msg.toLowerCase();

    if (lower.includes('lab') || lower.includes('result') || lower.includes('test')) {
      return `📊 **Your Lab Results at a Glance**\n\nBased on your recent labs (Ahmed Khan):\n\n• **HbA1c**: 6.5% — Improved from 7.5% over 8 months ✅\n• **Total Cholesterol**: 178 mg/dL — Within healthy range (<200) ✅\n• **Fasting Glucose**: 120 mg/dL — Trending down, but still above target of 100 ⚠️\n• **Blood Pressure**: 130/85 mmHg — Improved from 145/90, nearing target ✅\n\n**Key Takeaway**: Your metabolic health is improving steadily. Continue your current regimen and follow up as scheduled.\n\nWould you like me to analyze any specific lab value in detail?`;
    }

    if (lower.includes('medication') || lower.includes('drug') || lower.includes('side effect')) {
      return `💊 **Medication Analysis**\n\nYour current medications:\n\n• **Lisinopril 10mg** (ACE inhibitor) — For hypertension. Common side effects: dry cough, dizziness. Take in the morning.\n\n• **Metformin 500mg** (Biguanide) — For diabetes. Take with meals to reduce GI upset. Rare but serious: lactic acidosis.\n\n• **Amlodipine 5mg** (Calcium channel blocker) — For hypertension. May cause ankle swelling.\n\n⚠️ **Important**: Always consult your doctor before making any medication changes. Would you like me to check for potential interactions?`;
    }

    if (lower.includes('symptom') || lower.includes('headache') || lower.includes('pain')) {
      return `🩺 **Symptom Assessment**\n\nI understand you're experiencing symptoms. While I can't provide a diagnosis, here's my analysis:\n\n• Based on your history of **hypertension**, headaches could be related to blood pressure fluctuations\n• You last recorded BP of 130/85 — within a good range\n• Other potential causes: stress, dehydration, eye strain\n\n**Recommended Actions**:\n1. Log your symptoms using our Symptom Tracker\n2. Check your BP if you have a home monitor\n3. If headaches persist >3 days or are severe → schedule an appointment\n\n⚠️ Seek emergency care if you experience: sudden severe headache, confusion, vision changes, or chest pain.`;
    }

    if (lower.includes('summar') || lower.includes('overview') || lower.includes('history')) {
      return `📋 **Health Summary — Ahmed Khan**\n\n**Profile**: Male, 40 years old, Blood Type B+\n\n**Chronic Conditions**:\n• Hypertension (since 2020)\n• Type 2 Diabetes (since 2021)\n\n**Key Trends (8-month view)**:\n• HbA1c: 7.5% → 6.5% (improving ✅)\n• Cholesterol: 210 → 178 (healthy range ✅)\n• BP: 145/90 → 130/85 (near target ✅)\n\n**Active Medications**: Lisinopril, Metformin, Amlodipine\n\n**Upcoming**: Cardiology follow-up scheduled\n\n**AI Risk Assessment**: Moderate CVD risk due to HTN + DM. Well-managed with current treatment plan.\n\nWould you like me to generate a detailed health report?`;
    }

    if (lower.includes('diet') || lower.includes('food') || lower.includes('nutrition')) {
      return `🥗 **Dietary Recommendations**\n\nBased on your conditions (Hypertension + Diabetes):\n\n• **Reduce sodium** — aim for <2,300mg/day. Avoid processed foods.\n• **Control carbs** — focus on complex carbs (whole grains, vegetables)\n• **Heart-healthy fats** — olive oil, avocados, nuts\n• **DASH Diet** is particularly beneficial for hypertension\n\n**Foods to emphasize**:\n✅ Leafy greens (kale, spinach)\n✅ Berries (antioxidants)\n✅ Fatty fish (omega-3)\n✅ Nuts and seeds\n\nWould you like a sample meal plan?`;
    }

    return `🤖 Thanks for your question! Here's what I can help with:\n\n• 📊 Analyzing your lab results and trends\n• 💊 Medication information and reminders\n• 🩺 Discussing symptoms (with appropriate disclaimers)\n• 📋 Generating health summaries and reports\n• 🥗 Lifestyle and dietary recommendations\n• 🔬 Explaining medical terminology\n\nCould you be more specific about what you'd like to know? I'm here to help!`;
  };

  const clearChat = () => {
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: `Chat cleared! How can I help you today?`,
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
              AI Health Assistant
            </h1>
            <p className="text-sm text-gray-500">Powered by advanced medical AI — ask anything about your health</p>
          </div>
          <button onClick={clearChat} className="btn-ghost text-sm flex items-center gap-1">
            <RefreshCw className="w-4 h-4" /> Clear Chat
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
                  <span className="text-sm text-gray-500">Thinking...</span>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested prompts */}
        {messages.length <= 1 && (
          <div className="mb-4">
            <p className="text-xs text-gray-500 mb-2">Suggested questions:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedPrompts.map((p, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => sendMessage(p.text)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 hover:border-teal-300 hover:bg-teal-50 transition-all"
                >
                  <p.icon className="w-4 h-4 text-teal-600" />
                  {p.text}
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
            placeholder="Ask about your health, medications, symptoms..."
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
          ⚠️ HealthSphere AI is an assistive tool — not a substitute for professional medical advice.
        </p>
      </div>
    </DashboardLayout>
  );
}
