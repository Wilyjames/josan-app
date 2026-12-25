// ============================================================
//  09.11.2026 · KOMM-12 — Proprietaire : « on doit avoir la liste de tous les Mitarbeiter dans Team côté Dispo, on doit pouvoir
//  écrire à n'importe quel Mitarbeiter ; Neue Nachricht doit montrer n'importe quel Mitarbeiter ».
//  Pur. Le fil Dispo ↔ Mitarbeiter est CELUI de l'ancien écran « Nachrichten » (MsgsView, App.jsx) : les `msgs` de l'app
//  ({ maId, from: "dispo"|"ma", topic, text, ts, rd, rm }), lus par le Mitarbeiter dans Team › « Disposition ».
//  Mêmes portes : un profil ne voit et n'écrit que SES thèmes (ROLE_TOPICS / themenVon, passés en `themen`) — aucun droit neuf.
// ============================================================
import { TOPICS, msgTopic } from "../../../lib/roles.js";

/** L'id de ligne Team d'un Mitarbeiter, et l'inverse. */
export const maZeilenId = (maId) => "ma:" + String(maId || "");
export const maIdAus = (id) => (String(id || "").startsWith("ma:") ? String(id).slice(3) : "");

/** Les thèmes permis : `[]` = aucun (≠ « tous ») ; non-tableau = tous (même règle que MsgsView). */
export const erlaubteThemen = (themen) => (Array.isArray(themen) ? themen : Object.keys(TOPICS));

/** Le fil d'un Mitarbeiter, trié, limité aux thèmes permis. */
export function maFaden(msgs, maId, themen) {
  const t = erlaubteThemen(themen);
  return (Array.isArray(msgs) ? msgs : []).filter((m) => m && m.maId === maId && t.includes(msgTopic(m)))
    .slice().sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")));
}

/** HOTFIX 09.11 (Proprietaire, via A) : un message AUTOMATIQUE du système dans le fil d'un Mitarbeiter — sans auteur humain.
 *  Les messages écrits par la Dispo portent `von` (MaFaden, MsgsView) ; ceux que le système pose n'en ont pas (plan de la
 *  semaine, relance du Wochenplan, décision d'Antrag), ou portent leur marque : avis d'absence (`abw:…`), relance LN (« 📄 »),
 *  drapeau `auto`/`system`, plan (`planTag`). Ce que le Mitarbeiter écrit est toujours humain. Rien n'est effacé : le fil les montre. */
export function istAutomatisch(m) {
  if (!m) return false;
  const tx = String(m.text || "").trim();
  // HOTFIX 09.11 (capture de Proprietaire, 21:53) : « ✋ ABSAGE · Lohr Am Main · Freitag … » — le geste « Absagen » du Mitarbeiter
  //  écrit ce texte tout seul (maDesign2/plan/planGesten.js, App.jsx) : un avis, pas une conversation. Le 🚨 NOTFALL reste visible.
  if (m.from === "ma") return /^✋\s*ABSAGE\b/.test(tx);
  // les décisions posées par le système (« ✅ Mitarbeitergespräch — genehmigt », « ❌ … — abgelehnt », « ↩ … — storniert »,
  //  « ⏳ … », LN « ✅ … geprüft … — danke! ») : la forme d'un avis, même sous un ancien id ou avec un `von`
  if (/^(✅|❌|⏳|↩️?)\s/.test(tx) && tx.includes(" — ")) return true;
  if (m.auto || m.system || m.automatisch || m.planTag) return true;
  if (String(m.id || "").startsWith("abw:")) return true;
  if (m.topic === "antrag") return true;
  if (m.topic === "ln" && /^📄/.test(String(m.text || "").trim())) return true;
  return !String(m.von || "").trim();
}

