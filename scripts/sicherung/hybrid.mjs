// =============================================================================
// T18 (C) · chiffrement HYBRIDE à clé publique (décision du propriétaire, 14:08Z).
// Le Worker qui chiffre la nuit ne détient que la clé PUBLIQUE : il ne peut pas relire les copies
// qu'il produit. La clé PRIVÉE reste hors ligne chez le propriétaire (schluesselpaar.mjs la crée).
// WebCrypto seulement (globalThis.crypto.subtle, CompressionStream) : le même code tourne dans le
// Worker Cloudflare et dans Node ≥ 20 (wiederherstellen.mjs). Aucune dépendance, aucun import node:.
//
// Format « JOSAN-SICHERUNG-2 » :
//   KOPF (17 o, aussi en AAD) | n (2 o, big-endian) | clé AES enveloppée par RSA-OAEP-SHA-256 (n o)
//   | iv (12 o) | AES-256-GCM( gzip(texte) ) avec l'étiquette de 16 o à la fin.
// Une clé AES neuve par copie. RSA 4096 bits, e = 65537.
// =============================================================================
const subtle = globalThis.crypto.subtle;
export const KOPF2 = new TextEncoder().encode("JOSAN-SICHERUNG-2");
const RSA = { name: "RSA-OAEP", hash: "SHA-256" };

const gleich = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
export const istHybrid = (datei) => datei.length > KOPF2.length && gleich(datei.subarray(0, KOPF2.length), KOPF2);

async function durch(bytes, strom) {
  const s = new Blob([bytes]).stream().pipeThrough(strom);
  return new Uint8Array(await new Response(s).arrayBuffer());
}
export const gzip = (b) => durch(b, new CompressionStream("gzip"));
export const gunzip = (b) => durch(b, new DecompressionStream("gzip"));

export async function sha256Hex(bytes) {
  const h = new Uint8Array(await subtle.digest("SHA-256", bytes));
  return [...h].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** La paire du propriétaire, en JWK : { oeffentlich, privat }. */
export async function schluesselpaarErzeugen() {
  const p = await subtle.generateKey({ ...RSA, modulusLength: 4096, publicExponent: new Uint8Array([1, 0, 1]) }, true, ["encrypt", "decrypt"]);
  return { oeffentlich: await subtle.exportKey("jwk", p.publicKey), privat: await subtle.exportKey("jwk", p.privateKey) };
}

export function jwkPruefen(jwk, privat) {
  if (!jwk || jwk.kty !== "RSA" || !jwk.n || !jwk.e) throw new Error("T18: Schlüssel ist kein RSA-JWK");
  if (!privat && jwk.d) throw new Error("T18: SICHERUNG_OEFFENTLICH enthält einen PRIVATEN Schlüssel — der gehört offline zum Inhaber, nie in den Worker");
  if (privat && !jwk.d) throw new Error("T18: privater Schlüssel erwartet (JWK mit d)");
  if (Math.ceil((jwk.n.length * 6) / 8) < 500) throw new Error("T18: RSA-Schlüssel kürzer als 4096 Bit");
}

/** texte (string ou octets) → copie chiffrée (Uint8Array). Seule la clé PUBLIQUE est nécessaire. */
export async function hybridVerschluesseln(klartext, oeffentlichJwk) {
  jwkPruefen(oeffentlichJwk, false);
  const pub = await subtle.importKey("jwk", { kty: oeffentlichJwk.kty, n: oeffentlichJwk.n, e: oeffentlichJwk.e, alg: "RSA-OAEP-256", ext: true }, RSA, false, ["encrypt"]);
  const aes = await subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt"]);
  const roh = new Uint8Array(await subtle.exportKey("raw", aes));
  const umschlag = new Uint8Array(await subtle.encrypt(RSA, pub, roh));
  roh.fill(0);
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const daten = typeof klartext === "string" ? new TextEncoder().encode(klartext) : klartext;
  const chiffre = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv, additionalData: KOPF2 }, aes, await gzip(daten)));
  const aus = new Uint8Array(KOPF2.length + 2 + umschlag.length + 12 + chiffre.length);
  let o = 0;
  aus.set(KOPF2, o); o += KOPF2.length;
  aus[o++] = umschlag.length >> 8; aus[o++] = umschlag.length & 255;
  aus.set(umschlag, o); o += umschlag.length;
  aus.set(iv, o); o += 12;
  aus.set(chiffre, o);
  return aus;
}

/** copie chiffrée → texte (string). Il faut la clé PRIVÉE (hors ligne). */
export async function hybridEntschluesseln(datei, privatJwk) {
  if (!istHybrid(datei)) throw new Error("T18: keine JOSAN-Sicherung v2 (Kopf fehlt)");
  jwkPruefen(privatJwk, true);
  let o = KOPF2.length;
  const n = (datei[o] << 8) | datei[o + 1]; o += 2;
  if (datei.length < o + n + 12 + 16) throw new Error("T18: Sicherung v2 abgeschnitten");
  const umschlag = datei.subarray(o, o + n); o += n;
  const iv = datei.subarray(o, o + 12); o += 12;
  const priv = await subtle.importKey("jwk", { ...privatJwk, alg: "RSA-OAEP-256", key_ops: ["decrypt"] }, RSA, false, ["decrypt"]);
  const roh = new Uint8Array(await subtle.decrypt(RSA, priv, umschlag));
  const aes = await subtle.importKey("raw", roh, { name: "AES-GCM" }, false, ["decrypt"]);
  roh.fill(0);
  const gz = new Uint8Array(await subtle.decrypt({ name: "AES-GCM", iv, additionalData: KOPF2 }, aes, datei.subarray(o)));
  return new TextDecoder().decode(await gunzip(gz));
}
