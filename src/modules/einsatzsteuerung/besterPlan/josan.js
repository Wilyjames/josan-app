// ============================================================
//  24.12.2026 · « WAS IST DER BESTE PLAN FÜR DIESE WOCHE? » — LA RÉPONSE DE JOSAN (part P, ordre du Chef).
//  Le MÊME calcul et les MÊMES mots que la carte au-dessus de « Plan senden » (rechnen.js, sicht.js) : même nombre aux deux endroits.
//  Rien n'est écrit : le geste « Übernehmen » ouvre la feuille de l'app, qui demande « Ja ». Clé planung:bester_plan_vor_senden_1224.
//  Branché par la porte du Zwilling dans Josan (planspielFassung/josan/kopf.js) : chargé à la première question, jamais avant.
// ============================================================
import { besterPlanSicht, gesteAus, namenAus, fahrzeugeAus, ohneFunktionSicht, montagHeute, heuteBerlin } from "./sicht.js";
import { schichtenOhneFunktion } from "../../../lib/planung/wochenVorschlag.js";
import { montagVon } from "../../zwillingRegler/verhalten/planZwilling.js";

const flach = (t) => String(t || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, " ").trim();
/** « der beste Plan », « ein besserer Plan », « bester Wochenplan » : la question de la part P. */
export const besterPlanFrage = (text) => /\b(beste[rnm]?|bessere[rnm]?) (wochen)?plan\b/.test(flach(text));
/** Une autre semaine est nommée : le moteur ne calcule que la semaine en cours, Josan le dit. */
const andereWoche = (text) => /\b(naechste[rn]?|kommende[rn]?|uebernaechste[rn]?|letzte[rn]?|vorige[rn]?) woche\b|\bkw ?\d/.test(flach(text));

const kopf = (text) => ({ text, kopf: true }), zeile = (text) => ({ text, block: "schritte" });
const fertig = (saetze, gesten = [], mehr = {}) => ({ sprache: "de", art: "antwort", saetze, gesten, ...mehr });
const ZUM_PLAN = { id: "bester_plan_wochenplan", art: "navigation", ziel: { view: "plan" }, text: "Zum Wochenplan" };
export const NUR_GERECHNET = "Gerechnet, nicht ausgeführt. Du entscheidest.";

/** La réponse, depuis ce que le calcul a rendu ({ V, stand, titelVon } ou null). PUR. */
/** Les Schichten sans personne et sans fonction de la semaine en cours, dites comme sur la carte ; null : aucune ou semaine pas lue. */
export function ohneFunktionAus(stand, jetzt = Date.now()) {
  try { const mo = montagHeute(jetzt), w = (Array.isArray(stand && stand.weeks) ? stand.weeks : []).find((x) => String(montagVon(x)) === mo); return w ? ohneFunktionSicht(schichtenOhneFunktion(w), { heute: heuteBerlin(jetzt) }) : null; } catch { return null; }
}
const ZU_TUN_GESTE = { id: "bester_plan_funktion", art: "navigation", ziel: { view: "plan" }, text: "Funktion im Wochenplan eintragen" };
export function besterPlanAntwortAus(R, { text = "", ruf = `josan-bester-plan-${Date.now()}`, jetzt = Date.now() } = {}) {
  if (!R || !R.V) return { sprache: "de", art: "praezisierung", saetze: [kopf("Den Plan dieser Woche kann ich gerade nicht lesen.")], gesten: [], vorschlaege: [{ art: "nochmal", text: "Noch einmal", einsetzen: "" }] };
  const sicht = besterPlanSicht(R.V, { name: namenAus(R.stand), fahrzeug: fahrzeugeAus(R.stand), titelVon: R.titelVon });
  const ohne = ohneFunktionAus(R.stand, jetzt), ohneSaetze = ohne ? [{ text: ohne.satz, block: "bester_plan_funktion" }, ...ohne.zeilen.map((z) => ({ text: z, block: "bester_plan_funktion" }))] : [];
  const nur = andereWoche(text) ? [{ text: "Ich rechne den besten Plan nur für diese Woche.", grenze: true }] : [];
  if (ohne && (!sicht || sicht.art === "bester")) return fertig([kopf(`Funktion fehlt: ${ohne.zahl === 1 ? "1 Schicht" : `${ohne.zahl} Schichten`} ohne Person und ohne Funktion.`), ...ohneSaetze, ...nur], [ZU_TUN_GESTE]);   // jamais « der beste » à côté d'un trou que le moteur ne voit pas
  if (!sicht) return fertig([kopf("Für diese Woche habe ich keinen besseren Plan gefunden."), ...nur], [ZUM_PLAN]);
  if (sicht.art === "bester") return fertig([kopf("Der Plan dieser Woche ist schon der beste, den ich finde."), ...nur], [ZUM_PLAN]);
  const geste = gesteAus(R.V, sicht, { ruf });
  return fertig([
    kopf(`Ein besserer Plan für diese Woche: ${String(sicht.zahl).replace(/^\+/, "")} mehr besetzt, ${sicht.titel}.`),   // « Titel: chiffre + ce qu'il compte, … » : la réponse premium en fait ses tuiles (antwortPremium/zahlen.js)
    ...sicht.zeilen.map((z) => zeile([[z.tag, z.zeit].filter(Boolean).join(" · "), z.ort, `${z.wer} ${z.tut.join(" · ")}`.trim()].filter(Boolean).join(" · "))),
    ...(sicht.hinweis ? [zeile(sicht.hinweis)] : []),
    ...sicht.klaeren.map((k) => ({ text: k.text, block: "bester_plan_klaeren" })),
    ...ohneSaetze,
    { text: NUR_GERECHNET, grenze: true }, ...nur,
  ], [...(geste ? [{ id: "bester_plan_uebernehmen", art: "zwilling", ziel: { uebernehmen: geste }, text: "Übernehmen" }] : []), ZUM_PLAN]);
}

/** Le calcul puis la réponse. Ne lève jamais : une panne se dit. */
export async function besterPlanAntwort({ text = "", rechnen = null, jetzt = Date.now() } = {}) {
  try { const r = rechnen || (await import("./rechnen.js")).besterPlanRechnen; return besterPlanAntwortAus(await r({ jetzt }), { text, jetzt }); }
  catch (e) { console.warn("[bester-plan] Josan", e); return besterPlanAntwortAus(null, { text }); }
}
/** Le geste « Übernehmen » de la réponse : dépose le choix et ouvre la feuille de l'app (qui demande « Ja »). */
export async function besterPlanGeste(geste) { return (await import("./rechnen.js")).besterPlanUebergeben(geste); }