/** Les lignes Team : un Mitarbeiter par fil qui a au moins un message visible ÉCRIT PAR UN HUMAIN (aperçu et compteur sans les automatiques). → [{ ma, letzte, u }] */
export function maFaedenListe(mitarbeiter, msgs, themen) {
  const t = erlaubteThemen(themen);
  const je = new Map();
  for (const m of Array.isArray(msgs) ? msgs : []) {
    if (!m || !m.maId || !t.includes(msgTopic(m)) || istAutomatisch(m)) continue;
    const e = je.get(m.maId) || { letzte: null, u: 0 };
    if (!e.letzte || String(m.ts || "") > String(e.letzte.ts || "")) e.letzte = m;
    if (m.from === "ma" && !m.rd) e.u += 1;
    je.set(m.maId, e);
  }
  const mas = Array.isArray(mitarbeiter) ? mitarbeiter : [];
  return [...je.entries()].map(([id, e]) => ({ ma: mas.find((x) => x && x.id === id) || { id, name: (e.letzte && e.letzte.name) || id }, ...e }));
}

/** P047-F2 (11.11) : où mène une cible {view:"msgs"} ? Dans Team › Chats dès qu'un fil de Mitarbeiter (thèmes permis, écrit par un humain)
 *  porte un message non lu — c'est là que le message vit depuis KOMM-12 ; sinon la cible garde son ancien écran (Team › Anfragen). */
export function msgsZielInChats(maFaeden) {
  return Array.isArray(maFaeden) && maFaeden.some((f) => f && f.u > 0);
}

/** Le message Dispo → Mitarbeiter, à la forme exacte de MsgsView. */
export function maNachricht({ ma, text, topic, von, id, jetzt = new Date(), zitat = null, anhang = null }) {
  const m = { ...(anhang ? { anhang } : {}),   // Z3 25.12. : { id, name, mime, groesse } ; les octets vivent dans team_gruppen_anhaenge (« ma:<id> »)
    id, maId: ma.id, name: ma.name || "", from: "dispo", von: von || "Disposition", topic: topic || "allgemein", text, ts: jetzt.toISOString(), rd: true, rm: false };
  return zitat && zitat.id ? { ...m, zitat: { id: zitat.id, name: zitat.name || "", text: zitat.text || "" } } : m;   // 09.11 : la réponse à un message précis
}

/** Lire le fil : les messages du Mitarbeiter (thèmes permis) passent à rd:true. Rend la même liste si rien ne change. */
export function maGelesen(msgs, maId, themen) {
  const t = erlaubteThemen(themen);
  const offen = (m) => m && m.maId === maId && m.from === "ma" && !m.rd && t.includes(msgTopic(m));
  const liste = Array.isArray(msgs) ? msgs : [];
  return liste.some(offen) ? liste.map((m) => (offen(m) ? { ...m, rd: true } : m)) : liste;
}

/** Recherche dans l'annuaire des Mitarbeiter (Neuer Chat). */
export function maSuche(mitarbeiter, q) {
  const s = String(q || "").trim().toLowerCase();
  return (Array.isArray(mitarbeiter) ? mitarbeiter : []).filter((m) => m && m.id && m.name && (!s || String(m.name).toLowerCase().includes(s)))
    .slice().sort((a, b) => String(a.name).localeCompare(String(b.name), "de"));
}

// 11.11 · PR-dispo-c-07 (M2.p-dispo-c) : les gestes du fil passent une FONCTION à `setMsgs` — l'app l'applique sur sa valeur fraîche
// (frischerWert, App.jsx), jamais sur l'image du rendu : un message arrivé entre-temps (autre Disponent, le Mitarbeiter) survit.
/** L'envoi : ajoute `m` à la liste fraîche ; rejoué (même id déjà là), rend la liste telle quelle. */
export const maAnhaengen = (m) => (frisch) => {
  const liste = Array.isArray(frisch) ? frisch : [];
  return m && liste.some((x) => x && x.id === m.id) ? liste : [...liste, m];
};
/** Le « lu » à l'ouverture du fil, sur la liste fraîche. */
export const maGelesenAuf = (maId, themen) => (frisch) => maGelesen(frisch, maId, themen);
