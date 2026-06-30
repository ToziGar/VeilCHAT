import nacl from "tweetnacl";
import naclUtil from "tweetnacl-util";
import bs58 from "bs58";

const { encodeBase64, decodeBase64, decodeUTF8, encodeUTF8 } = naclUtil;

export const b64 = { enc: encodeBase64, dec: decodeBase64 };

// Generate a full cryptographic identity: an X25519 box keypair for
// encryption and an Ed25519 sign keypair for message authentication.
export function generateIdentity(handle) {
  const box = nacl.box.keyPair();
  const sign = nacl.sign.keyPair();
  const veil_id = bs58.encode(box.publicKey);
  return {
    handle,
    veil_id,
    box_public_key: encodeBase64(box.publicKey),
    box_secret_key: encodeBase64(box.secretKey),
    sign_public_key: encodeBase64(sign.publicKey),
    sign_secret_key: encodeBase64(sign.secretKey),
  };
}

// A recovery phrase is the raw secret material (96 bytes) encoded as bs58.
// It never leaves the device unless the user explicitly exports it.
export function exportRecovery(identity) {
  const boxSec = decodeBase64(identity.box_secret_key); // 32
  const signSec = decodeBase64(identity.sign_secret_key); // 64
  const combined = new Uint8Array(boxSec.length + signSec.length);
  combined.set(boxSec, 0);
  combined.set(signSec, boxSec.length);
  return bs58.encode(combined);
}

export function importRecovery(phrase, handle) {
  const combined = bs58.decode(phrase.trim());
  const boxSec = combined.slice(0, 32);
  const signSec = combined.slice(32, 96);
  const box = nacl.box.keyPair.fromSecretKey(boxSec);
  const sign = nacl.sign.keyPair.fromSecretKey(signSec);
  return {
    handle: handle || "",
    veil_id: bs58.encode(box.publicKey),
    box_public_key: encodeBase64(box.publicKey),
    box_secret_key: encodeBase64(box.secretKey),
    sign_public_key: encodeBase64(sign.publicKey),
    sign_secret_key: encodeBase64(sign.secretKey),
  };
}

// Encrypt using a FRESH ephemeral keypair per message (forward secrecy:
// the ephemeral secret is discarded immediately, so a future compromise of
// the sender's long-term key cannot decrypt past outgoing messages).
export function encryptMessage(plaintext, recipientBoxPubB64) {
  const ephemeral = nacl.box.keyPair();
  const nonce = nacl.randomBytes(nacl.box.nonceLength);
  const recipientPub = decodeBase64(recipientBoxPubB64);
  const cipher = nacl.box(
    decodeUTF8(plaintext),
    nonce,
    recipientPub,
    ephemeral.secretKey
  );
  return {
    ephemeral_pub: encodeBase64(ephemeral.publicKey),
    nonce: encodeBase64(nonce),
    ciphertext: encodeBase64(cipher),
  };
}

export function signCiphertext(ciphertextB64, signSecretB64) {
  const sig = nacl.sign.detached(
    decodeBase64(ciphertextB64),
    decodeBase64(signSecretB64)
  );
  return encodeBase64(sig);
}

export function verifyCiphertext(ciphertextB64, signatureB64, signPubB64) {
  try {
    return nacl.sign.detached.verify(
      decodeBase64(ciphertextB64),
      decodeBase64(signatureB64),
      decodeBase64(signPubB64)
    );
  } catch {
    return false;
  }
}

export function decryptMessage(env, myBoxSecretB64) {
  try {
    const plain = nacl.box.open(
      decodeBase64(env.ciphertext),
      decodeBase64(env.nonce),
      decodeBase64(env.ephemeral_pub),
      decodeBase64(myBoxSecretB64)
    );
    if (!plain) return null;
    return encodeUTF8(plain);
  } catch {
    return null;
  }
}

// Safety number: a stable fingerprint of both parties' public keys used to
// detect man-in-the-middle attacks (compared in person / by QR).
export function safetyNumber(pubA_b64, pubB_b64) {
  const pair = [pubA_b64, pubB_b64].sort().join("");
  const hash = nacl.hash(decodeUTF8(pair)); // SHA-512, 64 bytes
  let digits = "";
  for (let i = 0; i < 30; i++) {
    digits += (hash[i] % 10).toString();
  }
  return digits.match(/.{1,5}/g).join(" ");
}
