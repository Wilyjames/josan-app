// ============================================================
//  WILY LÖST (ZWILLING-SMART-1, 24.12.2026, COORD : « après chaque réponse qui montre un problème, un bouton qui le résout ») — clé `josan:loesung_knopf_1224`, livrée AUS. PUR.
//  « Was jetzt? » (folgen.js) dit déjà ce qui arrive sans geste, le geste, et qui est dran. Ici : la phrase d'ordre que Wily exécute DÉJÀ pour ce geste.
//   ① un ordre qui résout (DIREKT), quand ce profil a l'écran et le droit d'écrire ;
//   ② sinon, quand un autre service est dran : la tâche (ou la question) part chez lui ;
//   ③ sinon c'est à toi : la première ligne s'ouvre, à l'endroit exact (`ziel` de la ligne, `worte` pour s'y poser : zwillingNeu/kern/zeigen.js). Rien n'est écrit, tu décides.
//  Toucher le bouton, « Ja » ou « Mach das » pose seulement la carte de l'ordre : elle attend son propre « Ja ». Aucun droit neuf : l'ordre refait ses contrôles.
//  UN APPUI SUFFIT (ordre du Chef, 24.12., 23:08 ; ZWILLING-LOEST-1224.md) : une tâche, une demande à un service, un rappel partent sans deuxième « Ja » (`sofort`). Le bouton et sa phrase disent l'effet entier.
//   Un rappel porte `nur` : le texte des lignes montrées. L'ordre ne garde que ces personnes ; s'il ne peut pas se restreindre, la carte se montre d'abord (assistent/sofort1224.js). Plan, argent, lit, congé : toujours la carte.
//  Lohn : aucun ordre d'argent d'ici (Freigabe, Satz, Abzug) ; la phrase d'une tâche ne porte ni nom, ni montant, ni motif.
// ============================================================
import { ansichtenVon, darfSchreiben } from "../../../roles.js";
import { LOESUNG_SCHALTER, loesungAn } from "./loesungSchalter1224.js";
import { loesenFuer } from "./loesen1224.js";
import { SCHIRM_NAME } from "../../katalogOrdre1224.js";
import { FOLGEN, FOLGEN_STADT, wasJetzt } from "./folgen.js";

