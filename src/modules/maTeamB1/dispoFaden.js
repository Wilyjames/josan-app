// B1-r2 · M4 — le pur du fil Disposition (forme de sendDispo, App.jsx MaChat ; quittance n°303).
import { uid, clean } from "../../lib/format.js";
import { schalterAn } from "../../data/backendFlag.js";
import { MITTEILUNG_PRAEFIX } from "../notifications/ereignisse.js";
import { zeileWartet } from "../../lib/storage.js"; import { urteilOderGespeichert } from "../../lib/netzStumm1223.js";   // MA-TELEFON 23.12 (ma:netz_stumm_1223, AUS)

/** Le message que le MA envoie (forme de sendDispo, App.jsx). null si rien à envoyer. */
export function dispoNachricht({ me, name, topic = "allgemein", text, jetzt = new Date(), zitat = null }) {
  const t = clean(text || "");
  if (!t || !me) return null;
  const n = { id: uid(), maId: me.id, name, from: "ma", topic, text: t, ts: jetzt.toISOString(), rd: false, rm: true };
  return zitat && zitat.id ? { ...n, zitat: { id: zitat.id, name: zitat.name || "", text: zitat.text || "" } } : n;   // 09.11 KOMM-12 : la réponse à un message précis
}
/** B1-r4 · M-quittung (C.aud-droits mkfv) : la lecture Dispo se quittance-t-elle MAINTENANT ? Seulement si `quittiert`
 *  (maAnsichtLesequittung(viewAs) : faux en vue empruntée), un maId, et un message de la Dispo encore non lu (rm). */
export function quittungFaellig({ quittiert, maId, msgs }) {
  return !!quittiert && !!maId && (msgs || []).some((m) => m && m.maId === maId && m.from === "dispo" && !m.rm);
}
/** Les messages de la Dispo marqués lus — seulement si la lecture est quittancée. */
export function alsGelesen(msgs, maId, quittiert) {
  if (!quittiert || !maId) return msgs;
  return (msgs || []).some((m) => m.maId === maId && m.from === "dispo" && !m.rm)
    ? (msgs || []).map((m) => (m.maId === maId && m.from === "dispo" ? { ...m, rm: true } : m)) : msgs;
}


// B1-r3 · CH-03 : un Thema qui a SON Abteilung (Lohn, Kraftstoff, Material, LN — ids de CHAT_ABTEILUNGEN) ne part pas
// dans le fil Disposition : il ouvre le fil de cette Abteilung, brouillon prérempli (la cloche part avec l'envoi du fil).
// Allgemein et Problem restent à la Disposition (EINREICHEN_ZIEL : problem → disposition).
export const THEMA_ABTEILUNG = Object.freeze({ lohn: "lohn", kraftstoff: "kraftstoff", material: "material", ln: "ln" });
export const themaAbteilung = (topic) => (Object.prototype.hasOwnProperty.call(THEMA_ABTEILUNG, topic) ? THEMA_ABTEILUNG[topic] : null);

// FIX-TEAM 09.11 · AUDIT DE PARITÉ G1 (A 00:35Z) : modifier / supprimer SON message dans le fil Dispo pendant 30 minutes —
// le geste de l'ancien MaChat (App.jsx 407c22c317 l.21437-21440) : frisch = from "ma" et < 30 min ; OK → { …x, text, edit: ISO } ;
// 🗑 (après confirmation) → retiré de msgs. Au-delà de 30 min : refus, le texte reste dans le champ.
export const AENDERN_FRIST_MS = 30 * 60000;
export const ZU_ALT = "Älter als 30 Minuten — diese Nachricht lässt sich nicht mehr ändern. Dein Text bleibt stehen.";
export const darfAendern = (m, jetzt = new Date()) => !!m && m.from === "ma" && (new Date(jetzt) - new Date(m.ts)) < AENDERN_FRIST_MS;
export function bearbeiten(msgs, id, roh, jetzt = new Date()) {
  const t = clean(roh);
  if (!t) return { ok: false, msgs };
  const m = (msgs || []).find((x) => x && x.id === id);
  if (!darfAendern(m, jetzt)) return { ok: false, grund: ZU_ALT, msgs };
  return { ok: true, msgs: (msgs || []).map((x) => (x && x.id === id ? { ...x, text: t, edit: new Date(jetzt).toISOString() } : x)) };
}
export function loeschen(msgs, id, jetzt = new Date()) {
  const m = (msgs || []).find((x) => x && x.id === id);
  if (!darfAendern(m, jetzt)) return { ok: false, grund: ZU_ALT, msgs };
  return { ok: true, msgs: (msgs || []).filter((x) => !(x && x.id === id)) };
}

