// ============================================================
//  ZWILLING-LOHN 1223 (Z4, Auftrag des Chefs vom 23.12.) — DER LOHN-MONAT BEREITET SICH SELBST VOR (Schalter vernetzung:wirkung_lohn_1217).
//  Bis heute hatte der Bereich Lohn keinen einzigen Auslöser : er war verbunden, aber nichts startete ihn. Jetzt liest der gemeinsame Lauf die Kette
//  des Monats (modules/lohn/kette1223) und legt je offenem Schritt einen Auftrag hin. Geld bewegt sich nur nach Ja.
//   · Recht : nur wer den Lohn-Bereich im Menü hat, liest, sieht den Inhalt und kann Ja sagen (`darf`). Im Auftrag selbst steht kein Name und kein Betrag.
//   · Ein Ja ohne zu wissen, wen es betrifft, gibt es nicht : `vorJa` lässt es nur durch, wenn dieses Gerät Name und Betrag gezeigt hat (`worauf`).
//   · Der Monat wird höchstens alle LESE_MS neu gerechnet ; vor dem Ja und vor dem Ausführen immer frisch.
//  Die Module des Lohns werden erst geladen, wenn dieser Schalter an ist und das Recht da ist.
// ============================================================
import { ich } from "../ich.js";
import { darfLohnKette } from "../../lohnRecht1223.js";
import { siehtLohnJePerson } from "../../roles.js";
import { berlinTag } from "../../dates.js";

export const LESE_MS = 15 * 60 * 1000;
const FRISCH_MS = 60 * 1000;
const profil = () => { const i = ich(); return i ? i.drole : null; };
/** Wer den Lohn-Bereich hat, aber keine Beträge je Person sieht, bekommt keine Lohn-Aufträge : er könnte nur blind Ja sagen. */
export const darfLohn = () => darfLohnKette(profil()) && siehtLohnJePerson(profil());
/** Die Rolle der Sitzung, die gerade schreibt ; sonst die im Auftrag genannte. `ctx.person` (24.12) : das Ja kam aus einer anderen, geschlossenen Sitzung ;
 *  geschrieben wird mit DIESER Sitzung und ihrem Recht, die Spur nennt weiter die Person des Ja (wer.js). Ohne das : « Rolle fehlt », und das Ja war verloren. */
export const rolleJetzt = (e, ctx) => (ctx && (ctx.mensch === true || ctx.person) && profil()) || (e && (e.rolle || e.drole)) || null;

const LADEN = async () => {
  const [l, k, v] = await Promise.all([import("../../../modules/lohn/kette1223/lesen.js"), import("../../../modules/lohn/kette1223/kette.js"), import("../../../modules/lohn/kette1223/vorbereiten.js")]);
  return { lesen: l.lohnKetteLesen, kette: k.lohnKette, ...v };
};
let laden = LADEN, gemerkt = new Map(), gezeigt = new Map();
/** Der Monat, gelesen und gerechnet : { D, K, M, am }. `alt` : wie alt er höchstens sein darf. */
export async function lohnMonatLesen(monat = null, alt = 0) {
  const p = profil(), name = `${(ich() || {}).email || ""}|${p}|${monat || ""}`, da = gemerkt.get(name);
  if (da && Date.now() - da.am < alt) return da.p;
  const am = Date.now(), lauf = (async () => {
    const M = await laden(), heute = berlinTag(new Date()), D = await M.lesen({ monat, profil: p, heute });
    return { D, K: D.darf ? M.kette(D, { monat: D.monat, heute, profil: p }) : null, M };
  })();
  if (gemerkt.size > 6) gemerkt.clear();
  gemerkt.set(name, { am, p: lauf });
  try { return await lauf; } catch (e) { gemerkt.delete(name); throw e; }
}
/** Nach einer Buchung stimmt das Gemerkte nicht mehr. */
export const lohnMonatVergessen = () => { gemerkt = new Map(); gezeigt = new Map(); };

/** Die Fälle einer Art, für den gemeinsamen Lauf (eine Lesung für alle Arten). */
const finden = (was) => async (cache) => {
  if (!darfLohn()) return [];
  if (!cache.has("lohn:monat")) cache.set("lohn:monat", lohnMonatLesen(null, LESE_MS).then(({ D, K, M }) => M.lohnVorbereiten(D, K)));
  return (await cache.get("lohn:monat")).filter((x) => x.was === was).map(({ schluessel, ctx }) => ({ schluessel, ctx }));
};
/** was → der Schritt, den der Fall vorbereitet. */
export const LOHN_FAELLE = Object.freeze({
  kraftstoff: "lo.DL.lohn.kraftstoffAbzugEntscheiden.lohnabzugBestaetigen",
  fuhrpark: "lo.DL.lohn.fuhrparkAbzugEntscheiden.fuhrparkAbzugBestaetigen",
  vorschuss: "lo.DL.lohn.vorschussAbziehen.vorschussAbziehen",
  klaerung: "lo.DL.lohn.klaerungFall.klaerungFreigeben",
  freigabe: "lo.DL.lohn.sammelFreigabe.sammelFreigeben",
  abschluss: "lo.DL.lohn.monatAbschluss.monatSchliessen",
  datev: "lo.DL.lohn.lohnExport.datevExport",
});
export const LOHN_AUSLOESER = Object.freeze(Object.entries(LOHN_FAELLE).map(([was, geste]) => Object.freeze({ id: `lohn1223:${was}`, geste, finden: finden(was) })));

