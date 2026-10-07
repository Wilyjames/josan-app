// ============================================================
//  TUTORIAL · LES CHAPITRES DU QUALITÄTSMANAGEMENTS. (Wortlaut 346 et 347 ;
//  concept, section 6.15.)
//
//  Les trois actes de son métier, dans l'ordre où sa journée les rencontre :
//  une déviation du registre jusqu'à sa saisie, la libération d'un modèle, et
//  la préparation d'un audit.
//
//  CE QUE CES CHAPITRES REFUSENT DE MONTRER. Il propose, il n'ordonne pas
//  (clause 287) : aucune étape ne lui fait croire qu'il décide à la place
//  d'un autre. Et la clôture n'est PAS un bouton de plus : une correction
//  déclarée ne ferme rien, c'est l'efficacité vérifiée qui ferme — c'est la
//  règle que la Deutsche Bahn lira, et le chapitre la dit deux fois, une fois
//  comme fait et une fois comme erreur à éviter.
//
//  ============================================================
//  07.10.2026 · RÉÉCRITS, PARCE QU'ILS ÉTAIENT MUETS. Mesure du jour, les
//  trois chapitres joués de bout en bout dans le monde d'exercice : un halo
//  sur DEUX pas sur DIX-NEUF. Chapitre « Abweichung » les pas 1 et 2, puis
//  plus rien ; « Freigabe » les cinq pas muets ; « Audit » les sept pas
//  muets. Et jamais un `tutorial.fehlt` pour le dire : l'apprenant lisait une
//  phrase qui désigne un bouton sans voir aucun bouton désigné.
//
//  LA CAUSE ÉTAIT ICI, dans cette donnée, et non dans le moteur. Chapitre
//  témoin d'une autre fenêtre, « el-wochenplan » : halo sur cinq pas sur
//  cinq, et il suit même la navigation d'un pas au suivant. Les chapitres qui
//  marchent vivent sur UNE vue, révèlent ce qui s'y trouve, et ne franchissent
//  une porte qu'avec un pas qui la TOUCHE. Les miens citaient d'emblée des
//  ancres qui vivent deux écrans plus loin (`kontrolle.*` dans
//  KontrolleVorbereiten, `akte.audit-*` dans AkteAnsicht) : le moteur se rend
//  à la vue du chapitre et s'arrête là.
//
//  TROIS RÈGLES EN SONT SORTIES, et elles valent pour tout chapitre à venir.
//    · Le premier pas se tient sur la vue d'arrivée. Ce qui est plus profond
//      s'atteint par un pas `tippen` sur la PORTE, avec sa preuve `anker_da`.
//    · On ne cite qu'une ancre LITTÉRALE dans la source. `nk.filter.offen`
//      existe à l'écran mais s'écrit par gabarit : le banc qui balaie la
//      source ne la trouve pas, et un chapitre qui la cite passerait au banc
//      pour échouer chez l'apprenant.
//    · Aucun pas ne suppose une DONNÉE. L'ancien premier chapitre comptait sur
//      un dossier déjà au registre ; en monde d'exercice le magasin vit en
//      mémoire et le registre peut être vide, les cinq filtres à zéro. Les
//      états du cycle de vie se disent donc dans `merke` et `fehler`, comme le
//      chapitre de l'Einsatzleiter dit le Leistungsnachweis qu'il ne montre
//      pas.
//  ============================================================
const P = "qm";

