// ============================================================
//  WILY LÖST (ZWILLING-SMART-1, 24.12.2026, COORD : « après chaque réponse qui montre un problème, un bouton qui le résout ») — clé `josan:loesung_knopf_1224`, livrée AUS. PUR.
//  « Was jetzt? » (folgen.js) dit déjà ce qui arrive sans geste, le geste, et qui est dran. Ici : la phrase d'ordre que Wily exécute DÉJÀ pour ce geste.
//   ① un ordre qui résout (DIREKT), quand ce profil a l'écran et le droit d'écrire ;
//   ② sinon, quand un autre service est dran : la tâche (ou la question) part chez lui ;
//   ③ sinon rien : c'est à toi, sur l'écran que la réponse ouvre déjà. Wily ne promet pas un geste qu'il ne sait pas faire.
//  Toucher le bouton, « Ja » ou « Mach das » pose seulement la carte de l'ordre : elle attend son propre « Ja ». Aucun droit neuf : l'ordre refait ses contrôles.
//  Lohn : aucun ordre d'argent d'ici (Freigabe, Satz, Abzug) ; la phrase d'une tâche ne porte ni nom, ni montant, ni motif.
// ============================================================
import { ansichtenVon, darfSchreiben } from "../../../roles.js";
import { schalterAn } from "../../../schalterKarte.js";
import { FOLGEN, FOLGEN_STADT, wasJetzt } from "./folgen.js";

