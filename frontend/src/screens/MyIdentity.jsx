import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { useApp } from "@/context/AppContext";
import { ChevronLeft, Copy, Check } from "lucide-react";

export default function MyIdentity() {
  const navigate = useNavigate();
  const { identity } = useApp();
  const [copied, setCopied] = useState(false);

  if (!identity) return null;

  const copy = () => {
    navigator.clipboard?.writeText(identity.veil_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center gap-2 px-2 py-3 border-b border-neutral-900 sticky top-0 bg-black z-10">
        <button
          data-testid="me-back-button"
          onClick={() => navigate("/settings")}
          className="p-2 rounded-full hover:bg-neutral-800 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-bold">Mi identidad</h2>
      </header>

      <div className="flex-1 flex flex-col items-center px-6 py-8 veil-rise">
        <div className="w-20 h-20 rounded-full bg-neutral-800 flex items-center justify-center text-2xl font-bold uppercase mb-3">
          {identity.handle.slice(0, 2)}
        </div>
        <p data-testid="my-handle" className="text-xl font-bold">
          {identity.handle}
        </p>
        <p className="text-emerald-400 text-xs mb-8">Identidad anónima</p>

        <div className="bg-white p-5 rounded-3xl shadow-[0_0_40px_rgba(255,255,255,0.08)]">
          <QRCodeSVG
            value={JSON.stringify({
              veil_id: identity.veil_id,
              handle: identity.handle,
            })}
            size={200}
            level="M"
          />
        </div>

        <p className="text-xs font-semibold uppercase tracking-widest text-neutral-600 mt-8 mb-2">
          Tu VeilID
        </p>
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 w-full">
          <p
            data-testid="my-veil-id"
            className="font-mono text-xs text-emerald-300 break-all text-center"
          >
            {identity.veil_id}
          </p>
        </div>

        <button
          data-testid="copy-veil-id-button"
          onClick={copy}
          className="mt-4 w-full bg-neutral-900 border border-neutral-800 text-white font-semibold rounded-xl py-3 hover:bg-neutral-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" /> Copiado
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" /> Copiar VeilID
            </>
          )}
        </button>
      </div>
    </div>
  );
}
