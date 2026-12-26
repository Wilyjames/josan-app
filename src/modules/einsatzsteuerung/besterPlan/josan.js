// ============================================================
//  24.12.2026 · « WAS IST DER BESTE PLAN FÜR DIESE WOCHE? » — LA RÉPONSE DE JOSAN (part P, ordre du Chef).
//  Le MÊME calcul et les MÊMES mots que la carte au-dessus de « Plan senden » (rechnen.js, sicht.js) : même nombre aux deux endroits.
//  Rien n'est écrit : le geste « Übernehmen » ouvre la feuille de l'app, qui demande « Ja ». Clé planung:bester_plan_vor_senden_1224.
//  Branché par la porte du Zwilling dans Josan (planspielFassung/josan/kopf.js) : chargé à la première question, jamais avant.
// ============================================================
import { besterPlanSicht, gesteAus, namenAus, fahrzeugeAus, ohneFunktionSicht, ohneNachweise, montagHeute, heuteBerlin } from "./sicht.js";
import { schichtenOhneFunktion } from "../../../lib/planung/wochenVorschlag.js";
import { montagVon } from "../../zwillingRegler/verhalten/planZwilling.js";
import { alsVorschlag } from "../../../lib/zwilling/alsVorschlag1226.js"; import { berlinTagPlus, isoWeek } from "../../../lib/dates.js";
import { besterPlanWocheAn } from "./schalter.js";

const flach = (t) => String(t || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, " ").trim();
/** « der beste Plan », « ein besserer Plan », « bester Wochenplan » : la question de la part P. */
export const besterPlanFrage = (text) => /\b(beste[rnm]?|bessere[rnm]?) (wochen)?plan\b/.test(flach(text));
/** Une autre semaine est nommée. Clé planung:bester_plan_woche_1225 éteinte : seule la semaine en cours est calculée, Josan le dit. */
const andereWoche = (text) => /\b(naechste[rn]?|kommende[rn]?|uebernaechste[rn]?|letzte[rn]?|vorige[rn]?) woche\b|\bkw ?\d/.test(flach(text));

/** Die Woche im Satz → { montag, kw } (kommend) | { vorbei: true, kw } | null (diese Woche, oder keine genannt). Eine KW ist die nächstgelegene mit dieser Nummer. */
export function wocheImText(text, jetzt = Date.now()) {
  const f = flach(text), mo = montagHeute(jetzt), kwVon = (m) => isoWeek(new Date(`${m}T12:00:00Z`)), z = /\b(?:kw|kalenderwoche) ?(\d{1,2})\b/.exec(f);
  let n = /\buebernaechste[rn]? woche\b/.test(f) ? 2 : /\b(naechste|kommende)[rn]? woche\b/.test(f) ? 1 : /\b(letzte|vorige)[rn]? woche\b/.test(f) ? -1 : 0;
  if (z) { n = null; for (let i = 0; i <= 53 && n === null; i++) for (const j of i <= 12 ? [i, -i] : [i]) if (n === null && kwVon(berlinTagPlus(mo, 7 * j)) === Number(z[1])) n = j; if (n === null) return null; }
  if (!n) return null; const montag = berlinTagPlus(mo, 7 * n), kw = kwVon(montag);
  return n < 0 ? { vorbei: true, kw } : { montag, kw };
}
const wocheVon = (stand, montag) => (Array.isArray(stand && stand.weeks) ? stand.weeks : []).find((x) => String(montagVon(x)) === montag) || null;

const kopf = (text) => ({ text, kopf: true }), zeile = (text) => ({ text, block: "schritte" });
const fertig = (saetze, gesten = [], mehr = {}) => ({ sprache: "de", art: "antwort", saetze, gesten, ...mehr });
const ZUM_PLAN = { id: "bester_plan_wochenplan", art: "navigation", ziel: { view: "plan" }, text: "Zum Wochenplan" };
export const NUR_GERECHNET = "Gerechnet, nicht ausgeführt. Du entscheidest.";