export const LOESUNG_SCHALTER = "josan:loesung_knopf_1224";
export const loesungAn = (an = schalterAn) => { try { return an(LOESUNG_SCHALTER) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v)).trim();
/** Le service, comme on lui parle (« der Verwaltung ») et comme on l'interroge (« die Verwaltung ») ; les mots que handelnBueroHilfe.js#ABTEILUNG lit. */
export const AN = Object.freeze({
  lohn: ["der Lohnbuchhaltung", "die Lohnbuchhaltung"], verwaltung: ["der Verwaltung", "die Verwaltung"], einsatzleiter: ["der Einsatzleitung", "die Einsatzleitung"], fuhrpark: ["dem Fuhrpark", "den Fuhrpark"],
  kraftstoff: ["der Kraftstoffabteilung", "die Kraftstoffabteilung"], material: ["der Materialabteilung", "die Materialabteilung"], lnb: ["dem LN-Management", "das LN-Management"], projektmanager: ["dem Projektmanagement", "das Projektmanagement"],
  unterkunft: ["der Unterkunftsabteilung", "die Unterkunftsabteilung"], fahrgemeinschaft: ["der Fahrgemeinschaft", "die Fahrgemeinschaft"], qm: ["dem Qualitätsmanagement", "das Qualitätsmanagement"], statistiker: ["der Statistik", "die Statistik"],
  teamleiter: ["der Teamleitung", "die Teamleitung"], chefin: ["der Geschäftsführung", "die Geschäftsführung"],
});
const zeile1 = (a, re = null) => (a.zeilen || []).map((z) => txt(z && z.text)).find((t) => !re || re.test(t)) || "";
const TAG = /\b\d{1,2}\.\d{1,2}\.\d{4}\b/;
/** Un ordre par question : `sicht` (l'un de ces écrans), `recht` (l'un de ces droits d'écriture), et la phrase tirée de la première ligne quand elle en a besoin. */
export const DIREKT = Object.freeze({
  "plan-f4": { sicht: ["plan"], recht: ["plan"], tun: (a) => ((a.zeilen || []).some((z) => !/\(abgelehnt\)$/.test(txt(z && z.text))) ? { frage: "Soll ich alle erinnern, die noch nicht bestätigt haben?", text: "Ja, alle erinnern", satz: "Erinnere alle, die noch nicht bestätigt haben." } : null) },
  "plan-f6": { sicht: ["plan"], recht: ["plan"], tun: (a) => { const t = (TAG.exec(zeile1(a)) || [])[0]; return t ? { frage: `Soll ich Leute für die offenen Posten am ${t} suchen?`, text: "Ja, Leute suchen", satz: `Fülle die offenen Posten am ${t}` } : null; } },
  "pers-f6": { nur: ["chefin"], tun: (a) => { const m = /^(.+?): Abwesenheit (\d{1,2}\.\d{1,2}\.\d{4})/.exec(zeile1(a, /: Abwesenheit \d/)); return m && m[1] !== "ohne Namen" ? { frage: `Soll ich rechnen, was passiert, wenn du die Abwesenheit von ${m[1]} genehmigst?`, text: "Ja, rechnen", satz: `Was passiert, wenn ich die Abwesenheit von ${m[1]} vom ${m[2]} genehmige?` } : null; } },
  "ln-f1": { sicht: ["ln"], recht: ["ln", "ln_anforderung"], tun: () => ({ frage: "Soll ich die fehlenden Leistungsnachweise anmahnen?", text: "Ja, anmahnen", satz: "Mahne die fehlenden Leistungsnachweise an" }) },
  "lohn-f4": { sicht: ["plan", "lohnauto"], recht: ["plan", "lohn"], tun: () => ({ frage: "Soll ich die fehlenden Ist-Zeiten anfordern?", text: "Ja, anfordern", satz: "Fordere die fehlenden Ist-Zeiten an" }) },
  "fuel-f2": { sicht: ["fuel"], recht: ["kraftstoff", "lohn"], tun: () => ({ frage: "Soll ich die fehlenden Tankbelege anfordern?", text: "Ja, anfordern", satz: "Fordere die fehlenden Tankbelege an" }) },
  "lohn-f7": { sicht: ["fuel"], recht: ["kraftstoff", "lohn"], tun: (a) => (zeile1(a, /^Tankbeleg:/) ? { frage: "Soll ich die fehlenden Tankbelege anfordern?", text: "Ja, anfordern", satz: "Fordere die fehlenden Tankbelege an" } : null) },
  // un absent encore au plan : le jour demandé (o.tag), jamais le premier jour de son absence
  "plan-f8": { sicht: ["plan"], recht: ["plan"], tun: (a, o) => { const m = /^(.+?): \d/.exec(zeile1(a, /steht noch im Wochenplan/)); return m && o.tag ? { frage: `Soll ich für ${m[1]} am ${o.tag} einen Ersatz suchen?`, text: "Ja, Ersatz suchen", satz: `Such einen Ersatz für ${m[1]} am ${o.tag}` } : null; } },
  "pers-f1": { sicht: ["dokumente"], recht: ["verwaltung"], tun: (a) => (zeile1(a, /, bis \d{2}\.\d{2}\.\d{4} \(/) ? { frage: "Soll ich alle erinnern, deren Nachweis bald abläuft?", text: "Ja, alle erinnern", satz: "Erinnere alle, deren Nachweis bald abläuft." } : null) },
  "fz-f2": { sicht: ["fzprotokoll"], recht: ["fuhrpark"], tun: (a) => (zeile1(a, /: bei .+, ohne Protokoll$/) ? { frage: "Soll ich die fehlenden Übergabe-Protokolle anfordern?", text: "Ja, anfordern", satz: "Fordere die fehlenden Protokolle an" } : null) },
  "unt-f1": { sicht: ["unterkunft"], recht: ["unterkunft"], tun: (a, o) => {
    const m = /^(.+?): .+?, (\d{2}\.\d{2}\.\d{4})(?: bis (\d{2}\.\d{2}\.\d{4}))?, \d+ N[aä]cht/.exec(zeile1(a, /, \d+ N[aä]cht/)); if (m) return { frage: `Soll ich für ${m[1]} ein Bett suchen?`, text: "Ja, Bett suchen", satz: `Buche für ${m[1]} eine Unterkunft vom ${m[2]} bis ${m[3] || m[2]}` };
    return o.drole === "unterkunft" && zeile1(a, /nicht zu beurteilen/) ? { frage: "Soll ich die fehlenden Angaben anfordern?", text: "Ja, anfordern", satz: "Fordere die fehlenden Angaben an" } : null; } },
  "fg-f2": { sicht: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"], tun: (a, o) => { const t = (TAG.exec(zeile1(a)) || [])[0] || o.tag; return t ? { frage: `Soll ich die Autos für den ${t} zusammenstellen?`, text: "Ja, zusammenstellen", satz: `Stell die Autos für den ${t} zusammen` } : null; } },
  "fg-f3": { sicht: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"], tun: () => ({ frage: "Soll ich die Fahrten dem Plan anpassen?", text: "Ja, anpassen", satz: "Pass die Fahrten dem Plan an" }) },
  "kom-f3": { sicht: ["unbest"], recht: ["plan"], tun: (a) => { const m = /^(.+?): /.exec(zeile1(a, TAG)); return m ? { frage: `Soll ich ${m[1]} an die geänderte Schicht erinnern?`, text: "Ja, erinnern", satz: `Erinnere ${m[1]} an die geänderte Schicht` } : null; } },
  "mat-f2": { sicht: ["matverfolgung", "material"], recht: ["material"], tun: () => ({ frage: "Soll ich die überfälligen Rückgaben anmahnen?", text: "Ja, anmahnen", satz: "Mahne die überfälligen Rückgaben an" }) },
});
/** La tâche, en mots qui se lisent seuls chez celui qui la reçoit ; aucune donnée de la réponse. */
const AUFGABE_TEXT = Object.freeze({ "plan-f6": "Ersatz für die offenen Posten suchen", stunden_gefahr: "Ersatz für die Schichten in Gefahr suchen, die nächste zuerst", "koo-f4": "Über die wartenden Punkte entscheiden", "pers-f6": "Über die offenen Anträge entscheiden" });
const ersterSatz = (s) => txt((/^(.+?[.!])(?=\s|$)/u.exec(txt(s)) || [])[1] || s).replace(/[.!]+$/u, "");
/** « Bei der Person anfordern » → « … anfordern (Thema) » : le sujet vient de la question, jamais d'une ligne. */
const aufgabeText = (id, e, titel) => { const t = ersterSatz(e.tun); return AUFGABE_TEXT[id] || (titel && !t.toLowerCase().includes(titel.toLowerCase()) ? `${titel} – ${t}` : t); };

const sichtVon = (drole) => { try { return ansichtenVon(drole) || []; } catch { return []; } };
function darfDirekt(d, k) {
  if (d.nur) return d.nur.includes(k.drole); const menue = sichtVon(k.drole);
  return d.sicht.some((s) => menue.includes(s)) && d.recht.some((b) => { try { return darfSchreiben(b, k.drole, k.schreibRechte || undefined); } catch { return false; } });
}
/**
 * @param o.titel le nom de la question (« TÜV fällig ») ; o.morgen « TT.MM.JJJJ » : la tâche d'un autre service demande un jour (koordination/logic.js#fristPflichtFuerAuftrag), la carte le montre et il se change ; o.tag : le jour demandé (sinon aujourd'hui)
 * @returns null | { wer: "", frage, text, satz } : la forme de `nachfrage` (formulierung.js), que « Ja » et « Mach das » lisent déjà
 */
export function loesungFuer(id, antwort, { kontext = null, titel = "", morgen = "", tag = "" } = {}) {
  const e = FOLGEN[id] || FOLGEN_STADT[id], k = kontext || {}; if (!e || !k.drole || !loesungAn() || !wasJetzt(id, antwort, k.drole).length || (antwort.zeilen || []).some((z) => z && z.tun)) return null;
  const d = DIREKT[id], direkt = d && darfDirekt(d, k) ? d.tun(antwort, { tag, drole: k.drole }) : null; if (direkt) return { wer: "", ...direkt };
  const an = e.dran && e.dran !== k.drole ? AN[e.dran] : null; if (!an) return null;
  const was = aufgabeText(id, e, titel); const menue = sichtVon(k.drole);
  // qui ne donne pas de tâche (QM), ou quand la Geschäftsführung décide : on demande, on n'ordonne pas
  if (e.dran === "chefin" || k.drole === "qm" || !menue.includes("todos") || !morgen) return { wer: "", frage: `Soll ich ${an[1]} darum bitten?`, text: "Ja, darum bitten", satz: `Frag ${an[1]}: Bitte ${was.charAt(0).toLowerCase()}${was.slice(1)}` };
  return { wer: "", frage: `Soll ich das ${an[0]} als Aufgabe geben?`, text: `Ja, an ${an[1]}`, satz: `Weise ${an[0]} eine Aufgabe zu: ${was}, bis ${morgen}` };
}
