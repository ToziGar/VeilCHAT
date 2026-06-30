import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { useApp } from "@/context/AppContext";
import { safetyNumber } from "@/lib/crypto";
import { ChevronLeft, ShieldCheck, Fingerprint } from "lucide-react";

export default function Verify() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { contacts, identity } = useApp();
  const contact = contacts.find((c) => c.veil_id === id);

  if (!contact || !identity) {
    return (
      <div className="flex-1 flex items-center justify-center text-neutral-500">
        No disponible
      </div>
    );
  }

  const number = safetyNumber(
    identity.box_public_key,
    contact.box_public_key
  );

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center gap-2 px-2 py-3 border-b border-neutral-900 sticky top-0 bg-black z-10">
        <button
          data-testid="verify-back-button"
          onClick={() => navigate(`/chat/${id}`)}
          className="p-2 rounded-full hover:bg-neutral-800 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-bold">Verificar identidad</h2>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar px-6 py-8 veil-rise flex flex-col items-center">
        <Fingerprint className="w-9 h-9 text-emerald-400 mb-3" />
        <p className="text-center text-neutral-400 text-sm mb-6 max-w-xs">
          Compara este número de seguridad con {contact.handle} en persona o
          escaneando su QR. Si coinciden, no hay ataques de intermediario
          (MITM).
        </p>

        <div
          data-testid="safety-number"
          className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 font-mono text-lg tracking-widest text-center text-emerald-300 mb-8 w-full leading-relaxed"
        >
          {number}
        </div>

        <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-3">
          Tu código QR
        </p>
        <div className="bg-white p-4 rounded-2xl">
          <QRCodeSVG
            value={JSON.stringify({
              veil_id: identity.veil_id,
              handle: identity.handle,
            })}
            size={180}
            level="M"
          />
        </div>
        <p className="text-neutral-600 text-xs mt-4 text-center">
          VeilID: <span className="font-mono">{identity.veil_id}</span>
        </p>
      </div>
    </div>
  );
}
