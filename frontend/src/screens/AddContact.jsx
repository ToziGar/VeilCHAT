import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { ChevronLeft, UserPlus, Search } from "lucide-react";

export default function AddContact() {
  const { addContact } = useApp();
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    const v = value.trim();
    if (!v) return;
    setLoading(true);
    setError("");
    try {
      // Heuristic: long base58 with no separators -> VeilID, else handle.
      const looksLikeId = v.length > 30 && !v.includes(" ");
      const contact = looksLikeId
        ? await addContact({ veil_id: v })
        : await addContact({ handle: v.toLowerCase() });
      navigate(`/chat/${contact.veil_id}`);
    } catch (e) {
      setError(
        e?.response?.status === 404
          ? "No se encontró ninguna identidad con ese dato"
          : "No se pudo añadir el contacto"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center gap-2 px-2 py-3 border-b border-neutral-900 sticky top-0 bg-black z-10">
        <button
          data-testid="add-back-button"
          onClick={() => navigate("/")}
          className="p-2 rounded-full hover:bg-neutral-800 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-bold">Añadir contacto</h2>
      </header>

      <div className="flex-1 px-6 py-8 veil-rise">
        <div className="w-14 h-14 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center mb-5">
          <UserPlus className="w-7 h-7 text-white" />
        </div>
        <p className="text-neutral-400 text-sm mb-6 leading-relaxed">
          Introduce el <span className="text-white">alias</span> o el{" "}
          <span className="text-white">VeilID</span> (llave pública) de la
          persona con la que quieres hablar.
        </p>

        <label className="text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-2 block">
          Alias o VeilID
        </label>
        <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 rounded-xl px-3 focus-within:border-neutral-600">
          <Search className="w-4 h-4 text-neutral-500" />
          <input
            data-testid="add-contact-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="fantasma_azul"
            className="flex-1 bg-transparent py-3 text-white placeholder-neutral-600 outline-none font-mono text-sm"
          />
        </div>

        {error && (
          <p data-testid="add-contact-error" className="text-red-500 text-sm mt-4">
            {error}
          </p>
        )}

        <button
          data-testid="add-contact-submit"
          disabled={loading || !value.trim()}
          onClick={submit}
          className="w-full mt-8 bg-white text-black font-bold rounded-xl py-3.5 hover:bg-neutral-200 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          {loading ? "Buscando…" : "Añadir y abrir chat"}
        </button>
      </div>
    </div>
  );
}
