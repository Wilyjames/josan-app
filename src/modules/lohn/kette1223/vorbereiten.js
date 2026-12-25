// ZWILLING-LOHN 1223 (Z4) — WAS DER ZWILLING IM LOHN VORBEREITET, aus der Kette des Monats (kette.js). PUR.
//  Jeder Fall = { was, schluessel, ctx }. Ein Auftrag liegt im ganzen Büro : darin steht nie ein Name und nie ein Betrag, nur der Monat, eine Anzahl
//  und die interne Nummer. Wen und wie viel es betrifft, sagt `worauf` — gelesen im Gerät einer Person, die den Lohn ohnehin sieht.
import { euro } from "../../../lib/format.js";
import { vorschussRest } from "../../antraege/timeline.js";
import { vorschussAbzuegeVon } from "../pruefassistent.js";
import { monatName } from "./kette.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const tut = (s) => !!s && (s.stand === "offen" || s.stand === "haengt");
/** Ein Fingerabdruck : ändert sich eine Person oder ein Betrag, ist es ein anderer Auftrag, und das alte Ja gilt nicht mehr. */
export function fingerabdruck(teile) {
  let a = 5381, b = 52711; const s = teile.join("|");
  for (let i = 0; i < s.length; i += 1) { const c = s.charCodeAt(i); a = ((a * 33) ^ c) >>> 0; b = ((b * 31) + c) >>> 0; }
  return `f:${a.toString(36)}${b.toString(36)}`;
}
/** Wer jetzt freigegeben werden kann, wie es der Lohn-Bereich der Sammel-Freigabe gibt. */
export const bereiteVon = (K) => { const s = K && K.schritte.find((x) => x.id === "freigabe"); return tut(s) ? s.bereite || [] : []; };
export const freigabeStand = (K) => fingerabdruck([K.monat, ...bereiteVon(K).map((x) => `${x.mitarbeiterId}:${Math.round((Number(x.brutto) || 0) * 100)}:${Math.round((Number(x.auszahlung) || 0) * 100)}`).sort()]);

/** Genehmigte Vorschüsse, die in diesem Monat fällig und noch nicht ganz abgezogen sind. */
export function faelligeVorschuesse(D) {
  return (Array.isArray(D.vorschuesseOffen) ? D.vorschuesseOffen : []).map((v) => {
    const ab = vorschussAbzuegeVon(v); return { v, rest: vorschussRest(v, ab.map((z) => ({ antragId: v.id, betrag: z.betrag }))).rest, schon: ab.some((z) => txt(z.monat) === D.monat) };
  }).filter(({ v, rest, schon }) => txt(v.id) && !v.deletedAt && rest > 0 && !schon && /^\d{4}-\d{2}/.test(txt(v.abzugFaellig)) && txt(v.abzugFaellig).slice(0, 7) <= D.monat);
}

/** Die Fälle des Monats. Ein geschlossener Monat ändert sich nicht mehr : nur noch die Datei für DATEV. */
export function lohnVorbereiten(D, K) {
  if (!D || !K || D.darf === false) return [];
  const m = K.monat, out = [], je = (id) => K.schritte.find((s) => s.id === id);
  if (!K.geschlossen) {
    for (const x of D.kraftstoffOffen || []) if (txt(x.id)) out.push({ was: "kraftstoff", schluessel: `lo.kraftstoffAbzug:${txt(x.id)}`, ctx: { id: txt(x.id), monat: m } });
    for (const x of D.fuhrparkOffen || []) if (txt(x.id)) out.push({ was: "fuhrpark", schluessel: `lo.fuhrparkAbzug:${txt(x.id)}`, ctx: { id: txt(x.id), monat: m } });
    for (const { v } of faelligeVorschuesse(D)) out.push({ was: "vorschuss", schluessel: `lo.vorschussAbzug:${txt(v.id)}:${m}`, ctx: { id: txt(v.id), monat: m } });
    for (const f of D.klaerungen || []) if (f.status === "geklärt" && txt(f.id)) out.push({ was: "klaerung", schluessel: `lo.klaerungFreigeben:${txt(f.id)}`, ctx: { id: txt(f.id), monat: m } });
    const bereit = bereiteVon(K);
    if (bereit.length) { const stand = freigabeStand(K); out.push({ was: "freigabe", schluessel: `lo.sammelFreigeben:${m}:${stand}`, ctx: { monat: m, stand, Personen: String(bereit.length) } }); }
    if (tut(je("abschluss"))) out.push({ was: "abschluss", schluessel: `lo.monatSchliessen:${m}`, ctx: { monat: m } });
  }
  if (tut(je("datev"))) out.push({ was: "datev", schluessel: `lo.datevExport:${m}`, ctx: { monat: m } });
  return out;
}

const satz = (D, name, betrag, was) => [txt(name) || "Ohne Namen", D.jePerson && betrag != null ? euro(betrag) : "", was].filter(Boolean).join(" · ");
/** Wen und wie viel ein Auftrag betrifft, in Worten. "" : steht nicht mehr an, oder nicht gelesen. */
export function worauf(was, e, D, K) {
  if (!D || !K || D.darf === false || K.monat !== e.monat) return "";
  const id = txt(e.id), Monat = `Lohn ${monatName(K.monat)}`;
  if (was === "kraftstoff") { const x = (D.kraftstoffOffen || []).find((y) => txt(y.id) === id); return x ? satz(D, x.maName || x.name, x.betrag, `Kraftstoff · ${Monat}`) : ""; }
  if (was === "fuhrpark") { const x = (D.fuhrparkOffen || []).find((y) => txt(y.id) === id); return x ? satz(D, x.maName, x.betrag, `Fuhrpark · ${Monat}`) : ""; }
  if (was === "vorschuss") { const x = faelligeVorschuesse(D).find((y) => txt(y.v.id) === id); return x ? satz(D, x.v.name, x.rest, `Vorschuss · ${Monat}`) : ""; }
  if (was === "klaerung") { const x = (D.klaerungen || []).find((y) => txt(y.id) === id); return x ? satz(D, x.name || "Ganzer Monat", null, `${txt(x.entscheidung) || "geklärt"} · ${Monat}`) : ""; }
  if (was === "freigabe") return e.stand === freigabeStand(K) ? `${Monat}: ${bereiteVon(K).map((x) => (D.jePerson && x.auszahlung != null ? `${x.name} ${euro(x.auszahlung)}` : x.name)).join(", ")}` : "";
  if (was === "abschluss") { if (K.geschlossen || !tut(K.schritte.find((s) => s.id === "abschluss"))) return ""; const s = (D.res && D.res.summe) || {}, n = ((D.res && D.res.rows) || []).length; return [`${Monat}: ${n} ${n === 1 ? "Person" : "Personen"}`, D.jePerson && s.brutto != null ? `${euro(s.brutto)} brutto` : "", "danach sind Stunden, Sätze und Zuschläge gesperrt"].filter(Boolean).join(" · "); }
  return "";
}