// mod-mateam 3 : le verdict d'un geste (modifier, supprimer) se lit sur les messages AFFICHÉS, tout de suite ; l'écriture
// repart de l'état du moment (updater). Avant, le verdict était lu dans l'updater, que React n'exécute pas toujours aussitôt.
export function aendernGeste(msgs, setMsgs, fn) {
  const r = fn(msgs || []);
  if (r.ok) setMsgs((p) => fn(p || []).msgs);
  return r;
}

// rev-mateam (P007-4) : hors ligne, le message est GARDÉ et partira plus tard — le toast ne promet pas « sieht es sofort »
// (texte TRANCHÉ selon la recommandation du parcours 007, délégation de Proprietaire du 10.11). Même forme que GESENDET_AN_STELLE.
export const GESPEICHERT_OFFLINE = "Gespeichert ({thema}) — wird gesendet, sobald wieder Netz da ist";
export const offline = (nav = typeof navigator !== "undefined" ? navigator : null) => !!nav && nav.onLine === false;
// t-mateam · PR-ma-c-02 (11.11) : setMsgs de l'hôte rend le verdict de state:msgs (App.jsx, W1-f).
// Champ vidé et « Gesendet » SEULEMENT après un verdict favorable ; un refus (false) ou une écriture
// qui lève garde le texte (l'hôte a déjà dit « NICHT gespeichert »). `undefined` (palette, banc, hôte
// sans verdict) vaut accepté, comme avant. `sperre` (une ref) : un double toucher n'envoie qu'une fois.
export async function dispoSenden({ n, setMsgs, sperre, nachher }) {
  if (!n || !setMsgs || (sperre && sperre.current)) return false;
  if (sperre) sperre.current = true;
  try {
    let urteil;
    try { urteil = await urteilOderGespeichert(setMsgs((p) => [...(p || []), n]), () => zeileWartet("state:msgs", n.id)); } catch { return false; }
    if (urteil === false) return false;
    nachher();
    return true;
  } finally { if (sperre) sperre.current = false; }
}

// 21.11.2026 · nuit 1121 (M8.ma) — LIRE le fil solde aussi la cloche « Neue Mitteilung » de chaque message lu.
// Avant : la quittance posait `rm:true`, la cloche `mitteilung:<msgId>:ma:<maId>` (ereignisse.js mitteilungNotif) restait
// non lue dans « Für dich » jusqu'à ce que le Mitarbeiter la touche ; le fil de chantier, lui, solde les siennes à la
// lecture (chat/repository.js raeumeFadenGlocken). Interrupteur read_from[DISPO_GLOCKE_SCHALTER] = "an" ; AUS (Standard) :
// l'app d'avant, la cloche n'est pas touchée. Fiche : docs/schalter/team-dispofaden-glocke-gelesen-1121.md.
export const DISPO_GLOCKE_SCHALTER = "team:dispofaden_glocke_gelesen_1121";
export const dispoGlockeAn = () => { try { return schalterAn(DISPO_GLOCKE_SCHALTER); } catch { return false; } };
/** Les cloches NON LUES des messages Dispo affichés dans le fil de ce MA. Mêmes conditions que la quittance (quittiert,
 *  jamais en Nur-Ansicht) ; la cloche d'un message absent du fil, d'un autre type ou d'un autre MA n'est jamais rendue. */
export function fadenGlockenOffen({ an = dispoGlockeAn(), quittiert, nurLesen = false, maId, msgs, liste }) {
  const ich = clean(maId);
  if (!an || !quittiert || nurLesen || !ich || !(liste || []).length) return [];
  const ids = new Set((msgs || []).filter((m) => m && m.maId === maId && m.from === "dispo" && clean(m.id))
    .map((m) => `${MITTEILUNG_PRAEFIX}${clean(m.id)}:ma:${ich}`));
  return (liste || []).filter((n) => n && !n.gelesen_am && ids.has(n.id)).map((n) => n.id);
}
/** RÈGLE DU TRAIN n°1 : le fil n'ATTEND pas la cloche. Chaque markGelesen part en tâche de fond, une fois par cloche et
 *  par montage (`versucht`, un Set) : un refus du serveur ne relance pas l'appel à chaque relecture de la liste. */
export function glockenLesen(ids, markGelesen, versucht = null) {
  if (typeof markGelesen !== "function") return 0;
  let n = 0;
  for (const id of ids || []) {
    if (versucht && versucht.has(id)) continue;
    if (versucht) versucht.add(id);
    n++;
    try { void Promise.resolve(markGelesen(id)).catch(() => {}); } catch { /* la cloche ne retient pas le fil */ }
  }
  return n;
}
