import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import {
  ChevronLeft,
  ShieldCheck,
  Send,
  Clock,
  Timer,
  Check,
  AlertTriangle,
} from "lucide-react";

const TTL_OPTIONS = [
  { label: "Off", value: 0 },
  { label: "10s", value: 10 },
  { label: "1m", value: 60 },
  { label: "1h", value: 3600 },
];

function fmtTime(ts) {
  return new Date(ts).toLocaleTimeString("es", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Countdown({ expiresAt }) {
  const [, force] = useState(0);
  useEffect(() => {
    const t = setInterval(() => force((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
  return <span>{left}s</span>;
}

export default function Chat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { contacts, convos, sendMessage, settings } = useApp();
  const contact = contacts.find((c) => c.veil_id === id);
  const messages = convos[id] || [];
  const [text, setText] = useState("");
  const [ttl, setTtl] = useState(settings.defaultTtl || 0);
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  if (!contact) {
    return (
      <div className="flex-1 flex items-center justify-center text-neutral-500">
        Contacto no encontrado
      </div>
    );
  }

  const handleSend = async () => {
    const t = text.trim();
    if (!t || sending) return;
    setSending(true);
    setText("");
    try {
      await sendMessage(contact, t, ttl);
    } catch {
      setText(t);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center gap-2 px-2 py-3 bg-black/80 backdrop-blur-md border-b border-neutral-900 sticky top-0 z-10">
        <button
          data-testid="chat-back-button"
          onClick={() => navigate("/")}
          className="p-2 rounded-full hover:bg-neutral-800 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          data-testid="open-verify-button"
          onClick={() => navigate(`/verify/${contact.veil_id}`)}
          className="flex items-center gap-3 flex-1 text-left"
        >
          <div className="w-9 h-9 rounded-full bg-neutral-800 flex items-center justify-center font-bold uppercase">
            {contact.handle.slice(0, 2)}
          </div>
          <div className="min-w-0">
            <p className="font-semibold leading-tight truncate">
              {contact.handle}
            </p>
            <p className="text-[11px] text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Cifrado E2EE
            </p>
          </div>
        </button>
      </header>

      <div
        className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-2"
        data-testid="message-list"
      >
        {messages.length === 0 && (
          <div className="text-center text-neutral-600 text-sm mt-10">
            <ShieldCheck className="w-8 h-8 mx-auto mb-2 text-neutral-700" />
            Inicio de tu conversación cifrada con {contact.handle}.
          </div>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.dir === "out" ? "justify-end" : "justify-start"}`}
          >
            <div
              data-testid={`message-${m.dir}`}
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 veil-rise ${
                m.dir === "out"
                  ? "bg-zinc-800 text-white rounded-br-sm"
                  : "bg-[#141414] text-white border border-neutral-800 rounded-bl-sm"
              }`}
            >
              <p className="text-[15px] leading-snug break-words whitespace-pre-wrap">
                {m.text}
              </p>
              <div className="flex items-center gap-1.5 mt-1 text-[10px] text-neutral-400 justify-end">
                {m.dir === "in" && !m.verified && (
                  <AlertTriangle className="w-3 h-3 text-amber-400" />
                )}
                {m.expiresAt && (
                  <span className="flex items-center gap-0.5 text-amber-400">
                    <Timer className="w-3 h-3" />
                    <Countdown expiresAt={m.expiresAt} />
                  </span>
                )}
                <span>{fmtTime(m.ts)}</span>
                {m.dir === "out" && <Check className="w-3 h-3" />}
              </div>
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="px-3 pb-3 pt-1">
        <div className="flex items-center gap-1 mb-2 px-1">
          <Clock className="w-3.5 h-3.5 text-neutral-500" />
          <span className="text-[11px] text-neutral-500 mr-1">Autodestruir:</span>
          {TTL_OPTIONS.map((o) => (
            <button
              key={o.value}
              data-testid={`ttl-${o.value}`}
              onClick={() => setTtl(o.value)}
              className={`text-[11px] font-mono px-2 py-0.5 rounded-full transition-colors ${
                ttl === o.value
                  ? "bg-amber-400 text-black font-bold"
                  : "bg-neutral-900 text-neutral-400 border border-neutral-800"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 bg-[#121212] p-1.5 rounded-full border border-neutral-800 focus-within:border-neutral-600 transition-colors">
          <input
            data-testid="message-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Mensaje cifrado…"
            className="flex-1 bg-transparent text-white placeholder-neutral-500 px-3 py-1.5 outline-none text-[15px]"
          />
          <button
            data-testid="send-message-button"
            onClick={handleSend}
            disabled={!text.trim() || sending}
            className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center disabled:opacity-40 active:scale-95 transition-all flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
