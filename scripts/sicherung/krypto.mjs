// =============================================================================
// T18 · chiffrement de la copie hors de la base (AES-256-GCM, gzip avant).
// La clé n'est JAMAIS dans le dépôt : variable d'environnement
// SICHERUNG_SCHLUESSEL = 32 octets en base64 (secret de l'environnement qui
// exporte ; une copie hors ligne chez le propriétaire, sinon pas de restauration).
// Format : "JOSAN-SICHERUNG-1" (17 o, aussi en AAD) | iv 12 o | tag 16 o | chiffré.
// =============================================================================
import { createCipheriv, createDecipheriv, randomBytes, createHash } from "node:crypto";
import { gzipSync, gunzipSync } from "node:zlib";

export const KOPF = Buffer.from("JOSAN-SICHERUNG-1", "utf8");
export const SCHLUESSEL_ENV = "SICHERUNG_SCHLUESSEL";

export function schluesselAus(wert = process.env[SCHLUESSEL_ENV]) {
  if (!wert) throw new Error(`T18: ${SCHLUESSEL_ENV} fehlt (32 Byte, base64) — kein Export, keine Wiederherstellung ohne Schlüssel`);
  const k = Buffer.from(wert, "base64");
  if (k.length !== 32) throw new Error(`T18: ${SCHLUESSEL_ENV} muss 32 Byte (base64) sein, nicht ${k.length}`);
  return k;
}

export function verschluesseln(klartext, schluessel) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", schluessel, iv);
  c.setAAD(KOPF);
  const chiffre = Buffer.concat([c.update(gzipSync(Buffer.from(klartext))), c.final()]);
  return Buffer.concat([KOPF, iv, c.getAuthTag(), chiffre]);
}

export function entschluesseln(datei, schluessel) {
  if (datei.length < KOPF.length + 28 || !datei.subarray(0, KOPF.length).equals(KOPF)) {
    throw new Error("T18: keine JOSAN-Sicherung (Kopf fehlt)");
  }
  const iv = datei.subarray(KOPF.length, KOPF.length + 12);
  const tag = datei.subarray(KOPF.length + 12, KOPF.length + 28);
  const d = createDecipheriv("aes-256-gcm", schluessel, iv);
  d.setAAD(KOPF);
  d.setAuthTag(tag);
  return gunzipSync(Buffer.concat([d.update(datei.subarray(KOPF.length + 28)), d.final()])).toString("utf8");
}

export const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
