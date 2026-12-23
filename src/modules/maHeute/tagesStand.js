// ============================================================
//  MA-1 · 23.12.2026 — UN SEUL « VOR ORT » POUR LES TROIS ÉCRANS DU MITARBEITER.
//
//  Heute et Team écrivent le Check-in (state:sonstige_antraege.checkins), le Plan écrit la présence (state:anwesen).
//  Chaque écran ne relisait que la sienne : « Vor Ort » dit au Plan, et Heute redemandait « Ich bin vor Ort ».
//  Ici on LIT les deux, on n'écrit rien : state:anwesen entre dans le Zeitbefund, un Check-in n'a pas à y entrer.
//  Bancs : __tests__/ma1-tagesstand-1223.test.jsx
// ============================================================
import { anwesenGehoertZu } from "../zeitbefund/adapter.js"; import { gleicherName } from "../../lib/format.js";

const STAENDE = new Set(["unterwegs", "vorort", "feierabend"]);
const ms = (x) => { const t = x ? new Date(x).getTime() : NaN; return Number.isFinite(t) ? t : null; };

/** L'état du jour de CETTE Schicht. `anw` : sa ligne de state:anwesen ; `checkin` : son Check-in.
 *  → { st, ts, checkin } ou null. Le Check-in l'emporte sur rien ou sur un « unterwegs » d'avant lui. */
export function tagesStand({ anw = null, checkin = null } = {}) {
  const a = anw && typeof anw === "object" && STAENDE.has(anw.st) ? anw : null;
  if (!checkin) return a ? { st: a.st, ts: a.ts || null, checkin: null } : null;
  const vor = !a || (a.st === "unterwegs" && (ms(a.ts) == null || ms(checkin.am) == null || ms(a.ts) <= ms(checkin.am)));
  return vor ? { st: "vorort", ts: checkin.am || null, checkin } : { st: a.st, ts: a.ts || null, checkin };
}

/** La ligne de state:anwesen de cette Schicht, seulement si elle est à cette personne. `e` : { id, name, maId }. */
export function anwesenZeile(anwesen, e) {
  const roh = anwesen && e && e.id ? anwesen[e.id] : null;
  return roh && typeof roh === "object" && anwesenGehoertZu(roh, e) ? roh : null;
}

/** La même ligne, cherchée par la case (semaine, bloc, jour) : Team ne connaît pas le numéro de poste. Une ligne qu'il a
 *  écrite comme Sakra pour un collègue (`von: "sakra"`) n'est pas la sienne. */
export function anwesenDerSchicht(anwesen, { weekTag = "", block = null, tag = null, name = "" } = {}) {
  const kopf = `${weekTag}_${block}_${tag}_`;
  for (const [k, z] of Object.entries(anwesen || {})) if (k.startsWith(kopf) && z && typeof z === "object" && z.von !== "sakra" && gleicherName(z.name, name)) return z;
  return null;
}

/** Team n'a pas state:anwesen : il lit la dernière copie que le Plan ou Heute avait sous les yeux, pour le même compte. */
let letzte = { maId: "", anwesen: null };
export function anwesenMerken(maId, anwesen) { if (maId && anwesen && typeof anwesen === "object") letzte = { maId: String(maId), anwesen }; }
export const anwesenGemerkt = (maId) => (maId && letzte.maId === String(maId) ? letzte.anwesen : null);

/** Le début du message « Ich kann doch kommen » (planGesten.js#dochKommen). */
export const DOCH_KOPF = "🙋 KANN DOCH KOMMEN · ";
/** « Ich kann doch kommen » écrit pour cette Schicht après `nach` → le message le plus récent, ou null. */
export function dochGemeldet({ msgs = [], maId = "", baustelle = "", tagText = "", nach = null } = {}) {
  if (!maId || !baustelle || !tagText) return null;
  const kopf = `${DOCH_KOPF}${baustelle} · `, ab = ms(nach) || 0;
  return (msgs || []).filter((m) => m && m.from === "ma" && String(m.maId || "") === String(maId) && String(m.text || "").startsWith(kopf)
    && String(m.text).slice(kopf.length).split(":")[0].endsWith(tagText) && (ms(m.ts) || 0) >= ab).sort((a, b) => (ms(b.ts) || 0) - (ms(a.ts) || 0))[0] || null;
}

/** « ✋ ABSAGE » (Plan, « Kann nicht ») encore en attente pour cette Schicht → le message, ou null.
 *  Retiré : le message n'est plus là. Réglé : la Schicht a été confirmée APRÈS (`bst.ts`). `tagText` : la date écrite dans le message. */
export function absageOffen({ msgs = [], maId = "", baustelle = "", tagText = "", bst = null } = {}) {
  if (!maId || !baustelle || !tagText) return null;
  const kopf = `✋ ABSAGE · ${baustelle} · `;
  const l = (msgs || []).filter((m) => { if (!m || m.from !== "ma" || String(m.maId || "") !== String(maId)) return false;
    const t = String(m.text || ""); return t.startsWith(kopf) && t.slice(kopf.length).split(":")[0].endsWith(tagText); })
    .sort((a, b) => (ms(b.ts) || 0) - (ms(a.ts) || 0));
  const m = l[0] || null;
  if (!m || (dochGemeldet({ msgs, maId, baustelle, tagText, nach: m.ts }))) return null;
  return bst && bst.st === "bestaetigt" && ms(bst.ts) != null && ms(m.ts) != null && ms(bst.ts) > ms(m.ts) ? null : m;
}
