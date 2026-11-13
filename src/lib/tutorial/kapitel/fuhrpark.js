// ============================================================
//  TUTORIAL · LES CHAPITRES DU FUHRPARK. (Wortlaut 373 ; concept Tutorial v1,
//  section 6.)
//
//  Les trois lignes du registre : « Du führst die Fahrzeuge. Du schreibst
//  Übergabe-Protokolle. Du behältst die Fristen im Blick. » Une vue par ligne :
//  la liste, les protocoles, l'entretien.
//
//  CE QU'ILS ENSEIGNENT. Un protocole de remise se signe à la remise et au
//  retour ; une erreur ne s'efface pas, elle se révoque et reste lisible. Et
//  un TÜV échu bloque le véhicule au jour où il roule, pas au jour où on
//  regarde.
//
//  LES ANCRES ont été posées le 02.10 : l'écran du Fuhrpark n'en portait aucune.
// ============================================================
const P = "fuhrpark";

export const KAPITEL_FUHRPARK = Object.freeze([
  {
    id: "fp-fahrzeuge", profil: P, modul: "Fuhrpark", ic: "🚐", sicht: "fzliste", minuten: 2,
    titel: "Die Fahrzeuge führen",
    wozu: "Jedes Fahrzeug hat seine Karte: Kennzeichen, Typ, Stand und Fristen. Und die App sagt, was der Fuhrpark unnötig kostet.",
    schritte: [
      { id: "liste", anker: "fp.fahrzeuge", geste: "lesen",
        satz: "Die Liste zeigt jedes Fahrzeug des Fuhrparks." },
      { id: "karte", anker: "fp.fahrzeug", geste: "lesen",
        satz: "Eine Karte ist ein Fahrzeug. Ihre Farbe folgt seinem Stand: frei, unterwegs, gesperrt." },
      { id: "bearbeiten", anker: "fp.fahrzeug-bearbeiten", geste: "lesen",
        satz: "„Bearbeiten“ ändert Kennzeichen, Typ, Sitze und Fristen. Jede Änderung steht im Verlauf." },
      // 11.11.2026 (audit, mesuré à l'écran) : le bloc n'est rendu que s'il y a quelque chose à dire
      // (`unnoetig.length > 0`) ; l'étape le DIT, sans halo sur du vide.
      { id: "unnoetig", anker: null, geste: "lesen",
        satz: "Kostet der Fuhrpark unnötig Geld, steht es über der Liste: Fahrzeuge, die stehen, und Fahrten, die doppelt laufen." },
    ],
    merke: [
      "Ein gesperrtes Fahrzeug lässt sich keiner Fahrt zuordnen. Die Sperre nennt ihren Grund.",
    ],
    fehler: [
      "Ein Fahrzeug löschen, das noch in einer Fahrgemeinschaft eingeplant ist.",
    ],
  },
  {
    id: "fp-protokolle", profil: P, modul: "Fuhrpark", ic: "📝", sicht: "fzprotokoll", minuten: 2,
    titel: "Übergabe und Rückgabe protokollieren",
    wozu: "Wer ein Fahrzeug übernimmt, und wer es zurückgibt, unterschreibt ein Protokoll: Kilometer, Tank, Schäden.",
    schritte: [
      // 11.11.2026 (audit, mesuré à l'écran) : les Anfragen et la liste des protocoles ne sont rendues
      // que s'il y en a ; elles se DISENT. Le chapitre commence par ce qui est toujours là, et la
      // signature se montre sur le bouton de la carte du véhicule.
      { id: "uebergabe", anker: "fp.uebergabe", geste: "lesen",
        satz: "Je Fahrzeug siehst du, bei wem es ist und welches Protokoll offen ist." },
      { id: "anfragen", anker: null, geste: "lesen",
        satz: "Braucht ein Mitarbeiter ein Fahrzeug, steht seine Anfrage darüber. Jede wartet auf deine Antwort." },
      { id: "unterschrift", anker: "fuhrpark-protokoll-unterschreiben", geste: "lesen",
        satz: "„Protokoll unterschreiben“ öffnet das Protokoll zur Unterschrift. Die Person unterschreibt selbst, auf ihrem Gerät oder auf Papier." },
      { id: "protokolle", anker: null, geste: "lesen",
        satz: "Die unterschriebenen Protokolle stehen danach oben, mit Datum, Person, Kilometern und Stand." },
    ],
    merke: [
      "Ein irrtümliches Protokoll wird widerrufen, nicht gelöscht. Es bleibt lesbar.",
      "Ohne Rückgabe-Protokoll bleibt das Fahrzeug bei der Person, die es übernommen hat.",
    ],
    fehler: [
      "Ein Fahrzeug übergeben, ohne den Kilometerstand festzuhalten.",
    ],
  },
  {
    id: "fp-fristen", profil: P, modul: "Fuhrpark", ic: "⏰", sicht: "fzwartung", minuten: 2,
    titel: "Die Fristen im Blick behalten",
    wozu: "TÜV, Wartung und Versicherung haben ihre Fristen. Die App warnt rechtzeitig und sperrt ein Fahrzeug, das nicht mehr fahren darf.",
    schritte: [
      { id: "faellig", anker: "fp.tuev-faellig", geste: "lesen",
        satz: "Oben steht, welcher TÜV fällig ist oder bald fällig wird." },
      { id: "alle", anker: "fp.tuev-alle", geste: "lesen",
        satz: "Darunter stehen alle TÜV-Termine, nach Datum." },
    ],
    merke: [
      "Ein abgelaufener TÜV sperrt das Fahrzeug für den Tag, an dem es fahren soll, nicht erst für den Tag, an dem man hinsieht.",
    ],
    fehler: [
      "Ein Fahrzeug einplanen, dessen TÜV vor der Fahrt abläuft.",
    ],
  },
]);
