import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Ghost, Delete, Calculator } from "lucide-react";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

export default function GhostLock() {
  const { unlock, settings } = useApp();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const disguise = settings.disguise;

  const press = (k) => {
    setError(false);
    if (k === "del") {
      setPin((p) => p.slice(0, -1));
      return;
    }
    const next = (pin + k).slice(0, 6);
    setPin(next);
    if (next.length === 6) {
      setTimeout(() => {
        if (!unlock(next)) {
          setError(true);
          setPin("");
        }
      }, 120);
    }
  };

  return (
    <div
      data-testid="ghost-lock-screen"
      className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center px-8 veil-rise"
    >
      <div className="flex flex-col items-center mb-10">
        {disguise ? (
          <>
            <Calculator className="w-12 h-12 text-neutral-500 mb-3" />
            <p className="text-neutral-500 text-sm font-mono">Calculadora</p>
          </>
        ) : (
          <>
            <Ghost className="w-12 h-12 text-white mb-3" />
            <h2 className="text-xl font-bold tracking-tight">Modo Ghost</h2>
            <p className="text-neutral-500 text-sm mt-1">
              Introduce tu PIN para desbloquear
            </p>
          </>
        )}
      </div>

      <div className="flex gap-3 mb-12" data-testid="pin-dots">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className={`w-3.5 h-3.5 rounded-full border-2 transition-colors ${
              i < pin.length
                ? "bg-white border-white"
                : error
                ? "border-red-500"
                : "border-neutral-700"
            }`}
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-5 max-w-[260px] mx-auto">
        {KEYS.map((k, idx) =>
          k === "" ? (
            <div key={idx} />
          ) : (
            <button
              key={idx}
              data-testid={`pin-key-${k}`}
              onClick={() => press(k)}
              className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-medium text-white hover:bg-neutral-800 active:bg-neutral-700 transition-colors mx-auto"
            >
              {k === "del" ? <Delete className="w-6 h-6" /> : k}
            </button>
          )
        )}
      </div>
    </div>
  );
}
