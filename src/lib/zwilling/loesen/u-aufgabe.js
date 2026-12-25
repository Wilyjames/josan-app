// ============================================================
//  DER ZWILLING LÖST · AUFGABE AN DEN DIENST (JUMEAU-1, 24.12.2026). PUR. Vaut für JEDE Ursache: Wer selbst nicht schreiben darf, gibt es mit einem Druck weiter.
//  Der eigene Dienst bekommt keine Aufgabe von sich selbst. Tür: u-aufgabe-tueren.js (Koordination, dieselbe wie im Schirm Aufgaben).
// ============================================================
import { lnNur } from "./lnStand.js"; import { ersatzRest, vorschlagTag } from "./u-ersatz.js"; import { ENTSCHEIDET, planungNurAn } from "../planungNur1225.js"; import { berlinTag } from "../../dates.js"; import { DIENST, dienstVon, ids, immerDienst, viele } from "./vertrag.js";

/** Was der Dienst tun soll, kurz genug für einen Titel. Kein Name, kein Betrag. */
export const AUFGABE_WORT = Object.freeze({
  lohn: "Schritt im Lohn erledigen", niemand: "Zuständige Person festlegen", person: "Schicht besetzen", absage: "Ersatz einteilen", nachweis: "Nachweis anfordern", fahrzeug: "Fahrzeug prüfen", uebernahme: "Übernahme unterschreiben lassen", ablauf: "Schritt im Ablauf erledigen",
  antwort: "Anfrage beantworten", ja: "Entscheiden", zusage: "Zusage einholen", abwesend: "Abwesenheit klären", bett: "Unterkunft suchen", haus: "In der Unterkunft klären", uebergabe: "Übergabe von Material klären", aufenthalt: "Aufenthalt klären", fahrt: "Fahrt eintragen", doppelt: "Doppelte Schicht lösen", sakra: "Sakra einteilen", plan: "Plan senden",
  durch: "Durchführung eintragen", uhrzeit: "Uhrzeit eintragen", ln: "Leistungsnachweis anfordern", bericht: "Tagesbericht schreiben", pruefen: "Prüfen", beleg: "Tankbeleg anfordern", rechnung: "Rechnung schreiben", zahlung: "Nach der Zahlung fragen", zuordnung: "Kosten zuordnen", defizit: "Ursache des Defizits prüfen",
  projekt: "Auftrag oder Projekt ergänzen", adresse: "Adresse ergänzen", konto: "Zugang klären", recht: "Recht geben", lager: "Ausgabe buchen", nachricht: "Nachricht beantworten", abweichung: "Abweichung bewerten", abweichung_zu: "Abweichung schließen", unfall: "Unfall bearbeiten", bestand: "Material nachbestellen",
  material: "Material auf die Baustelle bringen", rueckgabe: "Rückgabe buchen", defekt: "Defektes Material entscheiden", bau: "In der App ergänzen", anders: "Ansehen und erledigen", termin: "Vor der Frist erledigen", spaet: "Meldung erledigen", offen: "Meldung bestätigen",
  alt: "Alte Meldung erledigen", stunden: "Stunden prüfen", kenntnis: "Ansehen", todo: "Ansehen und erledigen",
  zu_fahrzeug: "Fahrzeug zuteilen", zu_bett: "Bett zuteilen", zu_fahrt: "Fahrt einteilen",   // was zugeteilt wird (planungNur1225.js) : die Einsatzleitung entscheidet
  ln_liegt: "Leistungsnachweis prüfen", ln_abgelehnt: "Leistungsnachweis korrigieren lassen", ln_unterschrift: "Unterschrift für den Leistungsnachweis einholen",   // je Stand (lnStand.js), keine eigene Ursache
});
/** Ab wann es gebraucht wird : der Tag der Sache, sonst der erste Tag in der Nummer des Bedarfs. */
const tagVon = (d) => d.tag || (/:(\d{4}-\d\d-\d\d)_\d{4}-\d\d-\d\d$/u.exec(d.id) || [])[1] || "";
const jeName = (l) => Object.fromEntries(l.filter((d) => d.name).map((d) => [d.id, d.name]));
export const wortFuer = (ursache) => AUFGABE_WORT[ursache] || "Ansehen und erledigen";
/** Liegt eine Sache der Unterkunft oder des Materials unter einer fremden Ursache, sagt die Aufgabe trotzdem, worum es geht : nie « Leistungsnachweis anfordern » für ein Bett. */
const EIGEN = { lnb: ["ln_liegt", ["ln", "pruefen", "rechnung", "todo"]], unterkunft: ["haus", ["bett", "aufenthalt", "haus", "adresse", "termin"]], material: ["uebergabe", ["lager", "defekt", "rueckgabe", "pruefen", "uebergabe", "bestand", "material", "termin"]] };
const LN_DING = /^(?:ln|ln-woche|schicht):/u, sacheVon = (ursache, dinge) => { if (dinge.length && dinge.every((d) => /^ziel:/u.test(d.id))) return "anders"; if (dinge.length && dinge.every((d) => /^lnanfrage:/u.test(d.id))) return "ln"; if (ursache === "abweichung" && dinge.length && dinge.every((d) => /, alles geprüft$/u.test(d.name || ""))) return "abweichung_zu"; if ((ursache === "ln" || ursache === "pruefen") && dinge.length && dinge.every((d) => LN_DING.test(d.id))) { const s = lnNur(dinge); if (AUFGABE_WORT[`ln_${s}`]) return `ln_${s}`; } const e = EIGEN[immerDienst(dinge)]; return e && !e[1].includes(ursache) ? e[0] : ursache; };
/** « Aufgabe an die Lohnbuchhaltung » ; le service lui-même : null (il a ses propres boutons), sauf s'il n'y a que lui : la tâche se pose alors dans sa liste. */
/** `plant` ({ gibt, satz, was, wahl }, register.js#plantHier) : hier entscheidet die Einsatzleitung ; sie bekommt die Aufgabe, der Vorschlag steht darin. `gibt` false : sie hat entschieden, der Dienst trägt ein. */
export function aufgabeFuer(ursache, dinge, wer, plant = null) {
  const sache = plant && plant.was ? `zu_${plant.was}` : sacheVon(ursache, dinge), wort = AUFGABE_WORT[sache]; if (!wort || !dinge.length || dinge.every((d) => d.fuer) || (ursache === "todo" && dinge.every((d) => /^aufgabe:/u.test(d.id)))) return null;   // eine Aufgabe über eine Aufgabe hilft niemandem (JUMEAU-2 25.12)
  const an = plant && plant.gibt ? "einsatzleiter" : dienstVon(ursache, dinge), selbst = !!wer && wer.drole === an, vorschlag = plant ? plant.satz : "", tag = plant && plant.was ? dinge.map(tagVon).filter(Boolean).sort()[0] || "" : vorschlag ? vorschlagTag(ursache, dinge) : "", heute = !!ersatzRest(ursache, dinge) || (!!tag && tag <= berlinTag(wer.jetzt || new Date())), hinweis = !selbst && !!wer && wer.drole === "qm";   // das Qualitätsmanagement schlägt vor, es weist keine Aufgabe zu (koordination, GF-03)
  return Object.freeze({
    id: `aufgabe-${ursache}`, ursache, aufgabe: true, kurz: selbst ? "In meine Aufgaben" : hinweis ? "Hinweis" : "Aufgabe geben", haupt: false, einzeln: true, recht: null, porte: hinweis ? "hinweisGeben" : "aufgabeGeben",
    knopf: () => (selbst ? "In meine Aufgaben" : hinweis ? `Hinweis an ${DIENST[an]}` : `Aufgabe an ${DIENST[an]}`),
    wirkung: (n) => (selbst ? `Legt ${n === 1 ? "das" : `diese ${viele(n, "Sache", "Sachen")}`} mit Frist ${heute ? "heute" : "morgen"} in deine Aufgaben: ${wort}.` : `${DIENST[an].replace(/^den /, "der ").replace(/^./, (c) => c.toUpperCase())} bekommt ${hinweis ? "einen Hinweis" : heute ? "eine Aufgabe für heute" : "eine Aufgabe bis morgen"}: ${wort}${n === 1 ? "" : `, ${viele(n, "Sache", "Sachen")}`}.`),
    args: (l) => ({ dinge: ids(l), an, ursache: sache, namen: l.map((d) => d.name || "").filter(Boolean), ...(ersatzRest(ursache, l) ? { notiz: ersatzRest(ursache, l) } : vorschlag ? { notiz: plant.gibt && plant.wahl && plant.wahl.length ? ENTSCHEIDET : vorschlag, heute, ...(plant.wahl && plant.wahl.length ? { wahl: plant.wahl, je: jeName(l) } : {}) } : {}) }),   // eine laufende Schicht : wer frei ist, steht in der Aufgabe, und sie gilt heute
  });
}