export { LOESUNG_SCHALTER, loesungAn };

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
const bestellen = (m) => (m && +m[2] > 0 ? { frage: `Soll ich ${m[2]} × ${m[1]} nachbestellen lassen?`, text: "Ja, nachbestellen", satz: `Bestell ${m[2]} ${m[1]} nach`, sofort: true } : null);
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
  // le jour de la DEUXIÈME Schicht (« …, dann 25.12.2026 06:00 ») : c'est elle qui commence trop tôt
  "plan-f5": { sicht: ["plan"], recht: ["plan"], tun: (a) => { const m = /^(.+?): .*, dann (\d{1,2}\.\d{1,2}\.\d{4})/.exec(zeile1(a)); return m ? { frage: `Soll ich für ${m[1]} am ${m[2]} einen Ersatz suchen?`, text: "Ja, Ersatz suchen", satz: `Such einen Ersatz für ${m[1]} am ${m[2]}` } : null; } },
  // l'Audit-Mappe s'ouvre sur un audit neuf, pas sur ce qui manque : qui tient le LN reçoit la demande
  "dok-f1": { nur: ["qm"], tun: (a) => { const m = /^(.+?): .*Leistungsnachweis/.exec(zeile1(a, /: .*Leistungsnachweis/)); return m ? { frage: `Soll ich das LN-Management um die Nachweise für ${m[1]} bitten?`, text: "Ja, darum bitten", satz: `Frag das LN-Management: Bitte die fehlenden Leistungsnachweise für ${m[1]} ablegen`, sofort: true } : null; } },
  "mat-f3": { sicht: ["material"], recht: ["material"], tun: (a) => bestellen(/^(.+?), .*?: es fehlen (\d+)(?![\d,])/.exec(zeile1(a, /: es fehlen \d/))) },
  "mat-f7": { sicht: ["material"], recht: ["material"], tun: (a) => { const m = /^(.+?): .*?, (\d+)(?![\d,.]) .*fehl(?:t|en) zum Mindestbestand/.exec(zeile1(a, /zum Mindestbestand/)); return bestellen(m); } },
  "mat-f5": { sicht: ["material"], recht: ["material"], tun: () => ({ frage: "Soll ich die älteste Meldung bearbeiten?", text: "Ja, bearbeiten", satz: "Bearbeite die Meldung zum Material" }) },
  "wi-f4": { sicht: ["statzuord"], recht: ["kosten"], tun: () => ({ frage: "Soll ich die offenen Kosten nach dem Vorschlag zuordnen?", text: "Ja, zuordnen", satz: "Ordne die offenen Kosten zu" }) },
  "mat-f2": { sicht: ["matverfolgung", "material"], recht: ["material"], tun: () => ({ frage: "Soll ich die überfälligen Rückgaben anmahnen?", text: "Ja, anmahnen", satz: "Mahne die überfälligen Rückgaben an" }) },
});
/** La tâche, en mots qui se lisent seuls chez celui qui la reçoit ; aucune donnée de la réponse. */
const AUFGABE_TEXT = Object.freeze({ "plan-f6": "Ersatz für die offenen Posten suchen", stunden_gefahr: "Ersatz für die Schichten in Gefahr suchen, die nächste zuerst", "koo-f4": "Über die wartenden Punkte entscheiden", "pers-f6": "Über die offenen Anträge entscheiden" });
const ersterSatz = (s) => txt((/^(.+?[.!])(?=\s|$)/u.exec(txt(s)) || [])[1] || s).replace(/[.!]+$/u, "");
/** « Bei der Person anfordern » → « … anfordern (Thema) » : le sujet vient de la question, jamais d'une ligne. */
const aufgabeText = (id, e, titel) => { const t = ersterSatz(e.tun); return AUFGABE_TEXT[id] || (titel && !t.toLowerCase().includes(titel.toLowerCase()) ? `${titel} – ${t}` : t); };
/** La même chose, demandée : « Bitte erinnern oder anrufen (Schicht-Bestätigungen) ». Un nom garde sa majuscule (« Bitte Ersatz suchen »). */
const KLEIN = /^(?:D(?:en|ie|er|as|em)|Beim?|Mit|Vor|Für|Über|Einen?|Jeden?|\p{L}+(?:en|ern|eln))(?=\s|,|:|$)/u;
const bitteText = (id, e, titel) => { const t = AUFGABE_TEXT[id] || ersterSatz(e.tun), k = KLEIN.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; return `Bitte ${k}${AUFGABE_TEXT[id] || !titel || t.toLowerCase().includes(titel.toLowerCase()) ? "" : ` (${titel})`}`; };

