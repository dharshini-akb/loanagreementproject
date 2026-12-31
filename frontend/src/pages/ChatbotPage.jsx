import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Sparkles,
  Bot,
  User,
  Plus,
  MessageSquareText,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import { PageTransition, EASE_SMOOTH } from '../components/MotionPrimitives';
import DemoBanner from '../components/DemoBanner';
import {
  DEMO_CHAT_HISTORY,
  DEMO_RECENT_CONVERSATIONS,
  SUGGESTED_CHAT_QUESTIONS,
} from '../services/demoData';

export default function ChatbotPage() {
  const [conversations, setConversations] = useState(DEMO_RECENT_CONVERSATIONS);
  const [activeConvId, setActiveConvId] = useState(DEMO_RECENT_CONVERSATIONS[0].id);
  const [messages, setMessages] = useState(DEMO_CHAT_HISTORY);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      timestamp: 'Just now (UI preview)',
      content: trimmed,
      citedClause: null,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    // Interactive preview reply — clearly states live document Q&A is not connected yet
    setTimeout(() => {
      const assistantMsg = {
        id: `bot-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: 'Preview Mode Reply',
        content: `Thanks for testing the chat interface! You asked: "${trimmed}". This assistant is currently in interactive preview mode without a live document Q&A backend. Full clause-grounded Q&A is planned for a future update.`,
        citedClause: 'Preview mode • No live Q&A source',
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsTyping(false);
    }, 850);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  const handleNewChat = () => {
    const newId = `conv-${Date.now()}`;
    const newConv = {
      id: newId,
      title: 'New Agreement Chat',
      subtitle: 'Preview conversation',
      active: true,
    };
    setConversations((prev) => [newConv, ...prev.map((c) => ({ ...c, active: false }))]);
    setActiveConvId(newId);
    setMessages([]);
  };

  const handleSelectConversation = (id) => {
    setActiveConvId(id);
    setConversations((prev) => prev.map((c) => ({ ...c, active: c.id === id })));
    if (id === DEMO_RECENT_CONVERSATIONS[0].id) {
      setMessages(DEMO_CHAT_HISTORY);
    } else {
      setMessages([]);
    }
  };

  const handleResetDemoChat = () => {
    setActiveConvId(DEMO_RECENT_CONVERSATIONS[0].id);
    setMessages(DEMO_CHAT_HISTORY);
  };

  return (
    <PageTransition className="space-y-5">
      <DemoBanner message="Interactive chatbot preview. Sending a message displays a sample response — live document Q&A is planned for a future update." />

      {/* Main Chat Shell */}
      <div className="surface-card grid min-h-[640px] overflow-hidden lg:grid-cols-12">
        {/* Chat History Sidebar */}
        <aside className="flex flex-col border-b border-slate-200/80 bg-slate-50/70 lg:col-span-4 lg:border-b-0 lg:border-r xl:col-span-3">
          <div className="border-b border-slate-200/80 p-4">
            <button
              type="button"
              onClick={handleNewChat}
              className="btn-primary w-full justify-center py-2.5 text-xs"
            >
              <Plus className="h-4 w-4" />
              New Chat Preview
            </button>
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
            <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Chat History (Demo)
            </p>
            {conversations.map((conv) => {
              const isActive = conv.id === activeConvId;
              return (
                <button
                  type="button"
                  key={conv.id}
                  onClick={() => handleSelectConversation(conv.id)}
                  className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all ${
                    isActive
                      ? 'bg-white text-navy-900 shadow-sm ring-1 ring-brand-200'
                      : 'text-slate-600 hover:bg-white/70 hover:text-navy-900'
                  }`}
                >
                  <MessageSquareText
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      isActive ? 'text-brand-600' : 'text-slate-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">{conv.title}</p>
                    <p className="truncate text-[11px] text-slate-400">{conv.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-200/80 p-3">
            <button
              type="button"
              onClick={handleResetDemoChat}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restore Example Chat
            </button>
          </div>
        </aside>

        {/* Active Conversation Panel */}
        <section className="flex flex-col bg-white lg:col-span-8 xl:col-span-9">
          {/* Chat Header */}
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-sm">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-navy-900">
                  Ask About Your Loan Agreement
                </h2>
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  Preview Mode • Sample responses only
                </p>
              </div>
            </div>
            <span className="hidden rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold text-brand-700 ring-1 ring-brand-200 sm:inline-flex">
              UI Demo
            </span>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6 sm:px-6">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-8 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-base font-bold text-navy-900">
                  Start a conversation preview
                </h3>
                <p className="mt-1.5 max-w-md text-sm text-slate-500">
                  Click one of the suggested questions below or type your own message to test the
                  chat experience.
                </p>
                <div className="mt-6 flex max-w-2xl flex-wrap justify-center gap-2">
                  {SUGGESTED_CHAT_QUESTIONS.slice(0, 4).map((q) => (
                    <button
                      type="button"
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-navy-800 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: EASE_SMOOTH }}
                      className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                    >
                      {/* Avatar */}
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isUser
                            ? 'bg-navy-900 text-white'
                            : 'bg-brand-100 text-brand-700 ring-1 ring-brand-200'
                        }`}
                      >
                        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                      </div>

                      {/* Bubble */}
                      <div className={`max-w-[82%] sm:max-w-[74%] ${isUser ? 'text-right' : ''}`}>
                        <div
                          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                            isUser
                              ? 'rounded-tr-sm bg-navy-900 text-white'
                              : 'rounded-tl-sm border border-slate-200/80 bg-slate-50 text-navy-900'
                          }`}
                        >
                          {msg.content}
                        </div>
                        <div
                          className={`mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400 ${
                            isUser ? 'justify-end' : ''
                          }`}
                        >
                          <span>{msg.timestamp}</span>
                          {msg.citedClause && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-brand-50 px-2 py-0.5 font-semibold text-brand-700">
                              <BookOpen className="h-3 w-3" />
                              {msg.citedClause}
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}

            {/* Typing indicator */}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-3"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 px-4 py-3.5">
                  {[0, 0.15, 0.3].map((delay) => (
                    <motion.span
                      key={delay}
                      animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                      transition={{ duration: 0.9, repeat: Infinity, delay }}
                      className="h-2 w-2 rounded-full bg-brand-500"
                    />
                  ))}
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested questions bar + Input */}
          <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-6">
            {messages.length > 0 && (
              <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
                {SUGGESTED_CHAT_QUESTIONS.map((question) => (
                  <button
                    type="button"
                    key={question}
                    onClick={() => sendMessage(question)}
                    disabled={isTyping}
                    className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-800 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 disabled:opacity-50"
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask a question about interest rates, penalties, or clauses..."
                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-navy-900 shadow-sm placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                className="btn-primary h-[46px] shrink-0 px-5"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
            <p className="mt-2 text-center text-[11px] text-slate-400">
              Preview mode only — replies are sample placeholders and not legal or financial advice.
            </p>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
