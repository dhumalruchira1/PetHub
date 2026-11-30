import { useEffect, useRef, useState } from 'react';
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';

const SUGGESTIONS = [
  'How often should I bathe my dog?',
  'What can I feed my rabbit?',
  'My cat is not eating, what should I check?',
  'How do I groom a long-haired cat?',
];

const GREETING = {
  role: 'assistant',
  content:
    'Hi! I am the PetHub Assistant 🐾 Ask me about feeding, grooming, hygiene or general pet health for dogs, cats, birds, rabbits, hamsters and fish. For urgent symptoms, I will point you to a vet straight away.',
};

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [mode, setMode] = useState(null);
  const [notice, setNotice] = useState('');
  const bodyRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    api
      .get('/ai/status')
      .then(({ data }) => setMode(data.mode))
      .catch(() => setMode('guide'));
    inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, sending, open]);

  const send = async (text) => {
    const question = String(text || '').trim();
    if (!question || sending) return;
    const next = [...messages, { role: 'user', content: question }];
    setMessages(next);
    setInput('');
    setSending(true);
    setNotice('');
    try {
      const { data } = await api.post('/ai/chat', {
        messages: next.map(({ role, content }) => ({ role, content })),
      });
      setMessages((current) => [...current, { role: 'assistant', content: data.reply }]);
      setMode(data.mode);
      if (data.notice) setNotice(data.notice);
      if (data.emergency) setNotice('Emergency guidance shown — please contact a veterinarian now.');
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: getErrorMessage(error) },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close PetHub Assistant' : 'Open PetHub Assistant'}
        className="fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-orange text-white shadow-soft transition hover:scale-105 hover:bg-orange-deep"
      >
        {open ? <X size={22} /> : <MessageCircle size={24} />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-4 z-[60] flex h-[520px] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-orange/15 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-gradient-to-r from-orange to-orange-deep px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
                <Bot size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold">PetHub Assistant</p>
                <p className="text-[11px] text-white/80">
                  {mode === 'ai' ? 'AI powered · connected' : 'Built-in care guide'}
                </p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat">
              <X size={18} />
            </button>
          </div>

          <div ref={bodyRef} className="flex-1 space-y-3 overflow-y-auto bg-cream px-4 py-4">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <p
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    message.role === 'user'
                      ? 'rounded-br-md bg-orange text-white'
                      : 'rounded-bl-md border border-orange/10 bg-white text-ink/80'
                  }`}
                >
                  {message.content}
                </p>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <span className="rounded-2xl rounded-bl-md border border-orange/10 bg-white px-4 py-3">
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-orange/60" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-orange/60 [animation-delay:120ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-orange/60 [animation-delay:240ms]" />
                  </span>
                </span>
              </div>
            )}
            {notice && (
              <p className="rounded-xl bg-orange-soft px-3 py-2 text-[11px] font-medium text-orange-deep">
                {notice}
              </p>
            )}
          </div>

          {messages.length <= 1 && (
            <div className="border-t border-orange/10 bg-white px-3 pt-3">
              <p className="mb-2 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-ink/40">
                <Sparkles size={12} /> Try asking
              </p>
              <div className="flex flex-wrap gap-1.5 pb-1">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => send(suggestion)}
                    className="rounded-full border border-orange/20 px-2.5 py-1 text-left text-[11px] text-ink/60 transition hover:border-orange hover:text-orange-deep"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t border-orange/10 bg-white px-3 py-3"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about your pet..."
              className="w-full rounded-full border border-orange/20 px-4 py-2.5 text-sm outline-none focus:border-orange"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange text-white transition hover:bg-orange-deep disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </form>
          <p className="bg-white px-3 pb-2 text-center text-[10px] text-ink/40">
            General information only — not a veterinary diagnosis.
          </p>
        </div>
      )}
    </>
  );
}
