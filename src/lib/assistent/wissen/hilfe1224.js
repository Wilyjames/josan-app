// S5 · 24.12.2026 — « WER BIST DU? » / « WAS KANNST DU? » (Chef : kurz, kein Handbuch). PUR.
// Ein Satz, fünf Fragen, die zu diesem Profil passen, und « Alles, was ich kann ». Jede Frage gehört zu einem Bereich, den das Profil sehen darf ;
// die ganze Liste ist nach Themen geordnet, ohne die inneren Wörter des Zwillings.
const JE_PROFIL = Object.freeze({
  chefin: ["zwilling_mein_offen", "schichten_unbesetzt", "kf_ln", "abwesenheit", "kf_projekte"], master: ["zwilling_mein_offen", "schichten_unbesetzt", "kf_ln", "abwesenheit", "kf_projekte"],
  einsatzleiter: ["zwilling_mein_offen", "schichten_unbesetzt", "bestaetigung", "fuhrpark_fahrzeuge", "unterkunft_fehlt"], teamleiter: ["zwilling_mein_offen", "schichten_unbesetzt", "aufgaben", "abteilungsberichte", "kf_projekte"],
  verwaltung: ["zwilling_mein_offen", "qualifikationen", "dokumente_ablauf", "abwesenheit", "stamm_mitarbeiter"], lohn: ["zwilling_mein_offen", "kf_monatsabschluss", "zeitbefund", "kraftstoff_belege", "abwesenheit"],
  lnb: ["zwilling_mein_offen", "kf_ln", "kf_ln_postfach", "kf_ln_pruefscore", "kf_projekte"], qm: ["zwilling_mein_offen", "kf_qm", "kf_audit_probe", "aufgaben", "qualifikationen"],
  fuhrpark: ["zwilling_mein_offen", "fuhrpark_tuev", "fuhrpark_fahrzeuge", "fuhrpark_anfragen", "fuhrpark_fuehrerschein"], kraftstoff: ["zwilling_mein_offen", "kraftstoff_belege", "kraftstoff_anfragen", "fuhrpark_zuordnung", "fuhrpark_fahrzeuge"],
  material: ["zwilling_mein_offen", "material_nachbestellung", "material_bestand", "material_ausgabe", "schichten_unbesetzt"], unterkunft: ["zwilling_mein_offen", "unterkunft_fehlt", "unterkunft_betten", "abwesenheit", "schichten_unbesetzt"],
  fahrgemeinschaft: ["zwilling_mein_offen", "fahrgemeinschaft", "fuhrpark_fahrzeuge", "abwesenheit", "schichten_unbesetzt"],
  projektmanager: ["zwilling_mein_offen", "kf_projekte", "kf_nachtraege", "kf_projektierung", "kf_anforderungen"], statistiker: ["zwilling_mein_offen", "kf_kennzahlen", "kf_projekte", "kf_nachtraege", "schichten_unbesetzt"],
});
const MITARBEITER = Object.freeze(["Was ist heute meine Schicht?", "Wo ist der Treffpunkt?", "Was fehlt mir noch für morgen?", "Wie viele Stunden habe ich in diesem Monat?", "Wie viel Urlaub habe ich noch?"]);   // die Fragen seines Katalogs (lib/smart/katalog.js, ma-f1 bis ma-f6), Wort für Wort
const THEMEN = Object.freeze([
  ["Dein Tag", /^(zwilling_mein_offen|meine_|mein_tagesbericht|nachrichten|benachrichtigungen|aufgaben|entscheidungsliste)/], ["Plan", /^(schichten_|bestaetigung|wochenplan|einsatzsteuerung|durchfuehrung|bautagebuch|fahrgemeinschaft)/],
  ["Personal", /^(abwesenheit|antraege_|qualifikationen|pflicht_|dokument|stamm_mitarbeiter|stamm_funktionen|zeit)/], ["Baustellen und Projekte", /^(stamm_|kf_projekt|kf_nachtraege|kf_anforderungen)/],
  ["Leistungsnachweise und Rechnungen", /^(kf_ln|kf_rechnungen|postfach)/], ["Lohn und Zahlen", /^(kf_monat|kf_lohn|kf_kennzahlen)/], ["Fahrzeuge und Kraftstoff", /^(fuhrpark_|kraftstoff_)/],
  ["Material und Unterkunft", /^(material_|unterkunft_)/], ["Qualität", /^(kf_|abteilungsberichte)/], ["Vorausblick", /^zwilling_(vorausblick|stundenkette|bilanz)/],
]);
export const ALLES_FRAGE = "Was kannst du alles?";
const ALLES = /\b(alles|ganze liste|tout)\b/i;
const frage = (t) => ({ art: "frage", text: t, ersetzen: t });

/** `bereiche` : die Bereiche dieses Profils (id, beispiel). Rend { kopf, zeilen, vorschlaege }. */
export function hilfeAntwort(text, drole, bereiche = []) {
  const da = (Array.isArray(bereiche) ? bereiche : []).filter((d) => d && d.id && d.beispiel);
  if (ALLES.test(String(text || ""))) {
    const weg = new Set(), zeilen = [];
    for (const [name, muster] of THEMEN) {
      const l = da.filter((d) => !weg.has(d.id) && muster.test(d.id)); l.forEach((d) => weg.add(d.id));
      if (l.length) zeilen.push({ text: `${name}: ${l.slice(0, 3).map((d) => `„${d.beispiel}“`).join(" ")}` });
    }
    return { kopf: "Das kannst du mich fragen, in deinen Worten:", zeilen, vorschlaege: [] };
  }
  const wunsch = drole ? (JE_PROFIL[drole] || []).map((id) => (da.find((d) => d.id === id) || {}).beispiel) : MITARBEITER;
  const fragen = [...new Set([...wunsch, ...da.map((d) => d.beispiel)].filter(Boolean))].slice(0, 5);
  return { kopf: "Ich bin Wily. Frag mich etwas, oder sag mir, was ich tun soll.", zeilen: [], vorschlaege: [...fragen.map(frage), { art: "frage", text: "Alles, was ich kann", ersetzen: ALLES_FRAGE }] };
}
