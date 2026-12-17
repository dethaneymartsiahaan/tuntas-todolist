import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { request } from '../../api/httpClient.js';
import { Icon } from '../ui/Icon.jsx';

const QUICK_PROMPTS = [
  'Prioritas hari ini?',
  'Apa yang terlambat?',
  'Bantu atur ritme kerjaku',
];

function createMessage(role, text) {
  return { id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, role, text };
}

export function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return undefined;
    const timer = setTimeout(() => inputRef.current?.focus(), 0);
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMessage = createMessage('user', trimmed);
    const history = messages.slice(-10).map(({ role, text: value }) => ({
      role: role === 'user' ? 'user' : 'model',
      text: value,
    }));

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setError('');
    setLoading(true);

    try {
      const payload = await request('/api/v1/ai/chat', {
        method: 'POST',
        body: { message: trimmed, history },
      });
      const reply = payload?.data?.reply;
      if (!reply) throw new Error('Balasan asisten tidak tersedia.');
      setMessages((prev) => [...prev, createMessage('assistant', reply)]);
    } catch (err) {
      setError(err?.message || 'Belum bisa menghubungi asisten. Coba lagi sebentar.');
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setInput('');
    setError('');
    inputRef.current?.focus();
  };

  const widget = (
    <>
      <button
        type="button"
        className="ai-fab"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="ai-chat-panel"
        aria-label={open ? 'Tutup Tuntas Asisten' : 'Buka Tuntas Asisten'}
      >
        <Icon name={open ? 'close' : 'auto_awesome'} size={22} />
        <span className="ai-fab-label">{open ? 'Tutup' : 'Tuntas Asisten'}</span>
      </button>

      {open ? (
        <section
          id="ai-chat-panel"
          className="ai-panel"
          role="dialog"
          aria-modal="false"
          aria-label="Tuntas Asisten"
        >
          <header className="ai-panel-header">
            <div className="ai-panel-heading">
              <p className="ai-panel-kicker">Tuntas</p>
              <h2 className="ai-panel-title">Tuntas Asisten</h2>
            </div>
            <div className="ai-panel-actions">
              <button
                type="button"
                className="ai-icon-btn ai-clear-btn"
                onClick={clearChat}
                aria-label="Bersihkan chat"
                title="Bersihkan chat"
              >
                <Icon name="delete_sweep" size={20} />
              </button>
              <button
                type="button"
                className="ai-icon-btn"
                onClick={() => setOpen(false)}
                aria-label="Tutup chat"
                title="Tutup chat"
              >
                <Icon name="close" size={20} />
              </button>
            </div>
          </header>

          <div className="ai-chips" aria-label="Pertanyaan cepat">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="ai-chip"
                disabled={loading}
                onClick={() => sendMessage(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="ai-messages" ref={scrollRef} aria-live="polite" aria-atomic="false">
            {messages.length === 0 ? (
              <p className="ai-empty">
                Halo! Saya Tuntas Asisten. Tanyakan prioritas, keterlambatan, atau ritme kerja Anda.
              </p>
            ) : null}
            {messages.map((message) => (
              <div
                key={message.id}
                className={`ai-message ${message.role === 'user' ? 'is-user' : 'is-assistant'}`}
              >
                <span className="ai-message-label">
                  {message.role === 'user' ? 'Anda' : 'Tuntas Asisten'}
                </span>
                <p>{message.text}</p>
              </div>
            ))}
            {loading ? (
              <div className="ai-message is-assistant ai-loading" role="status">
                <span className="ai-dot" />
                <span className="ai-dot" />
                <span className="ai-dot" />
                <span className="sr-only">Tuntas Asisten sedang menulis jawaban</span>
              </div>
            ) : null}
          </div>

          {error ? (
            <p className="ai-error" role="alert">
              {error}
            </p>
          ) : null}

          <form
            className="ai-composer"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage(input);
            }}
          >
            <label className="sr-only" htmlFor="ai-chat-input">
              Tulis pesan untuk Tuntas Asisten
            </label>
            <input
              id="ai-chat-input"
              ref={inputRef}
              className="ai-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Tulis pertanyaan Anda..."
              maxLength={1000}
            />
            <button
              type="submit"
              className="ai-send-btn"
              disabled={loading || input.trim().length === 0}
              aria-label="Kirim pesan"
            >
              {loading ? <Icon name="progress_activity" size={20} /> : <Icon name="send" size={20} />}
            </button>
          </form>
        </section>
      ) : null}
    </>
  );

  if (typeof document === 'undefined') return widget;
  return createPortal(widget, document.body);
}
