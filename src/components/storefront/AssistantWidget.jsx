import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, ExternalLink, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { sendAssistantMessage } from '../../services/api.js';
import { formatRupiah } from '../../utils/formatters.js';

const MAX_LEN = 500;

const QUICK_PROMPTS = [
  'Rekomendasi buku adab untuk anak usia 4-6 tahun',
  'Ada buku Sirah Nabawiyah yang sedang Pre-Order?',
  'Mainan edukasi untuk balita dan anak TK',
];

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: 'Assalamualaikum! Saya Asisten Belanja Gerai Muslim. Tanyakan rekomendasi buku sesuai usia anak, harga, stok, atau informasi Pre-Order berdasarkan katalog produk kami.',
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
      setInputError(`Pertanyaan terlalu panjang (maksimal ${MAX_LEN} karakter).`);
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
            'Maaf, asisten belanja sedang tidak tersedia sementara. Silakan cari langsung di katalog atau hubungi admin WhatsApp.',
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
        <div className="flex h-[32rem] max-h-[82vh] w-[22rem] max-w-[92vw] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-emerald-800 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-700">
                <Bot className="h-4 w-4 text-amber-300" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-extrabold">Asisten Belanja AI</p>
                <p className="text-[11px] text-emerald-100">Berbasis Katalog Gerai Muslim</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup asisten belanja"
              className="rounded-lg p-1 text-emerald-100 hover:bg-emerald-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-stone-50 p-3.5 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-emerald-700 text-white'
                      : msg.isFallback
                      ? 'border border-amber-200 bg-amber-50 text-amber-950'
                      : 'border border-stone-200 bg-white text-slate-800'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2.5 space-y-1.5 border-t border-stone-200 pt-2">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Referensi Produk
                      </p>
                      {msg.sources.map((src, idx) => (
                        <Link
                          key={src.id || idx}
                          to={src.slug ? `/product/${src.slug}` : '/catalog'}
                          onClick={() => setOpen(false)}
                          className="block rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 hover:bg-emerald-100"
                        >
                          <p className="font-bold text-emerald-900 line-clamp-1">{src.name}</p>
                          {src.price && (
                            <p className="text-[11px] font-semibold text-emerald-700">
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
                        className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        Buka Katalog
                      </Link>
                      <a
                        href="https://wa.me/628985000372"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-bold text-amber-900"
                      >
                        WhatsApp Admin
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-stone-200 bg-white px-3.5 py-2 text-xs text-slate-500">
                  Mencari jawaban di katalog Gerai Muslim...
                </div>
              </div>
            )}

            {messages.length === 1 && !sending && (
              <div className="pt-1 space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Contoh Pertanyaan Cepat
                </p>
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendQuestion(prompt)}
                    className="block w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-left text-xs font-medium text-emerald-900 transition hover:bg-emerald-50 cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSubmit} className="border-t border-stone-200 bg-white p-3">
            {inputError && <p className="mb-1.5 text-[11px] font-semibold text-rose-600">{inputError}</p>}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setInputError('');
                }}
                placeholder="Tanya buku, usia anak, harga, PO..."
                className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending}
                aria-label="Kirim pertanyaan"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-slate-400">
              <span>Jawaban hanya dari katalog resmi</span>
              <span>
                {input.length}/{MAX_LEN}
              </span>
            </div>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-800 active:scale-95 cursor-pointer"
          aria-label="Buka Asisten Belanja AI"
        >
          <MessageCircle className="h-5 w-5" />
          <span>Tanya Asisten</span>
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
        </button>
      )}
    </div>
  );
}
