// ============================================================
//  ZWILLING-LOHN 1223 (Z4, Auftrag des Chefs vom 23.12.) — DER LOHN-MONAT BEREITET SICH SELBST VOR (Schalter vernetzung:wirkung_lohn_1217).
//  Bis heute hatte der Bereich Lohn keinen einzigen Auslöser : er war verbunden, aber nichts startete ihn. Jetzt liest der gemeinsame Lauf die Kette
//  des Monats (modules/lohn/kette1223) und legt je offenem Schritt einen Auftrag hin. Standard : Geld bewegt sich nur nach Ja.
//   · 25.12. (Auftrag des Chefs : « tout se règle, automatique compris ») : steht ein Lohn-Ablauf AUSDRÜCKLICH auf 4, kündigt der Zwilling ihn an und macht ihn
//     nach 24 Stunden ohne Einspruch selbst, mit « Rückgängig ». Vorher liest er frisch : steht es nicht mehr genau so an, schreibt er nichts.
//   · Recht : nur wer den Lohn-Bereich im Menü hat, liest, sieht den Inhalt und kann Ja sagen (`darf`). Im Auftrag selbst steht kein Name und kein Betrag.
//   · Ein Ja ohne zu wissen, wen es betrifft, gibt es nicht : `vorJa` lässt es nur durch, wenn dieses Gerät Name und Betrag gezeigt hat (`worauf`).
//   · Der Monat wird höchstens alle LESE_MS neu gerechnet ; vor dem Ja und vor dem Ausführen immer frisch.
//  Die Module des Lohns werden erst geladen, wenn dieser Schalter an ist und das Recht da ist.
// ============================================================
import { ich } from "../ich.js";
import { darfLohnKette } from "../../lohnRecht1223.js";
import { darfSchreiben, schreibRechteAktuell, siehtLohnJePerson } from "../../roles.js";
import { berlinTag } from "../../dates.js";

export const LESE_MS = 15 * 60 * 1000;
const FRISCH_MS = 60 * 1000;
const profil = () => { const i = ich(); return i ? i.drole : null; };
/** Wer den Lohn-Bereich hat, aber keine Beträge je Person sieht, bekommt keine Lohn-Aufträge : er könnte nur blind Ja sagen. */
export const darfLohn = () => darfLohnKette(profil()) && siehtLohnJePerson(profil());
/** Die Rolle der Sitzung, die gerade schreibt ; sonst die im Auftrag genannte. `ctx.person` (24.12) : das Ja kam aus einer anderen, geschlossenen Sitzung ;
 *  geschrieben wird mit DIESER Sitzung und ihrem Recht, die Spur nennt weiter die Person des Ja (wer.js). Ohne das : « Rolle fehlt », und das Ja war verloren. */
export const rolleJetzt = (e, ctx) => (ctx && (ctx.mensch === true || ctx.person || ctx.allein === true) && profil()) || (e && (e.rolle || e.drole)) || null;
/** Den Monat schließt nur, wer dazu das Recht « abschluss » hat (dieselbe Frage wie am Knopf). */
export const darfAbschluss = () => { try { return darfLohn() && darfSchreiben("abschluss", profil(), schreibRechteAktuell()); } catch { return false; } };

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
  allein: "Vorher angekündigt, und zurückzunehmen",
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
export const mitMonat = (was, geste, darf = darfLohn) => ({ ...geste, ...(geste.rueckgaengig ? { deckel: 4, deckelGrund: LOHN_TEXT.allein } : {}), darf, ausfuehren: mitGrund(allein(was, geste.ausfuehren)), worauf: zeigen(was), vorJa: vorJa(was) });
/** Ohne Person (Stufe 4, die Frist ist vorbei) : erst frisch lesen. Steht es nicht mehr an, oder fehlt der Monat, wird nichts geschrieben. */
const allein = (was, tun) => async (e, ctx, ...rest) => {
  if (ctx && (ctx.mensch === true || ctx.person)) return tun(e, ctx, ...rest);
  const { D, K, M } = e && e.monat ? await lohnMonatLesen(e.monat) : {};
  if (!M || !M.worauf(was, e, D, K)) throw Object.assign(new Error(LOHN_TEXT.weg), { sagbar: true });
  return tun(e, { ...ctx, allein: true }, ...rest);
};

