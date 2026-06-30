import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import {
  ChevronLeft,
  ChevronRight,
  QrCode,
  EyeOff,
  Ghost,
  Trash2,
  ShieldCheck,
  Lock,
  Calculator,
  Cpu,
  KeyRound,
} from "lucide-react";

function Toggle({ checked, onChange, testid }) {
  return (
    <button
      data-testid={testid}
      onClick={() => onChange(!checked)}
      className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${
        checked ? "bg-emerald-500" : "bg-neutral-700"
      }`}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
          checked ? "translate-x-[22px]" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

function Row({ icon, title, desc, right, onClick, testid }) {
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      data-testid={testid}
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-neutral-900/50 transition-colors text-left"
    >
      <div className="w-9 h-9 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm">{title}</p>
        {desc && <p className="text-xs text-neutral-500 leading-snug">{desc}</p>}
      </div>
      {right}
    </Comp>
  );
}

export default function Settings() {
  const navigate = useNavigate();
  const {
    settings,
    updateSettings,
    hasPin,
    setupPin,
    removePin,
    wipeConversations,
    wipeEverything,
  } = useApp();
  const [pinMode, setPinMode] = useState(false);
  const [pin, setPin] = useState("");

  const savePin = () => {
    if (pin.length >= 4) {
      setupPin(pin);
      setPin("");
      setPinMode(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center gap-2 px-2 py-3 border-b border-neutral-900 sticky top-0 bg-black z-10">
        <button
          data-testid="settings-back-button"
          onClick={() => navigate("/")}
          className="p-2 rounded-full hover:bg-neutral-800 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-bold">Ajustes</h2>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-8">
        <SectionTitle>Identidad</SectionTitle>
        <Row
          testid="settings-my-identity"
          icon={<QrCode className="w-5 h-5 text-white" />}
          title="Mi identidad y QR"
          desc="Comparte tu VeilID para que te añadan"
          right={<ChevronRight className="w-4 h-4 text-neutral-600" />}
          onClick={() => navigate("/me")}
        />

        <SectionTitle>Privacidad</SectionTitle>
        <Row
          icon={<EyeOff className="w-5 h-5 text-white" />}
          title="Pantalla de privacidad"
          desc="Difumina la app al pasar a segundo plano"
          right={
            <Toggle
              testid="toggle-privacy-screen"
              checked={settings.privacyScreen}
              onChange={(v) => updateSettings({ privacyScreen: v })}
            />
          }
        />
        <Row
          icon={<Calculator className="w-5 h-5 text-white" />}
          title="Disfraz en Modo Ghost"
          desc="Muestra una calculadora en la pantalla de bloqueo"
          right={
            <Toggle
              testid="toggle-disguise"
              checked={settings.disguise}
              onChange={(v) => updateSettings({ disguise: v })}
            />
          }
        />

        <SectionTitle>Modo Ghost</SectionTitle>
        {pinMode ? (
          <div className="px-4 py-4">
            <p className="text-sm text-neutral-400 mb-3">
              Crea un PIN (4-6 dígitos) para bloquear VeilChat.
            </p>
            <input
              data-testid="pin-setup-input"
              value={pin}
              onChange={(e) =>
                setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              inputMode="numeric"
              placeholder="••••"
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-white text-center text-2xl tracking-[0.5em] font-mono outline-none focus:border-neutral-600 mb-3"
            />
            <div className="flex gap-2">
              <button
                data-testid="pin-save-button"
                onClick={savePin}
                disabled={pin.length < 4}
                className="flex-1 bg-white text-black font-bold rounded-xl py-3 disabled:opacity-50 active:scale-[0.98] transition-all"
              >
                Guardar PIN
              </button>
              <button
                onClick={() => {
                  setPinMode(false);
                  setPin("");
                }}
                className="px-5 bg-neutral-900 border border-neutral-800 rounded-xl text-neutral-400"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <Row
            testid="settings-ghost-pin"
            icon={<Ghost className="w-5 h-5 text-white" />}
            title={hasPin ? "Cambiar / quitar PIN" : "Activar PIN de bloqueo"}
            desc={hasPin ? "El bloqueo está activo" : "Protege la app con un PIN"}
            right={
              hasPin ? (
                <button
                  data-testid="remove-pin-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removePin();
                  }}
                  className="text-xs text-red-400 font-semibold"
                >
                  Quitar
                </button>
              ) : (
                <ChevronRight className="w-4 h-4 text-neutral-600" />
              )
            }
            onClick={() => setPinMode(true)}
          />
        )}

        <SectionTitle>Datos (anti-forense)</SectionTitle>
        <Row
          testid="wipe-conversations-button"
          icon={<Trash2 className="w-5 h-5 text-amber-400" />}
          title="Borrar todas las conversaciones"
          desc="Elimina el historial local de este dispositivo"
          onClick={() => {
            if (window.confirm("¿Borrar todas las conversaciones locales?"))
              wipeConversations();
          }}
        />
        <Row
          testid="wipe-identity-button"
          icon={<Trash2 className="w-5 h-5 text-red-500" />}
          title="Destruir identidad y salir"
          desc="Borra llaves, contactos y mensajes de este dispositivo"
          onClick={() => {
            if (
              window.confirm(
                "Esto eliminará tu identidad de este dispositivo. Necesitarás tu frase de recuperación para volver. ¿Continuar?"
              )
            ) {
              wipeEverything();
              window.location.reload();
            }
          }}
        />

        <SectionTitle>Seguridad</SectionTitle>
        <div className="px-4 py-2 space-y-2 text-xs text-neutral-500">
          <InfoLine icon={<Lock className="w-4 h-4 text-emerald-400" />} text="Cifrado: Curve25519 + XSalsa20-Poly1305 (NaCl box)" />
          <InfoLine icon={<KeyRound className="w-4 h-4 text-emerald-400" />} text="Llaves efímeras por mensaje (forward secrecy)" />
          <InfoLine icon={<ShieldCheck className="w-4 h-4 text-emerald-400" />} text="Firma Ed25519 contra suplantación" />
          <InfoLine icon={<Cpu className="w-4 h-4 text-emerald-400" />} text="Arquitectura zero-knowledge: el servidor solo reenvía cifrado y lo borra tras entregarlo" />
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-widest text-neutral-600 px-4 pt-5 pb-1">
      {children}
    </p>
  );
}

function InfoLine({ icon, text }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5">{icon}</span>
      <span className="leading-snug">{text}</span>
    </div>
  );
}