const schluesselVon = (was, e) => `${was}|${e.monat || ""}|${e.id || e.stand || ""}`;
/** Wen und wie viel es betrifft ; "" ohne Recht oder wenn es nicht mehr ansteht. Gemerkt wird der gezeigte Satz. */
const zeigen = (was) => async (e) => {
  if (!e || !e.monat || !darfLohn()) return "";
  const { D, K, M } = await lohnMonatLesen(e.monat, FRISCH_MS), text = M.worauf(was, e, D, K);
  if (text) gezeigt.set(schluesselVon(was, e), text);
  return text;
};
export const LOHN_TEXT = Object.freeze({
  recht: "Den Lohn entscheidet, wer den Lohn-Bereich hat.",
  weg: "Der Lohn-Monat hat sich geändert. Dieser Auftrag gilt nicht mehr; der Zwilling legt einen neuen vor.",
  zeigen: "Hier steht nicht, wen es betrifft. Bitte im Lohn-Bereich entscheiden.",
  neu: "Betrag oder Person hat sich geändert. Bitte noch einmal ansehen.",
});
/** Vor dem Ja : frisch gelesen, noch dasselbe, und die Person hat es gesehen. */
const vorJa = (was) => async (e) => {
  if (!darfLohn()) return { ja: false, grund: "kein_recht", text: LOHN_TEXT.recht };
  if (!e || !e.monat) return { ja: true };   // ein Auftrag von früher oder aus einer Folge : ohne Monat, die Tür des Lohns prüft
  const vorher = gezeigt.get(schluesselVon(was, e)), { D, K, M } = await lohnMonatLesen(e.monat), jetzt = M.worauf(was, e, D, K);
  if (!jetzt) return { ja: false, grund: "veraltet", text: LOHN_TEXT.weg };
  if (!vorher) return { ja: false, grund: "nicht_gelesen", text: LOHN_TEXT.zeigen };
  if (vorher !== jetzt) { gezeigt.set(schluesselVon(was, e), jetzt); return { ja: false, grund: "veraltet", text: `${LOHN_TEXT.neu} ${jetzt}` }; }
  return { ja: true };
};
let fehlerText = "";
/** Was die Tür des Lohns zuletzt gesagt hat, als sie ablehnte (ein Mal zu lesen) ; ausfuehren.js behält nur « fehler ». */
export const lohnFehlerNehmen = () => { const t = fehlerText; fehlerText = ""; return t; };
const mitGrund = (f) => async (...a) => { fehlerText = ""; try { return await f(...a); } catch (e) { fehlerText = String((e && e.message) || "").slice(0, 300); console.warn("[lohn-auftrag]", fehlerText); throw e; } };
/** Was jeder dieser Schritte zusätzlich bekommt. `darf` : ohne Lohn-Recht (oder bevor die Sitzung ihr Profil hat) wird nicht reserviert, das Ja wartet. */
export const mitMonat = (was, geste) => ({ ...geste, darf: darfLohn, ausfuehren: mitGrund(geste.ausfuehren), worauf: zeigen(was), vorJa: vorJa(was) });

/** Alle, die jetzt bereit sind, in einem Zug : dieselbe Tür wie der Knopf « Alle prüfbaren freigeben », mit denselben Sperren. */
export async function sammelFreigeben(e, ctx, akteur) {
  const { D, K, M } = await lohnMonatLesen(e.monat, FRISCH_MS), bereit = K ? M.bereiteVon(K) : [];
  if (!D.darf || !D.res || !bereit.length || e.stand !== M.freigabeStand(K)) throw new Error(LOHN_TEXT.weg);
  const { lohnSammelRepository } = await import("../../../modules/lohn/sammelfreigabe.js");
  const r = await lohnSammelRepository.sammelFreigeben({ monat: e.monat, kandidaten: bereit.map(({ name, mitarbeiterId, auszahlung }) => ({ name, mitarbeiterId, auszahlung })), nur: bereit.map((x) => x.mitarbeiterId),
    akteur, drole: rolleJetzt(e, ctx), stammdaten: D.sd, lohnRes: D.res });
  lohnMonatVergessen();
  if (!r.freigegeben.length) throw new Error(LOHN_TEXT.weg);
  return { monat: e.monat, freigegeben: r.freigegeben.length, nicht: r.draussen.length };
}
/** Für die Freigabe einer Person : der gerechnete Monat, damit die Tür alle fünf Sperren prüfen kann (ohne ihn schweigt die Sperre « ohne Stundensatz »). */
export async function monatFuerFreigabe(monat) {
  const { D } = await lohnMonatLesen(monat, FRISCH_MS);
  if (!D.darf) throw new Error(LOHN_TEXT.recht);
  if (!D.res) throw new Error("Der Lohn-Monat ist nicht gelesen: nichts freigegeben");
  return { lohnRes: D.res, stammdaten: D.sd };
}
/** Nur für Prüfstände. */
export function _bancLohnMonat(f = null) { laden = f || LADEN; lohnMonatVergessen(); }
