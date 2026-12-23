// ============================================================
//  23.12.2026 · A5-MITTEILUNGEN — UN MESSAGE D'UN MITARBEITER À LA DISPOSITION SONNE AU BUREAU.
//  Décidé (DECISIONS-1223, COORD4 sur délégation du Chef) : cloche à l'Einsatzleiter responsable de sa Baustelle, à défaut à
//  l'Einsatzleitung. Le fil Disposition ne nomme aucune Baustelle et le plan ne nomme aucun Einsatzleiter par Baustelle : la cloche va
//  donc à l'Einsatzleitung. Un message dont le Thema n'est pas lisible par elle (ROLE_TOPICS : Lohn, Kraftstoff, Material, LN) va au
//  service de ce Thema, sinon la cloche montrerait un texte que la personne n'a pas le droit de lire.
//  Qui la ferme : ouvrir le fil au bureau (il passe lu pour tous) ou supprimer le message. Clé `glocke:ma_nachricht_buero_1223`,
//  éteinte : aucune cloche, comme avant. Fiche : docs/schalter/glocke-ma-nachricht-buero-1223.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { ROLE_TOPICS } from "../../lib/roles.js";
import { chatVorschau, CHAT_NACHRICHT_TYP } from "./ereignisse.js";

export const MA_NACHRICHT_SCHALTER = "glocke:ma_nachricht_buero_1223";
export const maNachrichtGlockeAn = () => { try { return schalterAn(MA_NACHRICHT_SCHALTER) === true; } catch { return false; } };
export const MA_NACHRICHT_PRAEFIX = "ma-nachricht:";
const THEMA_STELLE = Object.freeze({ lohn: "lohn", kraftstoff: "kraftstoff", material: "material", ln: "lnb" });
const txt = (x) => String(x ?? "").trim();

export function maNachrichtStelle(topic) {
  const t = txt(topic) || "allgemein";
  return (ROLE_TOPICS.einsatzleiter || []).includes(t) ? "einsatzleiter" : THEMA_STELLE[t] || "einsatzleiter";
}
export const maNachrichtGlockenId = (m) => `${MA_NACHRICHT_PRAEFIX}${txt(m && m.id)}:dispo:${maNachrichtStelle(m && m.topic)}`;

/** La cloche d'un message du fil Disposition écrit par le Mitarbeiter, ou null. Pur. */
export function maNachrichtNotif(m) {
  const text = chatVorschau(m && m.text);
  if (!m || m.from !== "ma" || !txt(m.id) || !txt(m.maId) || !text) return null;
  return { id: maNachrichtGlockenId(m), an: "dispo:" + maNachrichtStelle(m.topic), typ: CHAT_NACHRICHT_TYP, prioritaet: "wichtig",
    titel: `Neue Nachricht: ${txt(m.name) || "Mitarbeiter"}`, text, ziel: { view: "msgs", konvId: "ma:" + txt(m.maId) } };
}

const still = (p) => p.catch((e) => console.warn("[notifications] Nachricht eines Mitarbeiters", e && e.message));
const tor = async () => (await import("./repository.js")).notificationsRepository;
/** Après un message accepté : jamais d'attente pour la personne, un message écrit ne se dé-écrit pas. */
export function maNachrichtLaeuten(m, { an = maNachrichtGlockeAn(), repo = tor } = {}) {
  const n = an ? maNachrichtNotif(m) : null;
  return n ? still((async () => (await repo()).sendeAlle([n]))()) : null;
}
/** Le fil vient d'être lu au bureau, ou le message supprimé : ses cloches tombent, chez tout le monde. */
export function maNachrichtWeg(nachrichten, { an = maNachrichtGlockeAn(), repo = tor } = {}) {
  const ids = an ? (nachrichten || []).filter((m) => m && m.from === "ma" && m.id).map(maNachrichtGlockenId) : [];
  return ids.length ? still((async () => (await repo()).zurueckziehenAlle(ids))()) : null;
}