/** Concept 1 n° 3 (JUMEAU-2, 25.12.) : jedes Problem trägt seine Lösung und zwei andere Wege, nie eine Warnung allein. Fehlen eigene Wege, füllen diese drei auf : selbst übernehmen, an eine andere Abteilung geben, die Leitung entscheiden lassen. Türen und « Rückgängig » wie bei der Aufgabe. Was nur zur Kenntnis dasteht, ist kein Problem. */
const KEIN_PROBLEM = ["kenntnis", "bau", "todo"], WEGE = 3;
const PLAN = ["person", "absage", "doppelt"];
export function weitereFuer(ursache, dinge, wer, da = 0, plant = null) {
  if (KEIN_PROBLEM.includes(ursache) || !dinge.length || !wer || !wer.drole || dinge.every((d) => /^aufgabe:/u.test(d.id))) return [];
  const sache = plant && plant.was ? `zu_${plant.was}` : sacheVon(ursache, dinge), wort = AUFGABE_WORT[sache], an = plant && plant.gibt ? "einsatzleiter" : dienstVon(ursache, dinge), qm = wer.drole === "qm"; if (!wort) return [];
  const danach = (d, { eingabe, wer: w } = {}) => (p) => { const z = p || eingabe; return w && w.drole === z ? "In deinen Aufgaben" : DIENST[z] ? `An ${DIENST[z]} übergeben` : "übergeben"; };
  const basis = { ursache, aufgabe: true, weiter: true, haupt: false, einzeln: false, recht: null }, args = (ziel) => (l, { eingabe = "" } = {}) => ({ dinge: ids(l), an: ziel || eingabe, ursache: sache, namen: l.map((d) => d.name || "").filter(Boolean) });
  const selbst = !(plant && plant.gibt) && an !== wer.drole && Object.hasOwn(DIENST, wer.drole) && { ...basis, id: `weiter-selbst-${ursache}`, kurz: "Selbst übernehmen", porte: "aufgabeGeben", knopf: () => "Ich übernehme das selbst", wirkung: () => `Steht mit Frist morgen in deinen Aufgaben: ${wort}.`, args: args(wer.drole), danach: (d, x) => danach(d, x)(wer.drole) };
  const oben = plant || (PLAN.includes(ursache) && planungNurAn()) ? null : an !== "chefin" && wer.drole !== "chefin" ? "chefin" : an !== "verwaltung" && wer.drole !== "verwaltung" ? "verwaltung" : null, leitung = oben && { ...basis, id: `weiter-leitung-${ursache}`, kurz: oben === "chefin" ? "Leitung fragen" : "Verwaltung", porte: qm ? "hinweisGeben" : "aufgabeGeben", knopf: () => (oben === "chefin" ? "Geschäftsführung entscheiden lassen" : "Verwaltung klären lassen"),
    wirkung: () => `${oben === "chefin" ? "Die Geschäftsführung" : "Die Verwaltung"} bekommt ${qm ? "einen Hinweis" : "eine Aufgabe bis morgen"}: ${wort}.`, args: args(oben), danach: (d, x) => danach(d, x)(oben) };
  const andere = { ...basis, id: `weiter-andere-${ursache}`, kurz: "Weitergeben", porte: qm ? "hinweisGeben" : "aufgabeGeben", knopf: () => "An eine andere Abteilung geben", wirkung: () => `Du wählst die Abteilung. Sie bekommt ${qm ? "einen Hinweis" : "eine Aufgabe bis morgen"}: ${wort}.`,
    eingabe: { art: "wahl", wort: "Abteilung", wahl: () => Object.entries(DIENST).filter(([d]) => d !== an && d !== wer.drole).map(([d, w]) => [d, w.replace(/^(?:die|das|den) /u, "")]) }, args: args(""), danach: (d, x) => danach(d, x)("") };
  return [selbst, andere, leitung].filter(Boolean).slice(0, Math.max(0, WEGE - da)).map(Object.freeze);
}
