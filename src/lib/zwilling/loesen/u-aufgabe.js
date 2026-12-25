// ============================================================
//  DER ZWILLING LÖST · AUFGABE AN DEN DIENST (JUMEAU-1, 24.12.2026). PUR. Vaut für JEDE Ursache: Wer selbst nicht schreiben darf, gibt es mit einem Druck weiter.
//  Der eigene Dienst bekommt keine Aufgabe von sich selbst. Tür: u-aufgabe-tueren.js (Koordination, dieselbe wie im Schirm Aufgaben).
// ============================================================
import { lnNur } from "./lnStand.js"; import { DIENST, dienstVon, ids, immerDienst, viele } from "./vertrag.js";

/** Was der Dienst tun soll, kurz genug für einen Titel. Kein Name, kein Betrag. */
export const AUFGABE_WORT = Object.freeze({
  lohn: "Schritt im Lohn erledigen", niemand: "Zuständige Person festlegen", person: "Schicht besetzen", absage: "Ersatz einteilen", nachweis: "Nachweis anfordern", fahrzeug: "Fahrzeug prüfen", uebernahme: "Übernahme unterschreiben lassen", ablauf: "Schritt im Ablauf erledigen",
  antwort: "Anfrage beantworten", ja: "Entscheiden", zusage: "Zusage einholen", abwesend: "Abwesenheit klären", bett: "Unterkunft suchen", haus: "In der Unterkunft klären", uebergabe: "Übergabe von Material klären", aufenthalt: "Aufenthalt klären", fahrt: "Fahrt eintragen", doppelt: "Doppelte Schicht lösen", sakra: "Sakra einteilen", plan: "Plan senden",
  durch: "Durchführung eintragen", uhrzeit: "Uhrzeit eintragen", ln: "Leistungsnachweis anfordern", bericht: "Tagesbericht schreiben", pruefen: "Prüfen", beleg: "Tankbeleg anfordern", rechnung: "Rechnung schreiben", zahlung: "Nach der Zahlung fragen", zuordnung: "Kosten zuordnen", defizit: "Ursache des Defizits prüfen",
  projekt: "Auftrag oder Projekt ergänzen", adresse: "Adresse ergänzen", konto: "Zugang klären", recht: "Recht geben", lager: "Ausgabe buchen", nachricht: "Nachricht beantworten", abweichung: "Abweichung bewerten", unfall: "Unfall bearbeiten", bestand: "Material nachbestellen",
  material: "Material auf die Baustelle bringen", rueckgabe: "Rückgabe buchen", defekt: "Defektes Material entscheiden", bau: "In der App ergänzen", anders: "Ansehen und erledigen", termin: "Vor der Frist erledigen", spaet: "Meldung erledigen", offen: "Meldung bestätigen",
  alt: "Alte Meldung erledigen", stunden: "Stunden prüfen", kenntnis: "Ansehen", todo: "Ansehen und erledigen",
  ln_liegt: "Leistungsnachweis prüfen", ln_abgelehnt: "Leistungsnachweis korrigieren lassen", ln_unterschrift: "Unterschrift für den Leistungsnachweis einholen",   // je Stand (lnStand.js), keine eigene Ursache
});
export const wortFuer = (ursache) => AUFGABE_WORT[ursache] || "Ansehen und erledigen";
/** Liegt eine Sache der Unterkunft oder des Materials unter einer fremden Ursache, sagt die Aufgabe trotzdem, worum es geht : nie « Leistungsnachweis anfordern » für ein Bett. */
const EIGEN = { lnb: ["ln_liegt", ["ln", "pruefen", "rechnung", "todo"]], unterkunft: ["haus", ["bett", "aufenthalt", "haus", "adresse", "termin"]], material: ["uebergabe", ["lager", "defekt", "rueckgabe", "pruefen", "uebergabe", "bestand", "material", "termin"]] };
const LN_DING = /^(?:ln|ln-woche|schicht):/u, sacheVon = (ursache, dinge) => { if (dinge.length && dinge.every((d) => /^lnanfrage:/u.test(d.id))) return "ln"; if ((ursache === "ln" || ursache === "pruefen") && dinge.length && dinge.every((d) => LN_DING.test(d.id))) { const s = lnNur(dinge); if (AUFGABE_WORT[`ln_${s}`]) return `ln_${s}`; } const e = EIGEN[immerDienst(dinge)]; return e && !e[1].includes(ursache) ? e[0] : ursache; };
/** « Aufgabe an die Lohnbuchhaltung » ; le service lui-même : null (il a ses propres boutons), sauf s'il n'y a que lui : la tâche se pose alors dans sa liste. */
export function aufgabeFuer(ursache, dinge, wer) {
  const sache = sacheVon(ursache, dinge), wort = AUFGABE_WORT[sache]; if (!wort || !dinge.length || (ursache === "todo" && dinge.every((d) => /^aufgabe:/u.test(d.id)))) return null;   // eine Aufgabe über eine Aufgabe hilft niemandem (JUMEAU-2 25.12)
  const an = dienstVon(ursache, dinge), selbst = !!wer && wer.drole === an, hinweis = !selbst && !!wer && wer.drole === "qm";   // das Qualitätsmanagement schlägt vor, es weist keine Aufgabe zu (koordination, GF-03)
  return Object.freeze({
    id: `aufgabe-${ursache}`, ursache, aufgabe: true, kurz: selbst ? "In meine Aufgaben" : hinweis ? "Hinweis" : "Aufgabe geben", haupt: false, einzeln: true, recht: null, porte: hinweis ? "hinweisGeben" : "aufgabeGeben",
    knopf: () => (selbst ? "In meine Aufgaben" : hinweis ? `Hinweis an ${DIENST[an]}` : `Aufgabe an ${DIENST[an]}`),
    wirkung: (n) => (selbst ? `Legt ${n === 1 ? "das" : `diese ${viele(n, "Sache", "Sachen")}`} mit Frist morgen in deine Aufgaben: ${wort}.` : `${DIENST[an].replace(/^den /, "der ").replace(/^./, (c) => c.toUpperCase())} bekommt ${hinweis ? "einen Hinweis" : "eine Aufgabe bis morgen"}: ${wort}${n === 1 ? "" : `, ${viele(n, "Sache", "Sachen")}`}.`),
    args: (l) => ({ dinge: ids(l), an, ursache: sache, namen: l.map((d) => d.name || "").filter(Boolean) }),
  });
}
