import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ExternalLink, MessageSquareText, Send, X } from 'lucide-react';
import { sendAssistantMessage } from '../../services/api.js';
import { formatRupiah } from '../../utils/formatters.js';

const MAX_LEN = 500;

const QUICK_PROMPTS = [
  'Rekomendasi buku adab untuk anak usia 4–6 tahun',
  'Ada buku Sirah Nabawiyah yang sedang Pre-Order?',
  'Mainan edukasi untuk balita dan anak TK',
];

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: 'Assalamualaikum! Mau cari buku untuk anak usia berapa, atau lagi mencari judul tertentu? Saya bantu cekkan dari rak toko kami.',
  sources: [],
  isFallback: false,
};

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendQuestion = async (rawText) => {
    const question = rawText.trim();
    if (!question) {
      setInputError('Pertanyaan tidak boleh kosong.');
      return;
    }
    if (question.length > MAX_LEN) {
      setInputError(`Pertanyaan maksimal ${MAX_LEN} karakter.`);
      return;
    }

    setInputError('');
    setInput('');
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: question };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const reply = await sendAssistantMessage({ question, session_id: 'web-storefront' });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: reply.answer,
          sources: Array.isArray(reply.sources) ? reply.sources : [],
          isOutOfScope: Boolean(reply.is_out_of_scope),
          isFallback: false,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text:
            error.message ||
            'Maaf, layanan tanya kurator sedang tidak tersedia. Anda bisa melihat daftar katalog langsung atau chat WhatsApp admin toko.',
          sources: [],
          isFallback: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (sending) return;
    sendQuestion(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open ? (
        <div className="flex h-[32rem] max-h-[82vh] w-[22rem] max-w-[92vw] flex-col overflow-hidden rounded-xl border border-gm-border bg-gm-paper shadow-2xl">
          <div className="flex items-center justify-between bg-gm-forest px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <BookOpen className="h-4 w-4 text-gm-paper" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold">Kurator Buku Gerai Muslim</p>
                <p className="text-[11px] text-white/75">Bantu pilih bacaan sesuai usia anak</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup panel kurator buku"
              className="rounded-lg p-1 text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-gm-paper p-3.5 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-gm-forest text-white'
                      : msg.isFallback
                      ? 'border border-gm-ochre/30 bg-gm-ochre-soft text-gm-ink'
                      : 'border border-gm-border bg-gm-surface text-gm-ink'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2.5 space-y-1.5 border-t border-gm-border pt-2">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-gm-ink-subtle">
                        Buku Terkait di Katalog
                      </p>
                      {msg.sources.map((src, idx) => (
                        <Link
                          key={src.id || idx}
                          to={src.slug ? `/product/${src.slug}` : '/catalog'}
                          onClick={() => setOpen(false)}
                          className="block rounded-lg border border-gm-border bg-gm-linen/70 px-2.5 py-1.5 hover:border-gm-forest"
                        >
                          <p className="line-clamp-1 font-semibold text-gm-ink">{src.name}</p>
                          {src.price && (
                            <p className="tabular-nums text-[11px] font-medium text-gm-forest">
                              {formatRupiah(src.price)} {src.is_preorder ? '· Pre-Order' : ''}
                            </p>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}

                  {msg.isFallback && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <Link
                        to="/catalog"
                        onClick={() => setOpen(false)}
                        className="rounded-lg bg-gm-forest px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Buka Katalog
                      </Link>
                      <a
                        href="https://wa.me/628985000372"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-gm-border-strong bg-gm-surface px-2.5 py-1 text-[11px] font-semibold text-gm-ink"
                      >
                        WhatsApp Toko
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="rounded-xl border border-gm-border bg-gm-surface px-3.5 py-2 text-xs text-gm-ink-subtle">
                  Sedang mengecek rak katalog...
                </div>
              </div>
            )}

            {messages.length === 1 && !sending && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-gm-ink-subtle">
                  Pertanyaan Populer
                </p>
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendQuestion(prompt)}
                    className="block w-full rounded-lg border border-gm-border bg-gm-surface px-3 py-2 text-left text-xs font-medium text-gm-ink transition hover:border-gm-forest hover:bg-gm-linen/60 cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSubmit} className="border-t border-gm-border bg-gm-surface p-3">
            {inputError && <p className="mb-1.5 text-[11px] font-semibold text-gm-terracotta">{inputError}</p>}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setInputError('');
                }}
                placeholder="Tanya usia anak, judul, atau stok..."
                className="flex-1 rounded-lg border border-gm-border-strong bg-gm-paper px-3 py-2 text-xs text-gm-ink placeholder:text-gm-ink-subtle focus:border-gm-forest focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending}
                aria-label="Kirim pertanyaan"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gm-forest text-white hover:bg-gm-forest-hover disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-1.5 flex justify-between text-[10px] text-gm-ink-subtle">
              <span>Referensi dari stok resmi toko</span>
              <span className="tabular-nums">
                {input.length}/{MAX_LEN}
              </span>
            </div>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-gm-forest px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-gm-forest-hover active:scale-95 cursor-pointer"
          aria-label="Buka Kurator Buku Gerai Muslim"
        >
          <MessageSquareText className="h-4.5 w-4.5" />
          <span>Tanya Kurator Buku</span>
        </button>
      )}
    </div>
  );
}
