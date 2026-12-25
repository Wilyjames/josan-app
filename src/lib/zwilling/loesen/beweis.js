// ============================================================
//  UN DOSSIER, DU PROBLÈME À LA PREUVE · DER BEWEIS (ZWILLING-SMART-3, 25.12.2026 ; ordre du Chef de 01:48). PUR. Schlüssel : zwilling:dossier_1225 (AUS : alles wie gestern).
//  Der Druck sagt, was getan ist. Ob das PROBLEM weg ist, sagt erst die Quelle, noch einmal gelesen (beweis-leser.js) :
//    geprueft   die Quelle ist gelesen, das Problem ist weg                 « Gelöst um 14:05 · geprüft »
//    wartet     getan, aber jemand muss noch antworten                      « Eingetragen und gesendet. Die Zusage fehlt noch. »
//    offen      die Quelle ist gelesen, das Problem steht noch (wieder) da   die Knöpfe kommen zurück, die Sache steht wieder oben
//    ungelesen  die Quelle ließ sich nicht lesen                            nie ein Erfolg : « Noch nicht nachgelesen » mit « Neu lesen »
//  Vier Schritte, jeder für sich : eingetragen, gesendet, zugesagt, geprüft. Was niemand gelesen hat, steht nicht da.
//  LAGE je Sache (vom Leser) : { offen: true | false, grund?, wartet? (getan, es hängt nur noch an jemandem), eingetragen?, gesendet?, zugesagt? } (true | false ; fehlt : hier gibt es diesen Schritt nicht), weiter: true (wer gedrückt hat, kann hier selbst weitermachen : die Knöpfe kommen auch nach einer Bitte zurück) ; null : nicht gelesen.
//  `rest` (beweis-rest.js) : die Person steht im Plan, aber ihre Fahrt oder ihr Bett fehlt noch : { fehlt, unklar }. Dann heißt der Satz nicht « Gelöst ».
// ============================================================
import { restSatz } from "./beweis-rest.js";
import { uhr } from "./vertrag.js";

export const DOSSIER_SCHALTER = "zwilling:dossier_1225";
export const SCHRITTE = Object.freeze(["eingetragen", "gesendet", "zugesagt", "geprueft"]);
const JA = { eingetragen: "Eingetragen", gesendet: "Gesendet", zugesagt: "Zugesagt", geprueft: "Geprüft" }, NEIN = { eingetragen: "Noch nicht eingetragen", gesendet: "Noch nicht gesendet", zugesagt: "Zusage fehlt", geprueft: "Noch nicht gelöst" };
export const schrittWort = (s) => (s.da ? JA : NEIN)[s.id];
/** Diese Türen lösen das Problem nicht selbst, sie bitten jemanden darum (oder das Auto steht jetzt in der Werkstatt, das Material ist neu ausgegeben, die Bestellung läuft) : danach ist « noch offen » kein Fehler, sondern Warten. */
const BITTET = /Erinnern$|Anfordern$|Fragen$|Frage$|Nachfragen$|Nochmal$|Aufgabe$|Uebergeben$|Zustaendig$|Senden$|Einladen$|^aufgabeGeben$|^hinweisGeben$|Zurueckfordern$|Werkstatt$|ProblemNehmen$|^rsUebergabe(?:Neu|Doch)$|^rsPsaBestellt$|^geldRechnungLoesen$|^lohnNaechsterSchritt$/;
export const bittetNur = (porte) => BITTET.test(String(porte || ""));

const alle = (l, k) => { const da = l.map((x) => x[k]).filter((x) => x === true || x === false); return da.length ? da.every(Boolean) : null; };
/**
 * @param {string[]} ids    die Sachen, die der Druck getan hat
 * @param {Map|null} lagen  id → LAGE ; null : die Lesung ist gefallen
 * @param {object|null} vor der Beweis davor : war es schon geprüft, ist es jetzt « wieder » offen
 */
export function beweisAus({ ids = [], lagen = null, porte = "", am = new Date(), vor = null } = {}) {
  const l = ids.map((id) => [id, (lagen && lagen.get(id)) || null]), da = l.filter(([, x]) => x && typeof x.offen === "boolean"), offen = da.filter(([, x]) => x.offen), zeit = uhr(am), fehlt = l.length - da.length;
  const warFertig = !!vor && (vor.stand === "geprueft" || vor.warFertig === true), stand = offen.length && (warFertig || !(bittetNur(porte) || offen.every(([, x]) => x.wartet === true)) || offen.some(([, x]) => x.weiter === true)) ? "offen" : fehlt || !l.length ? "ungelesen" : offen.length ? "wartet" : "geprueft";
  const x = da.map(([, y]) => y), schritte = ["eingetragen", "gesendet", "zugesagt"].map((id) => ({ id, da: alle(x, id) })).filter((s) => s.da !== null);
  const gruende = [...new Set(offen.map(([, y]) => y.grund).filter(Boolean))], grund = gruende.slice(0, 2).join(" ") || "Das Problem steht noch da.";
  const sammeln = (k) => ["Fahrt", "Bett"].filter((w) => x.some((y) => y.rest && (y.rest[k] || []).includes(w))), fehltNoch = sammeln("fehlt"), rest = stand === "geprueft" ? restSatz({ fehlt: fehltNoch, unklar: sammeln("unklar").filter((w) => !fehltNoch.includes(w)) }) : "";
  const satz = rest || (stand === "geprueft" ? `Gelöst um ${vor && vor.stand === "geprueft" ? vor.zeit : zeit} · geprüft` : stand === "offen" ? `${warFertig ? "Wieder offen" : "Noch offen"}: ${grund}` : stand === "wartet" ? grund : "Noch nicht nachgelesen. Ob es gelöst ist, steht noch nicht fest.");
  return { stand, satz, ...(rest ? { rest } : {}), zeit: stand === "geprueft" && vor && vor.stand === "geprueft" ? vor.zeit : zeit, gelesen: zeit, warFertig: warFertig || stand === "geprueft", offen: offen.map(([id, y]) => [id, y.grund || "Das Problem steht noch da."]), schritte: [...schritte, { id: "geprueft", da: stand === "geprueft" }] };
}

/** Wann wieder gelesen wird, in ms ; null : nicht mehr. `n` : wievielte Lesung seit dem letzten anderen Stand. */
const PLAN = Object.freeze({ geprueft: [300000, 900000], wartet: [60000, 120000, 300000, 600000, 900000], offen: [120000, 600000], ungelesen: [10000, 30000, 120000] });
export const ERST_MS = 1500, NOCHMAL_MS = 4000;
export const naechsteLesung = (stand, n = 0) => { const l = PLAN[stand] || []; return n < l.length ? l[n] : null; };
