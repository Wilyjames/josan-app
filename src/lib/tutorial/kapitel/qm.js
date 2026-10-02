// ============================================================
//  TUTORIAL · LES CHAPITRES DU QUALITÄTSMANAGEMENTS. (Wortlaut 346 et 347 ;
//  concept, section 6.15.)
//
//  Les trois actes de son métier, dans l'ordre où sa journée les rencontre :
//  une déviation menée de la déclaration jusqu'à la clôture, la libération
//  d'un modèle, et la préparation d'un audit.
//
//  CE QUE CES CHAPITRES REFUSENT DE MONTRER. Il propose, il n'ordonne pas
//  (clause 287) : aucune étape ne lui fait croire qu'il décide à la place
//  d'un autre. Et la clôture n'est PAS un bouton de plus : une correction
//  déclarée ne ferme rien, c'est l'efficacité vérifiée qui ferme — c'est la
//  règle que la Deutsche Bahn lira, et le chapitre la dit deux fois, une fois
//  comme fait et une fois comme erreur à éviter.
// ============================================================
const P = "qm";

export const KAPITEL_QM = Object.freeze([
  {
    id: "qm-abweichung", profil: P, modul: "Abweichungen", sicht: "abweichungen", minuten: 3,
    titel: "Eine Abweichung von der Meldung bis zum Abschluss",
    wozu: "Jede Abweichung durchläuft dieselben Schritte. Das Register zeigt dir, wo ein Fall steht und was ihm noch fehlt.",
    schritte: [
      { id: "schirm", anker: "nk.schirm", geste: "lesen", satz: "Das Register sammelt jede gemeldete Abweichung, ganz gleich woher sie kommt." },
      { id: "filter", anker: "nk.filter", geste: "lesen", satz: "Die Filter zeigen dir die offenen Fälle zuerst. Eine Zahl, die nicht gelesen wurde, steht als „nicht gemessen“ da und niemals als Null." },
      { id: "dossier", anker: "nk.dossier", geste: "tippen", satz: "Ein Tipp öffnet den Fall mit seinem Stand, seiner Herkunft und seinem Ziel.",
        beweis: { art: "anker_da", anker: "nk.fehlt" } },
      { id: "fehlt", anker: "nk.fehlt", geste: "lesen", satz: "Hier steht, was dem Fall noch fehlt. Der Stand wird aus der Akte abgeleitet, nicht von Hand gesetzt." },
      { id: "bewerten", anker: "nk.geste.bewerten", geste: "tippen", satz: "Bewerten heißt: Schwere festlegen und sagen, ob die Abweichung wesentlich ist.",
        beweis: { art: "anker_da", anker: "nk.panel.senden" } },
      { id: "massnahme", anker: "nk.geste.massnahme", geste: "tippen", satz: "Eine Maßnahme braucht immer eine verantwortliche Person und eine Frist. Ohne beides wird sie nicht nachgehalten." },
      { id: "schliessen", anker: "nk.geste.schliessen", geste: "lesen", satz: "Geschlossen wird erst mit bestätigter Wirksamkeit. Fehlt sie, nennt die Ablehnung ihren Grund." },
    ],
    merke: ["Eine gemeldete Korrektur schließt nichts: die Wirksamkeit wird getrennt geprüft.",
      "Du schlägst vor und hältst fest; entscheiden über den Abschluss dürfen andere."],
    fehler: ["Einen Fall abschließen, weil die Korrektur gemeldet ist. Das Register lehnt es ab und sagt warum."],
  },
  {
    id: "qm-freigabe", profil: P, modul: "QM-Freigabe", sicht: "postfach", minuten: 2,
    titel: "Eine Vorlage freigeben",
    wozu: "Ein Formular der Baustellenkontrolle darf erst hinausgehen, wenn seine Vorlage freigegeben ist. Diese Freigabe gehört dir.",
    schritte: [
      { id: "schirm", anker: "kontrolle.schirm", geste: "lesen", satz: "Die Baustellenkontrolle öffnest du von der Karte der Baustelle aus." },
      { id: "kopf", anker: "kontrolle.kopf", geste: "lesen", satz: "Der Kopf nennt Baustelle und Auftragsnummer. Sie kommen aus dem Plan." },
      { id: "freigabe", anker: "kontrolle.freigabe", geste: "lesen", satz: "Hier steht, ob die Vorlage freigegeben ist, von wem und seit wann." },
      { id: "freigeben", anker: "kontrolle.freigeben", geste: "tippen", satz: "Deine Freigabe gilt für die Vorlage, nicht für eine einzelne Baustelle.",
        beweis: { art: "anker_da", anker: "kontrolle.freigabe" } },
      { id: "zurueck", anker: "kontrolle.freigabe-zurueckziehen", geste: "lesen", satz: "Eine Freigabe lässt sich zurückziehen. Der Grund wird festgehalten, und die Vorlage ruht, bis sie neu freigegeben ist." },
    ],
    merke: ["Die Freigabe gilt einer Vorlage und ihrer Version, nie einem einzelnen Dokument.",
      "Wer freigibt, steht mit Namen und Datum darunter."],
    fehler: ["Eine Vorlage freigeben, ohne ihre Version zu prüfen: Dann trägt ein altes Formular deine Freigabe."],
  },
  {
    id: "qm-audit", profil: P, modul: "Audit", sicht: "projekte", minuten: 3,
    titel: "Ein Audit vorbereiten",
    wozu: "Die Audit-Probe zieht eine Stichprobe aus den Akten und sagt, was gedeckt ist und was fehlt. Du prüfst, statt zu suchen.",
    schritte: [
      { id: "schirm", anker: "akte.audit-schirm", geste: "lesen", satz: "Der Audit-Bereich der Akte zeigt, was diese Baustelle an Nachweisen trägt." },
      { id: "bilanz", anker: "akte.audit-bilanz", geste: "lesen", satz: "Die Bilanz zählt, was geprüft wurde. Was niemand gelesen hat, zählt sie nicht als in Ordnung." },
      { id: "probe", anker: "akte.audit-probe-starten", geste: "tippen", satz: "Die Probe zieht eine Stichprobe und prüft sie Zeile für Zeile.",
        beweis: { art: "anker_da", anker: "akte.audit-zeilen" } },
      { id: "zeilen", anker: "akte.audit-zeilen", geste: "lesen", satz: "Jede Zeile nennt ihren Befund und ihre Quelle. Eine Zeile ohne Quelle ist kein Befund." },
      { id: "maengel", anker: "akte.audit-maengel", geste: "lesen", satz: "Die Mängel stehen zusammen. Aus einem Mangel wird eine Abweichung, wenn du ihn erfasst." },
      { id: "paket", anker: "akte.audit-paket-vorbereiten", geste: "tippen", satz: "Das Nachweis-Paket sammelt die Dokumente, die ein Auditor sehen will.",
        beweis: { art: "anker_da", anker: "akte.audit-paket-stand" } },
      { id: "deckung", anker: "akte.audit-paket-deckung", geste: "lesen", satz: "Die Deckung sagt, was im Paket fehlt. Ein unvollständiges Paket geht hinaus mit dieser Liste, nicht ohne sie." },
    ],
    merke: ["Eine Stichprobe ist kein Urteil über die ganze Baustelle, und sie sagt es.",
      "Ein fehlender Nachweis ist ein Mangel; erst dein Erfassen macht daraus eine Abweichung."],
    fehler: ["Ein Paket verschicken, ohne die Deckung zu lesen: Der Auditor findet die Lücke vor dir."],
  },
]);