export const KAPITEL_QM = Object.freeze([
  {
    id: "qm-abweichung", profil: P, modul: "Abweichungen", sicht: "abweichungen", minuten: 3,
    titel: "Eine Abweichung von der Meldung bis zum Abschluss",
    wozu: "Jede Abweichung durchläuft dieselben Schritte. Das Register zeigt dir, wo ein Fall steht und was ihm noch fehlt.",
    schritte: [
      { id: "schirm", anker: "nk.schirm", geste: "lesen", satz: "Das Register sammelt jede gemeldete Abweichung, ganz gleich woher sie kommt." },
      { id: "kopf", anker: "nk.kopf", geste: "lesen", satz: "Der Kopf nennt den Stand des Registers: wie viele Fälle offen sind und wie viele auf ihre Wirksamkeit warten." },
      { id: "filter", anker: "nk.filter", geste: "lesen", satz: "Die Filter zeigen dir die offenen Fälle zuerst. Eine Zahl, die nicht gelesen wurde, steht als „nicht gemessen“ da und niemals als Null." },
      { id: "erfassen", anker: "nk.geste.erfassen", geste: "lesen", satz: "Jeder kann eine Abweichung melden. Dieser Knopf öffnet das Formular dafür." },
      { id: "oeffnen", anker: "nk.geste.erfassen", geste: "tippen", satz: "Ein Tipp öffnet die Erfassung. Gespeichert ist nichts, solange du nicht sendest.",
        beweis: { art: "anker_da", anker: "nk.panel.senden" } },
      { id: "senden", anker: "nk.panel.senden", geste: "lesen", satz: "Senden verlangt Ort, Titel und Beschreibung. Fehlt eines davon, nennt die Ablehnung ihren Grund." },
    ],
    merke: ["Bewerten, Maßnahme, Wirksamkeit, Abschluss: jeder Fall geht diese Schritte, und das Register nennt bei jedem, was noch fehlt.",
      "Eine gemeldete Korrektur schließt nichts: die Wirksamkeit wird getrennt geprüft.",
      "Du schlägst vor und hältst fest; entscheiden über den Abschluss dürfen andere."],
    fehler: ["Einen Fall abschließen, weil die Korrektur gemeldet ist. Das Register lehnt es ab und sagt warum.",
      "Eine Maßnahme ohne verantwortliche Person und ohne Frist: sie wird nicht nachgehalten."],
  },
  {
    id: "qm-freigabe", profil: P, modul: "QM-Freigabe", sicht: "postfach", minuten: 2,
    titel: "Eine Vorlage freigeben",
    wozu: "Ein Formular der Baustellenkontrolle darf erst hinausgehen, wenn seine Vorlage freigegeben ist. Diese Freigabe gehört dir.",
    schritte: [
      { id: "tor", anker: "bau-postfach.kontrolle", geste: "lesen", satz: "Die Baustellenkontrolle öffnest du von der Karte der Baustelle aus, mit diesem Knopf." },
      { id: "oeffnen", anker: "bau-postfach.kontrolle", geste: "tippen", satz: "Ein Tipp öffnet die Kontrolle dieser Baustelle.",
        beweis: { art: "anker_da", anker: "kontrolle.schirm" } },
      { id: "kopf", anker: "kontrolle.kopf", geste: "lesen", satz: "Der Kopf nennt Baustelle und Auftragsnummer. Sie kommen aus dem Plan." },
      { id: "freigabe", anker: "kontrolle.freigabe", geste: "lesen", satz: "Hier steht, ob die Vorlage freigegeben ist, von wem und seit wann." },
      // 07.10.2026 : l'ancre est la RANGÉE DES GESTES, et non le bouton
      // « freigeben ». Mesure du jour : ce bouton n'existe que si la vorlage
      // n'est PAS encore libérée ; dans le monde d'exercice elle l'est déjà,
      // le bouton affiché est celui du retrait, et le pas restait muet. La
      // rangée, elle, porte toujours le geste du moment.
      { id: "freigeben", anker: "kontrolle.aktionen", geste: "lesen", satz: "Deine Freigabe gilt für die Vorlage, nicht für eine einzelne Baustelle." },
      { id: "zurueck", anker: "kontrolle.freigabe-zurueckziehen", geste: "lesen", satz: "Eine Freigabe lässt sich zurückziehen. Der Grund wird festgehalten, und die Vorlage ruht, bis sie neu freigegeben ist." },
    ],
    merke: ["Die Freigabe gilt einer Vorlage und ihrer Version, nie einem einzelnen Dokument.",
      "Wer freigibt, steht mit Namen und Datum darunter."],
    fehler: ["Eine Vorlage freigeben, ohne ihre Version zu prüfen: Dann trägt ein altes Formular deine Freigabe."],
  },
  {
    id: "qm-audit", profil: P, modul: "Audit", sicht: "postfach", minuten: 3,
    titel: "Ein Audit vorbereiten",
    wozu: "Die Audit-Probe zieht eine Stichprobe aus den Akten und sagt, was gedeckt ist und was fehlt. Du prüfst, statt zu suchen.",
    schritte: [
      { id: "tor", anker: "bau-postfach.akte", geste: "lesen", satz: "Die Akte einer Baustelle sammelt ihre Nachweise. Dieser Knopf öffnet sie." },
      { id: "oeffnen", anker: "bau-postfach.akte", geste: "tippen", satz: "Ein Tipp öffnet die Akte. Der Audit-Bereich steht darin.",
        beweis: { art: "anker_da", anker: "akte.audit-schirm" } },
      { id: "schirm", anker: "akte.audit-schirm", geste: "lesen", satz: "Der Audit-Bereich der Akte zeigt, was diese Baustelle an Nachweisen trägt." },
      // 07.10.2026 : LA PROBE AVANT LA BILANZ, et c'est une correction d'ordre.
      // La bilan n'existe à l'écran qu'APRÈS le tirage ; placé avant, le pas
      // montrait une ancre qui n'était pas encore née et restait muet. Mesuré
      // le même jour : `akte.audit-bilanz` absent avant la probe, 631 × 13
      // après elle.
      { id: "probe", anker: "akte.audit-probe-starten", geste: "tippen", satz: "Die Probe zieht eine Stichprobe und prüft sie Zeile für Zeile.",
        beweis: { art: "anker_da", anker: "akte.audit-zeilen" } },
      { id: "zeilen", anker: "akte.audit-zeilen", geste: "lesen", satz: "Jede Zeile nennt ihren Befund und ihre Quelle. Eine Zeile ohne Quelle ist kein Befund." },
      { id: "bilanz", anker: "akte.audit-bilanz", geste: "lesen", satz: "Die Bilanz zählt, was geprüft wurde. Was niemand gelesen hat, zählt sie nicht als in Ordnung." },
      { id: "paket", anker: "akte.audit-paket-vorbereiten", geste: "tippen", satz: "Das Nachweis-Paket sammelt die Dokumente, die ein Auditor sehen will.",
        beweis: { art: "anker_da", anker: "akte.audit-paket-stand" } },
    ],
    merke: ["Eine Stichprobe ist kein Urteil über die ganze Baustelle, und sie sagt es.",
      "Ein fehlender Nachweis ist ein Mangel; erst dein Erfassen macht daraus eine Abweichung.",
      "Die Deckung sagt, was im Paket fehlt: ein unvollständiges Paket geht mit dieser Liste hinaus, nicht ohne sie."],
    fehler: ["Ein Paket verschicken, ohne die Deckung zu lesen: Der Auditor findet die Lücke vor dir."],
  },
]);