/** Alle, die jetzt bereit sind, in einem Zug : dieselbe Tür wie der Knopf « Alle prüfbaren freigeben », mit denselben Sperren. */
export async function sammelFreigeben(e, ctx, akteur) {
  const { D, K, M } = await lohnMonatLesen(e.monat, FRISCH_MS), bereit = K ? M.bereiteVon(K) : [];
  if (!D.darf || !D.res || !bereit.length || e.stand !== M.freigabeStand(K)) throw new Error(LOHN_TEXT.weg);
  const { lohnSammelRepository } = await import("../../../modules/lohn/sammelfreigabe.js");
  const r = await lohnSammelRepository.sammelFreigeben({ monat: e.monat, kandidaten: bereit.map(({ name, mitarbeiterId, auszahlung }) => ({ name, mitarbeiterId, auszahlung })), nur: bereit.map((x) => x.mitarbeiterId),
    akteur, drole: rolleJetzt(e, ctx), stammdaten: D.sd, lohnRes: D.res });
  lohnMonatVergessen();
  if (!r.freigegeben.length) throw new Error(LOHN_TEXT.weg);
  return { monat: e.monat, freigegeben: r.freigegeben.length, nicht: r.draussen.length, ...(r.freigegeben[0].freigabeTs ? { am: r.freigegeben[0].freigabeTs } : {}) };
}
/** Genau diese Freigaben wieder zurück : die der Zeit `am`. Wer seither neu freigegeben wurde, bleibt. */
export async function sammelZurueck(e, ctx, akteur, erg, grund) {
  const { lohnRepository } = await import("../../../modules/lohn/repository.js"), alle = Object.values(await lohnRepository.freigaben());
  const liste = erg && erg.am ? alle.filter((x) => x && x.monat === e.monat && x.freigabeTs === erg.am).map((x) => ({ mitarbeiterId: x.mitarbeiterId, ts: x.freigabeTs })) : [];
  const r = liste.length ? await lohnRepository.freigabenZuruecknehmen({ monat: e.monat, liste, grund, akteur, drole: rolleJetzt(e, ctx) }) : { recs: [] };
  lohnMonatVergessen();
  if (!r.recs.length) throw Object.assign(new Error("Diese Freigaben gelten nicht mehr so. Es wurde nichts zurückgenommen."), { sagbar: true });
}
const monatTueren = async () => (await import("../../../modules/assistent/voll1224/geldMonat.js")).monatTueren();
/** Den Monat abschließen : dieselbe Tür wie « Lohn-Monat abschließen » (loesen/u-lohn-schritte-tueren.js) ; ist noch etwas offen, sagt sie es und schließt nicht. */
export async function monatSchliessen(e, ctx, akteur) {
  const { lohnSchrittTueren } = await import("../../zwilling/loesen/u-lohn-schritte-tueren.js"), { D } = await lohnMonatLesen(null);
  if (!D || D.monat !== e.monat) throw new Error(LOHN_TEXT.weg);
  const r = await lohnSchrittTueren().lohnMonatSchliessen({ dinge: ["lohnschritt:abschluss"] }, { drole: rolleJetzt(e, ctx), name: akteur, schreibRechte: schreibRechteAktuell() });
  lohnMonatVergessen(); const z = r && r.zurueck && r.zurueck.args && r.zurueck.args.ergebnis;
  if (!r || !(r.getan || []).length) throw new Error((r && (r.text || ((r.nicht || [])[0] || {}).grund)) || LOHN_TEXT.weg);
  return { monat: e.monat, ...(z && z.am ? { am: z.am } : {}) };
}
export async function monatWiederAuf(e, ctx, akteur, erg) {
  const r = await (await monatTueren()).monatWiederOeffnen({ monat: e.monat, ergebnis: { neu: !!(erg && erg.am), am: erg && erg.am }, profil: rolleJetzt(e, ctx), schreibRechte: schreibRechteAktuell(), von: akteur });
  lohnMonatVergessen(); if (!r || !r.ok) throw Object.assign(new Error((r && r.refus && r.refus.text) || "Der Monat wurde nicht wieder geöffnet."), { sagbar: true });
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
