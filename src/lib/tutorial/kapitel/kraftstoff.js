// ============================================================
//  TUTORIAL · LES CHAPITRES DU KRAFTSTOFF. (Wortlaut 373 ; concept Tutorial v1,
//  section 6.)
//
//  Les trois lignes du registre : « Du entscheidest über Tankgeld-Anfragen. Du
//  ordnest Belege zu. Du siehst den Saldo jedes Mitarbeiters. » Trois chapitres
//  sur le Leitstand du carburant, dans cet ordre.
//
//  CE QU'ILS ENSEIGNENT. On n'accepte pas une demande sans avoir ouvert son
//  justificatif ; un refus porte son motif, que la personne lit ; et un solde se
//  lit avec ses deux côtés, ce qui a été avancé et ce qui a été remboursé.
//
//  LES ANCRES du Leitstand ont été posées le 02.10 pour ces chapitres.
// ============================================================
const P = "kraftstoff";

export const KAPITEL_KRAFTSTOFF = Object.freeze([
  {
    id: "kf-anfrage-entscheiden", profil: P, modul: "Kraftstoff", ic: "⛽", sicht: "fuel", minuten: 3,
    titel: "Über eine Tankgeld-Anfrage entscheiden",
    wozu: "Ein Mitarbeiter bittet um Tankgeld für eine Fahrt. Du prüfst den Beleg und den Einsatz, dann nimmst du an oder lehnst mit Grund ab.",
    schritte: [
      { id: "leitstand", anker: "kraftstoff.leitstand", geste: "tippen",
        satz: "Der Leitstand sammelt Anfragen, Belege und Konten.",
        beweis: { art: "anker_da", anker: "kraftstoff.reiter-anfragen" } },
      { id: "reiter", anker: "kraftstoff.reiter-anfragen", geste: "tippen",
        satz: "„Anfragen“ zeigt, was auf deine Entscheidung wartet. Die Zahl sagt, wie viele." },
      { id: "anfrage", anker: "kraftstoff.anfrage", geste: "lesen",
        satz: "Eine Karte ist eine Anfrage: wer, wann, wie viel, und ihr Stand." },
      { id: "mission", anker: "kraftstoff.anfrage.mission", geste: "lesen",
        satz: "Der Einsatz steht dabei: Baustelle und Schicht, für die gefahren wurde." },
      // 11.11.2026 (audit) : le bloc « Tankgeld oder Unterkunft prüfen » n'est rendu que pour une demande
      // concernée ; l'étape montre la carte de la demande, où il apparaît.
      { id: "pruefung", anker: "kraftstoff.anfrage", geste: "lesen",
        satz: "Wäre eine Unterkunft günstiger als die tägliche Fahrt, steht in der Karte der Hinweis „Tankgeld oder Unterkunft prüfen“." },
      { id: "annehmen", anker: "kraftstoff.anfrage.annehmen", geste: "lesen",
        satz: "„Annehmen“ geht erst, wenn du den hochgeladenen Beleg geöffnet hast." },
      { id: "ablehnen", anker: "kraftstoff.anfrage.ablehnen", geste: "lesen",
        satz: "„Ablehnen“ verlangt einen Grund. Die Person sieht ihn in ihrer App." },
    ],
    merke: [
      "Ohne geöffneten Beleg gibt es keine Entscheidung. Das schützt beide Seiten.",
    ],
    fehler: [
      "Ablehnen ohne Grund. Wer nicht weiß warum, fragt wieder.",
    ],
  },
  {
    id: "kf-belege", profil: P, modul: "Kraftstoff", ic: "🧾", sicht: "fuel", minuten: 2,
    titel: "Belege zuordnen und prüfen",
    wozu: "Jeder Tankbeleg gehört zu einer freigegebenen Anfrage. Du prüfst die Eingabe, übernimmst sie oder erinnerst an den fehlenden Beleg.",
    schritte: [
      // 11.11.2026 (audit, mesuré à l'écran) : sur grand écran « Belege & Konten » n'est visible que dans
      // son Bereich ; sans ce toucher, la suite du chapitre ne montrait rien.
      { id: "bereich", anker: "kraftstoff.bereich-belege", geste: "tippen",
        satz: "Du beginnst im Bereich „Belege & Konten“. Ein Tipp öffnet ihn.",
        beweis: { art: "anker_da", anker: "kraftstoff.reiter-belege" } },
      { id: "reiter", anker: "kraftstoff.reiter-belege", geste: "tippen",
        satz: "„Belege & Konten“ zeigt die Belege nach ihrem Stand.",
        beweis: { art: "anker_da", anker: "kraftstoff.belege-phase" } },
      { id: "phase", anker: "kraftstoff.belege-phase", geste: "lesen",
        satz: "Jede Gruppe ist ein Stand: freigegeben ohne Beleg, Beleg erhalten, geprüft." },
      { id: "beleg", anker: "kraftstoff.beleg", geste: "lesen",
        satz: "Ein Beleg nennt Betrag, Liter und Datum, und die Anfrage, zu der er gehört." },
      { id: "uebernehmen", anker: "kraftstoff.beleg-uebernehmen", geste: "lesen",
        satz: "Stimmt die Eingabe, übernimmst du sie. Sonst korrigierst du sie mit Grund." },
      { id: "erinnern", anker: "kraftstoff.beleg-erinnern", geste: "lesen",
        satz: "Fehlt ein Beleg, erinnert ein Tipp die Person daran." },
    ],
    merke: [
      "Ein Beleg ohne Anfrage hat keinen Platz. Er wird nicht einfach irgendwo verbucht.",
    ],
    fehler: [
      "Eine Eingabe übernehmen, ohne Betrag und Liter mit dem Foto zu vergleichen.",
    ],
  },
  {
    id: "kf-salden", profil: P, modul: "Kraftstoff", ic: "€", sicht: "fuel", minuten: 2,
    titel: "Den Saldo jedes Mitarbeiters lesen",
    wozu: "Jeder Mitarbeiter hat ein Konto: was er vorgestreckt hat, was erstattet wurde, was offen ist.",
    schritte: [
      { id: "bereich", anker: "kraftstoff.bereich-belege", geste: "tippen",
        satz: "Die Konten liegen im Bereich „Belege & Konten“. Ein Tipp öffnet ihn.",
        beweis: { art: "anker_da", anker: "kraftstoff.reiter-belege" } },
      { id: "reiter", anker: "kraftstoff.reiter-belege", geste: "tippen",
        satz: "„Belege & Konten“ zeigt unten die Konten.",
        beweis: { art: "anker_da", anker: "kraftstoff.salden" } },
      { id: "salden", anker: "kraftstoff.salden", geste: "lesen",
        satz: "Die Mitarbeiter-Konten stellen Salden und Aufrechnung nebeneinander." },
      { id: "saldo", anker: "kraftstoff.saldo", geste: "lesen",
        satz: "Eine Zeile ist eine Person: was offen ist, und in welche Richtung." },
      { id: "rueck", anker: "kraftstoff.reiter-rueck", geste: "lesen",
        satz: "„Rückzahlungen“ zeigt, was zurückgezahlt werden muss und was schon zurückkam." },
    ],
    merke: [
      "Ein Saldo hat zwei Seiten. Ein offener Betrag ist kein Fehler, solange er erklärt ist.",
    ],
    fehler: [
      "Einen Saldo aufrechnen, ohne den Beleg dazu gesehen zu haben.",
    ],
  },
]);
