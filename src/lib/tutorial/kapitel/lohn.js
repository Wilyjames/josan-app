// ============================================================
//  TUTORIAL · LES CHAPITRES DE LA LOHNBUCHHALTUNG. (Wortlaut 373 ; concept
//  Tutorial v1, section 6.)
//
//  Les trois lignes du registre : « Du erfasst und prüfst die Stunden. Du klärst
//  Abweichungen. Du schließt den Monat ab. » Trois chapitres sur le Zeiterfassung
//  du mois de paie, dans l'ordre du mois.
//
//  CE QU'ILS ENSEIGNENT. La proposition de l'app vient de l'heure réelle
//  confirmée, sinon du plan : elle n'est pas un jugement. Le décompte est la
//  décision du Lohn, avec sa catégorie et son motif ; trois regards le voient
//  ensuite. Et un mois clos ne se corrige plus que par un Nachtrag.
// ============================================================
const P = "lohn";

export const KAPITEL_LOHN = Object.freeze([
  {
    id: "lohn-stunden-pruefen", profil: P, modul: "Stunden", ic: "⏱", sicht: "lohnmonat", minuten: 3,
    titel: "Die Stunden des Monats prüfen",
    wozu: "Du siehst jede Schicht des Monats mit dem, was über sie bekannt ist: wer da war, was durchgeführt wurde, was abweicht.",
    schritte: [
      { id: "volet", anker: "lm-volet-zeit", geste: "tippen",
        satz: "„Zeiterfassung“ zeigt die Stunden des Monats, Schicht für Schicht.",
        beweis: { art: "anker_da", anker: "ze-kopf" } },
      { id: "filter", anker: "ze-filter", geste: "lesen",
        satz: "Die Filter grenzen ein: nach Baustelle, nach Person, nach Kanal." },
      { id: "kasten", anker: "ze-kasten", geste: "lesen",
        satz: "Ein Kasten ist eine Schicht: Baustelle, Tag und die Personen, die darauf standen." },
      { id: "praesenz", anker: "ze-chip-praesenz", geste: "lesen",
        satz: "Die Pastillen sagen für jede Person, was bekannt ist. Die Präsenz zuerst." },
      { id: "durchfuehrung", anker: "ze-chip-durchfuehrung", geste: "lesen",
        satz: "Die Durchführung sagt, ob die Schicht stattgefunden hat. Eine nicht durchgeführte Schicht wird nicht bezahlt." },
      // 11.11.2026 (audit, mesuré à l'écran) : la pastille n'existe que pour une ligne mesurée ;
      // la ligne, elle, est toujours là, et sa colonne « Abweichung » dit l'un ou l'autre.
      { id: "abweichung", anker: "ze-zeile", geste: "lesen",
        satz: "In der Zeile heißt „Abweichung“: die gemeldeten Stunden weichen vom Plan ab. „Nicht gemessen“ heißt: niemand hat Stunden gemeldet." },
      { id: "abrechnung", anker: "ze-kopf-abrechnung", geste: "lesen",
        satz: "Die Spalte „Abrechnung“ ist deine. Dort steht, was du für den Lohn festhältst." },
    ],
    merke: [
      "„Nicht gemessen“ ist kein Null. Es heißt, dass für diese Schicht nichts gemeldet wurde.",
      "Eine nicht durchgeführte Schicht zählt weder für den Lohn noch für die Statistik.",
    ],
    fehler: [
      "Eine leere Zelle als null Stunden lesen.",
    ],
  },
  {
    id: "lohn-abweichung-klaeren", profil: P, modul: "Lohn", ic: "💶", sicht: "lohnmonat", minuten: 3,
    titel: "Eine Abweichung klären und abrechnen",
    wozu: "Weichen die bestätigten Stunden vom Plan ab, entscheidest du, was in den Lohn geht. Die Entscheidung trägt ihren Grund.",
    schritte: [
      { id: "volet", anker: "lm-volet-zeit", geste: "tippen",
        satz: "Du beginnst in der Zeiterfassung des Monats.",
        beweis: { art: "anker_da", anker: "ze-kopf" } },
      // 11.11.2026 (audit, mesuré à l'écran) : la pastille n'existe que pour une ligne mesurée ; le
      // filtre « Abweichung » est toujours là.
      { id: "abweichung", anker: "ze-filter-abweichung", geste: "lesen",
        satz: "Fang bei den Abweichungen an: dieser Filter zeigt nur sie. Dein Kompass nennt sie auch, sobald die Ist-Zeit bestätigt ist." },
      { id: "oeffnen", anker: "ze-abr-oeffnen", geste: "tippen",
        satz: "„Abrechnen“ öffnet das Formular für diese Schicht.",
        beweis: { art: "anker_da", anker: "ze-abr-form" } },
      { id: "vorschlag", anker: "ze-abr-vorschlag", geste: "lesen",
        satz: "Der Vorschlag kommt aus der bestätigten Ist-Zeit, sonst aus dem Plan. Er ist kein Urteil." },
      // 11.11.2026 (audit) : `ze-abr-minuten` est la valeur ENREGISTRÉE ; dans le formulaire ouvert, le champ est `ze-abr-eingabe-minuten`.
      // 13.11.2026 (M3, poste 23) : ce champ est posé par `ankerName=` (GeduldigesFeld), que le banc des ancres ne lit pas ; on montre le formulaire.
      { id: "minuten", anker: "ze-abr-form", geste: "lesen",
        satz: "Die Minuten sind deine Entscheidung. Die Abweichung zum Vorschlag steht in Minuten und in Euro daneben." },
      { id: "kategorie", anker: "ze-abr-eingabe-kategorie", geste: "lesen",
        satz: "Kategorie und Grund sind Pflicht. Ein Beleg kommt aus der Ablage, nie von einem losen Foto." },
      { id: "speichern", anker: "ze-abr-speichern", geste: "lesen",
        satz: "„Speichern“ hält die Abrechnung fest. Geschäftsführung, Teamleiter und Administrator sehen sie danach." },
    ],
    merke: [
      "Der Vorschlag ist eine Lesart, kein Befehl. Entschieden wird im Formular.",
      "Eine Abrechnung wird nicht überschrieben: eine neue Fassung zählt weiter, die alte bleibt lesbar.",
    ],
    fehler: [
      "Ohne Grund abrechnen. In drei Monaten kann niemand mehr sagen, warum.",
    ],
  },
  {
    id: "lohn-monat-abschliessen", profil: P, modul: "Monat", ic: "📅", sicht: "lohnmonat", minuten: 2,
    titel: "Den Monat abschließen",
    wozu: "Ein Monat schließt erst, wenn keine Frage mehr offen ist. Danach ändert ihn nur noch ein Nachtrag.",
    schritte: [
      { id: "volet", anker: "lm-volet-zeit", geste: "tippen",
        satz: "Der Abschluss liegt in der Zeiterfassung des Monats.",
        beweis: { art: "anker_da", anker: "ze-kopf" } },
      { id: "klaerung", anker: "ze-klaerung", geste: "lesen",
        satz: "Die Klärungen sind die Fragen, die noch offen sind. Ein Monat schließt nicht über einer offenen Frage." },
      { id: "ungesehen", anker: "ze-abschluss-ungesehen", geste: "lesen",
        satz: "Hier stehen die Abrechnungen, die Geschäftsführung, Teamleiter und Administrator noch nicht alle gesehen haben." },
      { id: "abschluss", anker: "ze-abschluss", geste: "lesen",
        satz: "„Monat abschließen“ friert den Monat ein. Danach ändert eine Korrektur ihn nur noch als Nachtrag." },
    ],
    merke: [
      "Ein geschlossener Monat wird nicht stillschweigend geändert. Jede spätere Änderung ist ein Nachtrag mit Grund.",
    ],
    fehler: [
      "Den Monat schließen, solange noch eine Klärung offen ist.",
    ],
  },
]);
