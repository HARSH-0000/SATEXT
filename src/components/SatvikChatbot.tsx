import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, RotateCcw, Sparkles } from 'lucide-react';
import { askSatvik } from '../rag/pipeline';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: string[];
  suggestions?: string[];
}

const STARTER_QUESTIONS = [
  'Compare all 4 factories',
  'Which unit weaves selvedge denim?',
  'What is your address & phone?',
  'How do you test fabric quality?',
];

function cleanFallbackMessage(text: string): string {
  // Ensure user-facing fallback never exposes developer/internal terms
  if (/temporary website knowledge base|minscore|rag/i.test(text)) {
    return "I can help with questions about Satvik Textile's 4 weaving factories, looms, fabric collections, quality testing, and ordering. For other inquiries, please call us at +91 9767755630.";
  }
  return text;
}

export function SatvikChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [online, setOnline] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Hello! I'm Satvik, the assistant for Satvik Textile. Ask me about our 4 weaving factories, loom capabilities, fabrics, quality standards, or contact details.",
      suggestions: STARTER_QUESTIONS,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/health', { signal: AbortSignal.timeout(1800) })
      .then((res) => {
        if (active) setOnline(res.ok);
      })
      .catch(() => {
        // Silent local fallback — keep status clean and user-friendly
        if (active) setOnline(true);
      });
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, sending]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 180);
    }
  }, [open]);

  const sendQuery = async (raw: string) => {
    const query = raw.trim();
    if (!query || sending) return;

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: query },
    ]);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
        signal: AbortSignal.timeout(12000),
      });

      if (!res.ok) throw new Error('service_unavailable');
      const data = await res.json();

      const uniqueSources: string[] = Array.from(
        new Set(
          ((data.citations ?? []) as Array<{ sourceLabel: string }>)
            .map((c) => c.sourceLabel.replace(/^Website\s*·\s*/i, ''))
            .slice(0, 2)
        )
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: cleanFallbackMessage(String(data.answer ?? '')),
          sources: uniqueSources,
          suggestions: data.followUpSuggestions,
        },
      ]);
    } catch {
      const localResult = askSatvik(query);
      const uniqueSources = Array.from(
        new Set(
          localResult.citations
            .map((c) => c.sourceLabel.replace(/^Website\s*·\s*/i, ''))
            .slice(0, 2)
        )
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: cleanFallbackMessage(localResult.answer),
          sources: uniqueSources,
          suggestions: localResult.followUpSuggestions,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuery(input);
  };

  const handleReset = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        text: "Hello again! Ask me anything about Satvik Textile's factories, looms, fabrics, quality standards, or how to reach us.",
        suggestions: STARTER_QUESTIONS,
      },
    ]);
  };

  return (
    <div className="fixed bottom-5 left-5 z-[60] flex flex-col items-start gap-3">
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            aria-label="Satvik assistant"
            style={{
              backgroundColor: 'var(--panel)',
              color: 'var(--fg)',
              borderColor: 'var(--line-strong)',
              boxShadow: '0 28px 70px -18px rgba(0, 0, 0, 0.65)',
            }}
            className="w-[calc(100vw-2.5rem)] sm:w-[400px] h-[540px] max-h-[calc(100vh-6rem)] border flex flex-col overflow-hidden rounded-xl"
          >
            {/* Header — strictly solid opaque */}
            <div
              style={{
                backgroundColor: 'var(--bg-alt)',
                borderColor: 'var(--line)',
              }}
              className="px-4 py-3.5 border-b flex items-center justify-between gap-3 shrink-0"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-contrast)',
                  }}
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                >
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display font-bold text-base text-fg leading-none">
                      Satvik
                    </h2>
                    {online && (
                      <span
                        style={{
                          backgroundColor: 'var(--live-soft)',
                          color: 'var(--live)',
                          borderColor: 'var(--live-border)',
                        }}
                        className="inline-flex items-center gap-1 font-mono text-[9px] uppercase px-1.5 py-0.5 border rounded"
                      >
                        <span
                          style={{ backgroundColor: 'var(--live)' }}
                          className="w-1.5 h-1.5 rounded-full"
                        />
                        Online
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-fgMuted truncate mt-1">
                    Satvik Textile Assistant
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={handleReset}
                  title="New conversation"
                  aria-label="New conversation"
                  className="p-1.5 rounded text-fgMuted hover:text-fg transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  title="Close Satvik"
                  aria-label="Close Satvik"
                  className="p-1.5 rounded text-fgMuted hover:text-fg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages — solid panel canvas */}
            <div
              ref={scrollRef}
              style={{ backgroundColor: 'var(--panel)' }}
              className="flex-1 overflow-y-auto p-4 space-y-4"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    style={
                      msg.role === 'user'
                        ? {
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-contrast)',
                            borderColor: 'var(--accent)',
                          }
                        : {
                            backgroundColor: 'var(--bg-alt)',
                            color: 'var(--fg)',
                            borderColor: 'var(--line)',
                          }
                    }
                    className="max-w-[88%] px-3.5 py-2.5 text-[13px] leading-relaxed border rounded-lg"
                  >
                    {msg.text}
                  </div>

                  {/* Clean human source labels only (zero IDs, scores, or debug data) */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[90%]">
                      {msg.sources.map((src) => (
                        <span
                          key={src}
                          style={{
                            backgroundColor: 'var(--bg-alt)',
                            borderColor: 'var(--line)',
                            color: 'var(--fg-muted)',
                          }}
                          className="text-[10px] px-2 py-0.5 border rounded-full"
                        >
                          {src}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Quick reply chips */}
                  {msg.role === 'assistant' &&
                    msg.suggestions &&
                    msg.id === messages[messages.length - 1]?.id && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 max-w-[96%]">
                        {msg.suggestions.map((q) => (
                          <button
                            key={q}
                            disabled={sending}
                            onClick={() => void sendQuery(q)}
                            style={{
                              backgroundColor: 'var(--bg-alt)',
                              borderColor: 'var(--line-strong)',
                              color: 'var(--fg)',
                            }}
                            className="text-left text-[11px] px-2.5 py-1.5 border rounded-full hover:border-accent hover:text-accent transition-colors disabled:opacity-50"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              ))}

              {sending && (
                <div className="flex items-start">
                  <div
                    style={{
                      backgroundColor: 'var(--bg-alt)',
                      borderColor: 'var(--line)',
                      color: 'var(--fg-muted)',
                    }}
                    className="px-3.5 py-2.5 border rounded-lg text-xs flex items-center gap-2"
                  >
                    <span
                      style={{ backgroundColor: 'var(--accent)' }}
                      className="w-2 h-2 rounded-full animate-pulse"
                    />
                    <span>Typing…</span>
                  </div>
                </div>
              )}
            </div>

            {/* Composer — strictly solid opaque */}
            <form
              onSubmit={handleSubmit}
              style={{
                backgroundColor: 'var(--bg-alt)',
                borderColor: 'var(--line)',
              }}
              className="p-3 border-t flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={sending}
                placeholder="Ask about fabrics, looms, or quotes…"
                style={{
                  backgroundColor: 'var(--panel)',
                  borderColor: 'var(--line-strong)',
                  color: 'var(--fg)',
                }}
                className="flex-1 border rounded-lg px-3.5 py-2 text-xs placeholder:text-fgSubtle focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!input.trim() || sending}
                aria-label="Send message"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
                className="w-9 h-9 rounded-lg disabled:opacity-40 flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Solid Launcher Pill */}
      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((v) => !v)}
        style={{
          backgroundColor: 'var(--panel)',
          borderColor: 'var(--line-strong)',
          color: 'var(--fg)',
          boxShadow: '0 14px 36px -10px rgba(0, 0, 0, 0.5)',
        }}
        className="border hover:border-accent px-4 py-2.5 rounded-full flex items-center gap-2.5 transition-colors"
      >
        <div className="relative flex items-center justify-center">
          <MessageSquare className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span
            style={{ backgroundColor: 'var(--live)' }}
            className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full"
          />
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] font-bold">
          {open ? 'Close Satvik' : 'Ask Satvik'}
        </span>
      </motion.button>
    </div>
  );
}
