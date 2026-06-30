import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { exportRecovery } from "@/lib/crypto";
import {
  ShieldCheck,
  Lock,
  EyeOff,
  Fingerprint,
  Copy,
  Check,
  ArrowRight,
  KeyRound,
} from "lucide-react";

export default function Onboarding() {
  const { createIdentity, restoreIdentity } = useApp();
  const [step, setStep] = useState("welcome"); // welcome | choose-handle | recovery | restore
  const [handle, setHandle] = useState("");
  const [phrase, setPhrase] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [recovery, setRecovery] = useState("");
  const [copied, setCopied] = useState(false);
  const [pendingIdentity, setPendingIdentity] = useState(null);

  const handleCreate = async () => {
    const h = handle.trim().toLowerCase();
    if (h.length < 3) {
      setError("El alias debe tener al menos 3 caracteres");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const id = await createIdentity(h);
      setRecovery(exportRecovery(id));
      setPendingIdentity(id);
      setStep("recovery");
    } catch (e) {
      setError(e?.response?.data?.detail || "No se pudo crear la identidad");
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!phrase.trim()) {
      setError("Introduce tu frase de recuperación");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await restoreIdentity(phrase, handle.trim().toLowerCase() || "anon");
    } catch (e) {
      setError("Frase inválida o alias no disponible");
    } finally {
      setLoading(false);
    }
  };

  const copyRecovery = () => {
    navigator.clipboard?.writeText(recovery);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (step === "welcome") {
    return (
      <div className="flex-1 flex flex-col justify-between px-6 py-10 veil-rise">
        <div className="flex flex-col items-center text-center mt-12">
          <div className="w-20 h-20 rounded-3xl bg-white flex items-center justify-center mb-6">
            <ShieldCheck className="w-10 h-10 text-black" strokeWidth={2.2} />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">VeilChat</h1>
          <p className="text-neutral-400 mt-3 text-base leading-relaxed max-w-xs">
            Mensajería cifrada de extremo a extremo. Sin teléfono, sin correo,
            sin rastro.
          </p>
        </div>

        <div className="space-y-4 my-8">
          <Feature
            icon={<Lock className="w-5 h-5 text-emerald-400" />}
            title="Cifrado E2EE real"
            desc="Curve25519 + XSalsa20-Poly1305. El servidor solo reenvía datos cifrados."
          />
          <Feature
            icon={<EyeOff className="w-5 h-5 text-emerald-400" />}
            title="Anonimato total"
            desc="Tu identidad es una llave criptográfica, no un dato personal."
          />
          <Feature
            icon={<Fingerprint className="w-5 h-5 text-emerald-400" />}
            title="Cero conocimiento"
            desc="Tus llaves privadas nunca salen de este dispositivo."
          />
        </div>

        <div className="space-y-3">
          <button
            data-testid="start-create-button"
            onClick={() => setStep("choose-handle")}
            className="w-full bg-white text-black font-bold rounded-xl py-3.5 hover:bg-neutral-200 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            Crear identidad anónima <ArrowRight className="w-4 h-4" />
          </button>
          <button
            data-testid="start-restore-button"
            onClick={() => setStep("restore")}
            className="w-full bg-neutral-900 text-white font-semibold rounded-xl py-3.5 border border-neutral-800 hover:bg-neutral-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <KeyRound className="w-4 h-4" /> Restaurar con frase
          </button>
        </div>
      </div>
    );
  }

  if (step === "choose-handle" || step === "restore") {
    const isRestore = step === "restore";
    return (
      <div className="flex-1 flex flex-col px-6 py-10 veil-rise">
        <h2 className="text-2xl font-bold tracking-tight mb-2">
          {isRestore ? "Restaurar identidad" : "Elige tu alias"}
        </h2>
        <p className="text-neutral-400 text-sm mb-8">
          {isRestore
            ? "Pega tu frase de recuperación para recuperar tus llaves."
            : "Un alias público para que te encuentren. No revela tu identidad real."}
        </p>

        <label className="text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-2">
          Alias
        </label>
        <input
          data-testid="handle-input"
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          placeholder="ej. fantasma_azul"
          className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-white placeholder-neutral-600 outline-none focus:border-neutral-600 mb-5 font-mono"
        />

        {isRestore && (
          <>
            <label className="text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-2">
              Frase de recuperación
            </label>
            <textarea
              data-testid="recovery-input"
              value={phrase}
              onChange={(e) => setPhrase(e.target.value)}
              rows={3}
              placeholder="Pega aquí tu frase secreta"
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-white placeholder-neutral-600 outline-none focus:border-neutral-600 mb-5 font-mono text-sm resize-none"
            />
          </>
        )}

        {error && (
          <p data-testid="onboarding-error" className="text-red-500 text-sm mb-4">
            {error}
          </p>
        )}

        <div className="mt-auto space-y-3">
          <button
            data-testid="confirm-identity-button"
            disabled={loading}
            onClick={isRestore ? handleRestore : handleCreate}
            className="w-full bg-white text-black font-bold rounded-xl py-3.5 hover:bg-neutral-200 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loading ? "Generando llaves…" : isRestore ? "Restaurar" : "Continuar"}
          </button>
          <button
            onClick={() => {
              setStep("welcome");
              setError("");
            }}
            className="w-full text-neutral-500 text-sm py-2"
          >
            Volver
          </button>
        </div>
      </div>
    );
  }

  // recovery phrase reveal
  return (
    <div className="flex-1 flex flex-col px-6 py-10 veil-rise">
      <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 flex items-center justify-center mb-5">
        <KeyRound className="w-7 h-7 text-emerald-400" />
      </div>
      <h2 className="text-2xl font-bold tracking-tight mb-2">
        Tu frase de recuperación
      </h2>
      <p className="text-neutral-400 text-sm mb-6 leading-relaxed">
        Esta frase es la <span className="text-white">única forma</span> de
        recuperar tu identidad. Guárdala en un lugar seguro y offline. Nadie,
        ni siquiera nosotros, puede recuperarla por ti.
      </p>

      <div
        data-testid="recovery-phrase"
        className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 font-mono text-sm break-all text-emerald-300 leading-relaxed select-all"
      >
        {recovery}
      </div>

      <button
        data-testid="copy-recovery-button"
        onClick={copyRecovery}
        className="mt-4 w-full bg-neutral-900 text-white font-semibold rounded-xl py-3 border border-neutral-800 hover:bg-neutral-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
      >
        {copied ? (
          <>
            <Check className="w-4 h-4 text-emerald-400" /> Copiada
          </>
        ) : (
          <>
            <Copy className="w-4 h-4" /> Copiar frase
          </>
        )}
      </button>

      <button
        data-testid="finish-onboarding-button"
        onClick={() => window.location.reload()}
        className="mt-auto w-full bg-white text-black font-bold rounded-xl py-3.5 hover:bg-neutral-200 active:scale-[0.98] transition-all"
      >
        La guardé. Entrar a VeilChat
      </button>
    </div>
  );
}

function Feature({ icon, title, desc }) {
  return (
    <div className="flex gap-3 items-start">
      <div className="w-9 h-9 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div>
        <p className="font-semibold text-sm">{title}</p>
        <p className="text-neutral-500 text-xs leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}
