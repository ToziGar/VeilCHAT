import React from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { ShieldCheck, Settings, Plus, Lock, MessageSquare } from "lucide-react";

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "ahora";
  if (s < 3600) return `${Math.floor(s / 60)} min`;
  if (s < 86400) return `${Math.floor(s / 3600)} h`;
  return `${Math.floor(s / 86400)} d`;
}

export default function ChatList() {
  const { contacts, convos, identity } = useApp();
  const navigate = useNavigate();

  const rows = contacts
    .map((c) => {
      const list = convos[c.veil_id] || [];
      const last = list[list.length - 1];
      return { contact: c, last };
    })
    .sort((a, b) => (b.last?.ts || 0) - (a.last?.ts || 0));

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-between px-4 py-4 bg-black/80 backdrop-blur-md border-b border-neutral-900 sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-white" />
          <span className="text-xl font-extrabold tracking-tight">VeilChat</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            data-testid="open-add-contact-button"
            onClick={() => navigate("/add")}
            className="p-2 rounded-full hover:bg-neutral-800 transition-colors"
          >
            <Plus className="w-5 h-5" />
          </button>
          <button
            data-testid="open-settings-button"
            onClick={() => navigate("/settings")}
            className="p-2 rounded-full hover:bg-neutral-800 transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="px-4 py-3 flex items-center gap-2 text-xs text-emerald-400 border-b border-neutral-900/60">
        <Lock className="w-3.5 h-3.5" />
        <span>Tus mensajes están cifrados de extremo a extremo</span>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar" data-testid="chat-list">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-8 text-neutral-600">
            <MessageSquare className="w-12 h-12 mb-4" />
            <p className="font-semibold text-neutral-400">Sin conversaciones</p>
            <p className="text-sm mt-1">
              Añade un contacto con su VeilID o alias para empezar a hablar.
            </p>
          </div>
        ) : (
          rows.map(({ contact, last }) => (
            <button
              key={contact.veil_id}
              data-testid={`chat-row-${contact.handle}`}
              onClick={() => navigate(`/chat/${contact.veil_id}`)}
              className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-neutral-900/60 transition-colors border-b border-neutral-900/40 text-left"
            >
              <div className="w-12 h-12 rounded-full bg-neutral-800 flex items-center justify-center text-lg font-bold uppercase flex-shrink-0">
                {contact.handle.slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold truncate">{contact.handle}</span>
                  {last && (
                    <span className="text-xs text-neutral-500 flex-shrink-0 ml-2">
                      {timeAgo(last.ts)}
                    </span>
                  )}
                </div>
                <p className="text-sm text-neutral-500 truncate">
                  {last
                    ? `${last.dir === "out" ? "Tú: " : ""}${last.text}`
                    : "Toca para escribir"}
                </p>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