/** Les questions dont l'ordre écrit à des personnes. */
const RAPPEL = new Set(["plan-f4", "pers-f1", "ln-f1", "lohn-f4", "fuel-f2", "lohn-f7", "fz-f2", "kom-f3", "mat-f2"]);
/** Celles dont chaque ligne commence par la personne : le bouton dit combien, ou qui : celles qui sont montrées, et l'ordre s'y tient. */
const NAME_VORN = new Set(["plan-f4", "pers-f1"]);
function alsRappel(id, r, a) {
  const texte = (a.zeilen || []).map((z) => txt(z && z.text)).filter((t) => t && !/\(abgelehnt\)$/.test(t)), sofort = { nur: texte }; if (!NAME_VORN.has(id)) return { ...r, sofort };
  const wer = [...new Set(texte.map((t) => (/^([^:]+):\s/.exec(t) || [])[1]).filter(Boolean))]; if (!wer.length) return { ...r, sofort }; sofort.wer = wer;
  return wer.length === 1 ? { ...r, frage: `Soll ich ${wer[0]} jetzt erinnern?`, text: `Ja, ${wer[0]} erinnern`, sofort } : { ...r, frage: `Soll ich diese ${wer.length} Personen jetzt erinnern?`, text: `Ja, ${wer.length} Personen erinnern`, sofort };
}
/** Ce que la main ouvre, à l'accusatif, puis le mot du bouton ; `ziel` : l'écran quand la réponse n'en porte pas (les nombres de la ville). */
export const OEFFNEN = Object.freeze({
  "plan-f4": ["die Schicht", "Schicht"], "plan-f5": ["die Schicht", "Schicht"], "plan-f6": ["die Schicht", "Schicht"], "plan-f7": ["die Schicht", "Schicht"], "plan-f8": ["die Abwesenheit", "Abwesenheit"],
  "pers-f1": ["die Dokumente", "Dokumente"], "pers-f2": ["die Dokumente", "Dokumente"], "pers-f4": ["die Unterweisung", "Unterweisung"], "pers-f5": ["das Urlaubskonto", "Urlaubskonto"], "pers-f6": ["den Antrag", "Antrag"],
  "ln-f1": ["den Leistungsnachweis", "Nachweis"], "ln-f2": ["den Leistungsnachweis", "Nachweis"], "ln-f3": ["den Scan", "Scan"], "ln-f5": ["den Entwurf", "Entwurf"], "ln-f7": ["den Leistungsnachweis", "Nachweis"],
  "lohn-f4": ["die Zeiten", "Zeiten"], "lohn-f10": ["den Lohn-Monat", "Lohn-Monat"], "lohn-f12": ["die Klärung", "Klärung"], "lohn-f15": ["den Vorschuss", "Vorschuss"], "lohn-f16": ["den Lohn", "Lohn"], "lohn-f17": ["den Stundensatz", "Stundensatz"], "lohn-f18": ["die Reklamation", "Reklamation"],
  "pro-f4": ["den Nachtrag", "Nachtrag"], "pro-f9": ["die Anfrage", "Anfrage"], "wi-f4": ["die Kosten", "Kosten"], "wi-f10": ["die Rechnung", "Rechnung"], "wi-f11": ["die Baustelle ohne Rechnung", "Baustelle"],
  "mat-f3": ["das Material", "Material"], "mat-f5": ["die Meldung", "Meldung"], "mat-f7": ["den Artikel", "Artikel"], "fz-f2": ["die Übergabe", "Übergabe"], "fz-f3": ["das Fahrzeug", "Fahrzeug"], "fz-f4": ["den Führerschein", "Führerschein"], "fz-f7": ["den Vorgang", "Vorgang"],
  "fuel-f1": ["die Tankanfrage", "Tankanfrage"], "fuel-f2": ["den Tankbeleg", "Tankbeleg"], "unt-f1": ["den Bedarf", "Bedarf"], "unt-f9": ["die Miete", "Miete"], "fg-f2": ["die Fahrt", "Fahrt"], "fg-f3": ["die Fahrt", "Fahrt"],
  "qm-f1": ["die Abweichung", "Abweichung"], "qm-f2": ["die Maßnahme", "Maßnahme"], "qm-f8": ["die Reklamation", "Reklamation"], "koo-f3": ["die Aufgabe", "Aufgabe"], "koo-f4": ["die Entscheidung", "Entscheidung"], "kom-f2": ["die Nachricht", "Nachricht"], "kom-f3": ["die Schicht", "Schicht"], "dok-f1": ["die Baustelle", "Baustelle"], "sys-f5": ["die Stelle", "Stelle"],
  entscheidungen_gf: ["die Entscheidung", "Entscheidung", { view: "entscheidungen" }], rechnung_fehlt: ["die Baustelle ohne Rechnung", "Baustelle", { view: "finanzen" }], rechnung_ueberfaellig: ["die Rechnung", "Rechnung", { view: "finanzen" }],
});
/** Les mots d'une ligne qui la retrouvent à l'écran : ce qui est avant « : », sans les jours ni les heures (l'écran les écrit autrement). Un couple d'abord : la même ligne porte les deux. */
export function worteDerZeile(text) {
  const kopf = txt(text).split(/:\s/u)[0]; if (kopf === txt(text) && kopf.length > 40) return [];   // une phrase entière n'est pas un nom
  const l = kopf.split(/,\s+|\s+–\s+/u).map((t) => t.replace(/\s*\(.*$/u, "").replace(/\s+an (?:das|die|den|dem|der) .*$/u, "").replace(/^(?:Panne|Rechnung|Anfrage von)\s+(?=\S)/u, "").trim()).filter((t) => t.length >= 3 && !/\d{1,2}\.\d{1,2}\.|\d{1,2}:\d{2}|^(?:Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag|Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\b|^(?:ohne|seit|eingegangen|fällig)\b/u.test(t)).slice(0, 3);
  return l.length > 1 ? [l, ...l] : l;
}
/** Une facture se lit une par une chez les Leistungsnachweise (« Abrechnung », statistik/zahlTeile1224.js#rechnungZiel) ; « Kosten & Erlöse » n'en montre que la somme. */
const RECHNUNG = new Set(["wi-f10", "rechnung_ueberfaellig"]);
/** ③ : la ligne qui attend cette personne, ouverte. `satz` : la même chose à qui n'a pas de porte (la voix) : l'écran par son nom. */
function oeffnen(id, a, k) {
  const o = OEFFNEN[id]; if (!o) return null;
  const z = (a.zeilen || []).find((r) => r && r.text) || null, menue = sichtVon(k.drole), ziel = [RECHNUNG.has(id) ? { view: "ln", unteransicht: "rechnung" } : null, z && z.ziel, a.ziel, o[2]].find((t) => t && menue.includes(t.view)); if (!ziel) return null;
  const worte = a.stelle ? [txt(a.stelle)] : z ? worteDerZeile(z.text) : [], kopf = txt([].concat(worte[0] || [])[0]);
  return { wer: "", frage: `Soll ich ${o[0]} öffnen${kopf && kopf.length <= 48 ? `: ${kopf}` : ""}?`, text: `Ja, ${o[1]} öffnen`, satz: `Öffne ${SCHIRM_NAME[ziel.view] || o[1]}`, ziel, worte };
}

const sichtVon = (drole) => { try { return ansichtenVon(drole) || []; } catch { return []; } };
function darfDirekt(d, k) {
  if (d.nur) return d.nur.includes(k.drole); const menue = sichtVon(k.drole);
  return d.sicht.some((s) => menue.includes(s)) && d.recht.some((b) => { try { return darfSchreiben(b, k.drole, k.schreibRechte || undefined); } catch { return false; } });
}
/**
 * @param o.titel le nom de la question (« TÜV fällig ») ; o.morgen « TT.MM.JJJJ » : la tâche d'un autre service demande un jour (koordination/logic.js#fristPflichtFuerAuftrag), la carte le montre et il se change ; o.tag : le jour demandé (sinon aujourd'hui)
 * @returns null | { wer: "", frage, text, satz, sofort?, ziel?, worte? } : la forme de `nachfrage` (formulierung.js), que « Ja » et « Mach das » lisent déjà
 */
function eigene(id, antwort, { kontext = null, titel = "", morgen = "", tag = "" } = {}) {
  const e = FOLGEN[id] || FOLGEN_STADT[id], k = kontext || {}; if (!e || !k.drole || !loesungAn() || !wasJetzt(id, antwort, k.drole).length || (antwort.zeilen || []).some((z) => z && z.tun && !z.tun.neben)) return null;
  const d = DIREKT[id], direkt = d && darfDirekt(d, k) ? d.tun(antwort, { tag, drole: k.drole }) : null; if (direkt) return { wer: "", ...(RAPPEL.has(id) ? alsRappel(id, direkt, antwort) : direkt) };
  const an = e.dran && e.dran !== k.drole ? AN[e.dran] : null; if (!an) return oeffnen(id, antwort, k);
  const was = aufgabeText(id, e, titel); const menue = sichtVon(k.drole);
  // qui ne donne pas de tâche (QM), ou quand la Geschäftsführung décide : on demande, on n'ordonne pas
  if (e.dran === "chefin" || k.drole === "qm" || !menue.includes("todos") || !morgen) { const bitte = bitteText(id, e, titel); return { wer: "", frage: `Soll ich ${an[1]} fragen: „${bitte}“?`, text: `Ja, ${an[1]} fragen`, satz: `Frag ${an[1]}: ${bitte}`, sofort: true }; }
  return { wer: "", frage: `Soll ich ${an[0]} die Aufgabe geben: „${was}“, bis ${morgen}?`, text: `Ja, Aufgabe an ${an[1]}`, satz: `Weise ${an[0]} eine Aufgabe zu: ${was}, bis ${morgen}`, sofort: true };
}
/** La même, avec `loesen` quand le registre commun a ses boutons pour ces lignes (loesen1224.js) : l'écran montre alors ceux-là, les mêmes que dans la ville et sur la Lage ; `text` et `satz` restent le secours. */
export function loesungFuer(id, antwort, o = {}) {
  const r = eigene(id, antwort, o); if (!r) return null; const loesen = loesenFuer(id, antwort, o.kontext); return loesen ? { ...r, loesen } : r;
}
