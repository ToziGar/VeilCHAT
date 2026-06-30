// All persistence is local-only. The server never stores plaintext or keys.
const K = {
  identity: "veil_identity",
  contacts: "veil_contacts",
  convos: "veil_convos",
  pin: "veil_pin",
  settings: "veil_settings",
};

function read(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export const store = {
  getIdentity: () => read(K.identity, null),
  setIdentity: (id) => write(K.identity, id),

  getContacts: () => read(K.contacts, []),
  setContacts: (c) => write(K.contacts, c),

  getConvos: () => read(K.convos, {}),
  setConvos: (c) => write(K.convos, c),

  getPin: () => read(K.pin, null),
  setPin: (p) => write(K.pin, p),

  getSettings: () =>
    read(K.settings, { privacyScreen: true, disguise: false, defaultTtl: 0 }),
  setSettings: (s) => write(K.settings, s),

  // Anti-forensic wipe: erase everything locally.
  wipeAll: () => {
    Object.values(K).forEach((k) => localStorage.removeItem(k));
  },
  wipeConversations: () => {
    write(K.convos, {});
  },
};
