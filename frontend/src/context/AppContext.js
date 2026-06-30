import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import { store } from "@/lib/storage";
import { api } from "@/lib/api";
import {
  generateIdentity,
  importRecovery,
  encryptMessage,
  decryptMessage,
  signCiphertext,
  verifyCiphertext,
} from "@/lib/crypto";

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export function AppProvider({ children }) {
  const [identity, setIdentity] = useState(() => store.getIdentity());
  const [contacts, setContacts] = useState(() => store.getContacts());
  const [convos, setConvos] = useState(() => store.getConvos());
  const [settings, setSettings] = useState(() => store.getSettings());
  const [locked, setLocked] = useState(() => !!store.getPin());
  const identityRef = useRef(identity);
  identityRef.current = identity;

  // ---------- Identity ----------
  // Generate + register, persist to local storage, but DO NOT activate the
  // session yet: the user must first see and save their recovery phrase.
  const createIdentity = useCallback(async (handle) => {
    const id = generateIdentity(handle);
    await api.register(id);
    store.setIdentity(id);
    return id;
  }, []);

  const restoreIdentity = useCallback(async (phrase, handle) => {
    const id = importRecovery(phrase, handle);
    await api.register(id);
    store.setIdentity(id);
    setIdentity(id);
    return id;
  }, []);

  // ---------- Contacts ----------
  const persistContacts = (next) => {
    setContacts(next);
    store.setContacts(next);
  };

  const addContact = useCallback(
    async ({ handle, veil_id }) => {
      const remote = handle
        ? await api.resolveByHandle(handle)
        : await api.resolveById(veil_id);
      const existing = store.getContacts();
      if (existing.find((c) => c.veil_id === remote.veil_id)) {
        return remote;
      }
      const next = [...existing, remote];
      persistContacts(next);
      return remote;
    },
    []
  );

  const ensureContact = useCallback(async (veil_id) => {
    const existing = store.getContacts();
    const found = existing.find((c) => c.veil_id === veil_id);
    if (found) return found;
    try {
      const remote = await api.resolveById(veil_id);
      const next = [...existing, remote];
      persistContacts(next);
      return remote;
    } catch {
      return null;
    }
  }, []);

  // ---------- Conversations ----------
  const appendMessage = (contactId, msg) => {
    setConvos((prev) => {
      const list = prev[contactId] ? [...prev[contactId]] : [];
      list.push(msg);
      const next = { ...prev, [contactId]: list };
      store.setConvos(next);
      return next;
    });
  };

  const sendMessage = useCallback(async (contact, text, ttlSeconds = 0) => {
    const me = identityRef.current;
    const enc = encryptMessage(text, contact.box_public_key);
    const signature = signCiphertext(enc.ciphertext, me.sign_secret_key);
    const envelope = {
      sender_id: me.veil_id,
      recipient_id: contact.veil_id,
      ephemeral_pub: enc.ephemeral_pub,
      nonce: enc.nonce,
      ciphertext: enc.ciphertext,
      signature,
      ttl_seconds: ttlSeconds,
    };
    await api.send(envelope);
    const now = Date.now();
    appendMessage(contact.veil_id, {
      id: `${now}-${Math.random().toString(36).slice(2)}`,
      dir: "out",
      text,
      ts: now,
      ttl: ttlSeconds,
      expiresAt: ttlSeconds ? now + ttlSeconds * 1000 : null,
      verified: true,
    });
  }, []);

  // ---------- Inbox polling ----------
  const poll = useCallback(async () => {
    const me = identityRef.current;
    if (!me) return;
    let items;
    try {
      items = await api.inbox(me.veil_id);
    } catch {
      return;
    }
    for (const env of items) {
      const plain = decryptMessage(env, me.box_secret_key);
      if (plain === null) continue;
      const sender = await ensureContact(env.sender_id);
      let verified = false;
      if (sender) {
        verified = verifyCiphertext(
          env.ciphertext,
          env.signature,
          sender.sign_public_key
        );
      }
      const now = Date.now();
      appendMessage(env.sender_id, {
        id: env.id,
        dir: "in",
        text: plain,
        ts: now,
        ttl: env.ttl_seconds,
        expiresAt: env.ttl_seconds ? now + env.ttl_seconds * 1000 : null,
        verified,
      });
    }
  }, [ensureContact]);

  useEffect(() => {
    if (!identity) return;
    poll();
    const t = setInterval(poll, 3000);
    return () => clearInterval(t);
  }, [identity, poll]);

  // ---------- Self-destruct sweeper ----------
  useEffect(() => {
    const t = setInterval(() => {
      const now = Date.now();
      setConvos((prev) => {
        let changed = false;
        const next = {};
        for (const [cid, list] of Object.entries(prev)) {
          const filtered = list.filter(
            (m) => !m.expiresAt || m.expiresAt > now
          );
          if (filtered.length !== list.length) changed = true;
          next[cid] = filtered;
        }
        if (changed) store.setConvos(next);
        return changed ? next : prev;
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  // ---------- Settings / Ghost mode ----------
  const updateSettings = useCallback((patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      store.setSettings(next);
      return next;
    });
  }, []);

  const setupPin = useCallback((pin) => {
    store.setPin(pin);
    setLocked(false);
  }, []);

  const removePin = useCallback(() => {
    store.setPin(null);
    setLocked(false);
  }, []);

  const lock = useCallback(() => {
    if (store.getPin()) setLocked(true);
  }, []);

  const unlock = useCallback((pin) => {
    if (store.getPin() === pin) {
      setLocked(false);
      return true;
    }
    return false;
  }, []);

  const hasPin = !!store.getPin();

  const wipeEverything = useCallback(() => {
    store.wipeAll();
    setIdentity(null);
    setContacts([]);
    setConvos({});
    setSettings(store.getSettings());
    setLocked(false);
  }, []);

  const value = {
    identity,
    contacts,
    convos,
    settings,
    locked,
    hasPin,
    createIdentity,
    restoreIdentity,
    addContact,
    sendMessage,
    updateSettings,
    setupPin,
    removePin,
    lock,
    unlock,
    wipeEverything,
    wipeConversations: () => {
      store.wipeConversations();
      setConvos({});
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