/** La réponse, depuis ce que le calcul a rendu ({ V, stand, titelVon } ou null). PUR. */
/** Les Schichten sans personne et sans fonction de la semaine en cours, dites comme sur la carte ; null : aucune ou semaine pas lue. */
export function ohneFunktionAus(stand, jetzt = Date.now(), montag = null) {
  try { const w = wocheVon(stand, montag || montagHeute(jetzt)); return w ? ohneFunktionSicht(schichtenOhneFunktion(w), { heute: heuteBerlin(jetzt), ...(montag ? { kommend: true } : {}) }) : null; } catch { return null; }
}
const ZU_TUN_GESTE = { id: "bester_plan_funktion", art: "navigation", ziel: { view: "plan" }, text: "Funktion im Wochenplan eintragen" };
export function besterPlanAntwortAus(R, { text = "", ruf = `josan-bester-plan-${Date.now()}`, jetzt = Date.now(), woche = null } = {}) {
  const der = woche ? `der KW ${woche.kw}` : "dieser Woche", fuer = woche ? `die KW ${woche.kw}` : "diese Woche", w = woche ? wocheVon(R && R.stand, woche.montag) : null;
  if (!R || !R.V) return { sprache: "de", art: "praezisierung", saetze: [kopf(`Den Plan ${der} kann ich gerade nicht lesen.`)], gesten: [], vorschlaege: [{ art: "nochmal", text: "Noch einmal", einsetzen: "" }] };
  const ZUM = w && w.tag ? { ...ZUM_PLAN, ziel: { view: "plan", weekTag: w.tag }, text: `Zum Wochenplan KW ${woche.kw}` } : ZUM_PLAN, FUNKTION = w && w.tag ? { ...ZU_TUN_GESTE, ziel: { view: "plan", weekTag: w.tag } } : ZU_TUN_GESTE;
  if (woche && !w) return fertig([kopf(`Für die KW ${woche.kw} gibt es noch keinen Wochenplan.`)], [ZUM_PLAN]);
  const sicht = besterPlanSicht(R.V, { name: namenAus(R.stand), fahrzeug: fahrzeugeAus(R.stand), titelVon: R.titelVon, ...(w ? { wochenTag: w.tag, kommend: true } : {}) });
  const ohne = ohneFunktionAus(R.stand, jetzt, woche && woche.montag), ohneSaetze = ohne ? [{ text: ohne.satz, block: "bester_plan_funktion" }, ...ohne.zeilen.map((z) => ({ text: z, block: "bester_plan_funktion" }))] : [];
  const ungeprueft = ohneNachweise(R.V), nur = [...(ungeprueft ? [{ text: ungeprueft, grenze: true }] : []), ...(!woche && andereWoche(text) ? [{ text: "Ich rechne den besten Plan nur für diese Woche.", grenze: true }] : [])];
  if (ohne && (!sicht || sicht.art === "bester")) return fertig([kopf(`Funktion fehlt: ${ohne.zahl === 1 ? "1 Schicht" : `${ohne.zahl} Schichten`} ohne Person und ohne Funktion.`), ...ohneSaetze, ...nur], [FUNKTION]);   // jamais « der beste » à côté d'un trou que le moteur ne voit pas
  if (!sicht) return fertig([kopf(`Für ${fuer} habe ich keinen besseren Plan gefunden.`), ...nur], [ZUM]);
  if (sicht.art === "bester") return fertig([kopf(`Der Plan ${der} ist schon der beste, den ich finde.`), ...nur], [ZUM]);
  const geste = gesteAus(R.V, sicht, { ruf });
  return fertig([
    kopf(`Vorschlag, ein besserer Plan für ${fuer}: ${String(sicht.zahl).replace(/^\+/, "")} mehr möglich, ${alsVorschlag(sicht.titel)}.`),   // « Titel: chiffre + ce qu'il compte, … » : la réponse premium en fait ses tuiles (antwortPremium/zahlen.js)
    ...sicht.zeilen.map((z) => zeile([[z.tag, z.zeit].filter(Boolean).join(" · "), z.ort, `${z.wer} ${z.tut.map(alsVorschlag).join(" · ")}`.trim()].filter(Boolean).join(" · "))),
    ...(sicht.hinweis ? [zeile(sicht.hinweis)] : []),
    ...sicht.klaeren.map((k) => ({ text: k.text, block: "bester_plan_klaeren" })),
    ...ohneSaetze,
    { text: NUR_GERECHNET, grenze: true }, ...nur,
  ], [...(geste ? [{ id: "bester_plan_uebernehmen", art: "zwilling", ziel: { uebernehmen: geste }, text: "Übernehmen" }] : []), ZUM]);
}

/** Le calcul puis la réponse. Ne lève jamais : une panne se dit. */
export async function besterPlanAntwort({ text = "", rechnen = null, jetzt = Date.now() } = {}) {
  const woche = besterPlanWocheAn() ? wocheImText(text, jetzt) : null;
  if (woche && woche.vorbei) return fertig([kopf(`Die KW ${woche.kw} ist vorbei. Ich rechne den besten Plan für diese Woche und für kommende Wochen.`)], [ZUM_PLAN]);
  try { const r = rechnen || (await import("./rechnen.js")).besterPlanRechnen; return besterPlanAntwortAus(await r({ jetzt, ...(woche ? { montag: woche.montag } : {}) }), { text, jetzt, woche }); }
  catch (e) { console.warn("[bester-plan] Wily", e); return besterPlanAntwortAus(null, { text, woche }); }
}
/** Le geste « Übernehmen » de la réponse : dépose le choix et ouvre la feuille de l'app (qui demande « Ja »). */
export async function besterPlanGeste(geste) { return (await import("./rechnen.js")).besterPlanUebergeben(geste); }
